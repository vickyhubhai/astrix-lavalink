import { TypedEmitter } from '../utils/TypedEmitter';
import { ManagerEvents, NodeOptions } from '../types';
import { LavalinkNode } from '../nodes/LavalinkNode';
import { Logger, LoggerOptions } from '../logger/Logger';
import { Player, PlayerOptions } from '../player/Player';
import { NodeSelectionStrategy, LowestPingStrategy } from '../strategies/NodeSelectionStrategy';

export interface ManagerOptions {
  nodes: NodeOptions[];
  logger?: LoggerOptions;
  clientId: string;
}

export class LavalinkManager extends TypedEmitter<ManagerEvents> {
  public nodes: Map<string, LavalinkNode> = new Map();
  public players: Map<string, Player> = new Map();
  public logger: Logger;
  public clientId: string;
  public strategy: NodeSelectionStrategy;

  constructor(options: ManagerOptions) {
    super();
    this.clientId = options.clientId;
    this.logger = new Logger(options.logger);
    this.strategy = new LowestPingStrategy();

    for (const nodeOpt of options.nodes) {
      this.addNode(nodeOpt);
    }
  }

  public addNode(options: NodeOptions): LavalinkNode {
    if (this.nodes.has(options.identifier)) {
      throw new Error(`Node with identifier ${options.identifier} already exists`);
    }

    const node = new LavalinkNode(options, this.logger);
    
    node.on('connected', () => {
      this.emit('nodeConnect', node);
      this.restorePlayersOnNode(node);
    });

    node.on('disconnected', (code, reason) => {
      this.emit('nodeDisconnect', node, code, reason);
      this.handleNodeFailover(node);
    });

    node.on('error', (error) => {
      this.emit('nodeError', node, error);
    });

    this.nodes.set(options.identifier, node);
    return node;
  }

  public removeNode(identifier: string): void {
    const node = this.nodes.get(identifier);
    if (!node) return;

    node.disconnect();
    this.nodes.delete(identifier);
  }

  public connect(): void {
    for (const node of this.nodes.values()) {
      node.connect();
    }
  }

  public createPlayer(options: PlayerOptions): Player {
    if (this.players.has(options.guildId)) {
      return this.players.get(options.guildId)!;
    }

    const node = this.strategy.selectNode(this);
    if (!node) {
      throw new Error('No available nodes to assign to the player');
    }

    const player = new Player(this, node, options);
    this.players.set(options.guildId, player);
    
    return player;
  }

  private async handleNodeFailover(oldNode: LavalinkNode): Promise<void> {
    const playersToMove = Array.from(this.players.values()).filter(p => p.node.options.identifier === oldNode.options.identifier);
    if (!playersToMove.length) return;

    this.logger.warn(`Initiating failover for ${playersToMove.length} players from node ${oldNode.options.identifier}`);

    const newNode = this.strategy.selectNode(this);
    if (!newNode) {
      this.logger.error('Failover failed: No healthy nodes available.');
      return;
    }

    for (const player of playersToMove) {
      try {
        await player.moveNode(newNode);
        this.emit('playerMove', player, oldNode, newNode);
      } catch (err) {
        this.logger.error(`Failed to move player ${player.guildId} during failover`, err);
      }
    }
  }

  private async restorePlayersOnNode(node: LavalinkNode): Promise<void> {
    const playersToRestore = Array.from(this.players.values()).filter(p => p.node.options.identifier === node.options.identifier);
    if (!playersToRestore.length) return;

    this.logger.info(`Restoring ${playersToRestore.length} players on node ${node.options.identifier} after reconnection`);
    
    for (const player of playersToRestore) {
      if (!player.queue.current || !node.sessionId) continue;
      
      try {
        await node.request(`/sessions/${node.sessionId}/players/${player.guildId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            encodedTrack: player.queue.current.encoded,
            volume: player.volume,
            paused: player.paused,
          }),
        });
      } catch (err) {
        this.logger.error(`Failed to restore player ${player.guildId} on node ${node.options.identifier}`, err);
      }
    }
  }
}

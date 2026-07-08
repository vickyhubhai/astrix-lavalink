import { LavalinkNode } from '../nodes/LavalinkNode';
import { Queue } from '../queue/Queue';
import { Track } from './Track';
import { LavalinkManager } from '../manager/LavalinkManager';
import { PlayerError } from '../errors/LavalinkError';

export interface PlayerOptions {
  guildId: string;
  voiceChannelId: string | null;
  textChannelId: string | null;
  selfDeaf?: boolean;
  selfMute?: boolean;
  volume?: number;
}

export enum PlayerState {
  CONNECTED = 0,
  DISCONNECTED = 1,
  DESTROYED = 2,
}

export class Player {
  public manager: LavalinkManager;
  public node: LavalinkNode;
  public guildId: string;
  public voiceChannelId: string | null;
  public textChannelId: string | null;
  public state: PlayerState = PlayerState.DISCONNECTED;
  
  public queue: Queue;
  public playing: boolean = false;
  public paused: boolean = false;
  public volume: number;

  constructor(manager: LavalinkManager, node: LavalinkNode, options: PlayerOptions) {
    this.manager = manager;
    this.node = node;
    this.guildId = options.guildId;
    this.voiceChannelId = options.voiceChannelId;
    this.textChannelId = options.textChannelId;
    this.volume = options.volume ?? 100;
    
    this.queue = new Queue();
  }

  public async play(track?: Track): Promise<void> {
    const playTrack = track || this.queue.current;
    if (!playTrack) {
      throw new PlayerError('No track provided to play');
    }

    if (track) {
      this.queue.current = track;
    }

    await this.node.request(`/sessions/${this.node.sessionId}/players/${this.guildId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        encodedTrack: playTrack.encoded,
        volume: this.volume,
      }),
    });

    this.playing = true;
    this.paused = false;
  }

  public async stop(): Promise<void> {
    await this.node.request(`/sessions/${this.node.sessionId}/players/${this.guildId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        encodedTrack: null,
      }),
    });

    this.playing = false;
  }

  public async setPause(pause: boolean): Promise<void> {
    await this.node.request(`/sessions/${this.node.sessionId}/players/${this.guildId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        paused: pause,
      }),
    });

    this.paused = pause;
  }

  public async destroy(): Promise<void> {
    await this.node.request(`/sessions/${this.node.sessionId}/players/${this.guildId}`, {
      method: 'DELETE',
    });

    this.state = PlayerState.DESTROYED;
    this.playing = false;
    this.manager.players.delete(this.guildId);
  }

  public async moveNode(newNode: LavalinkNode): Promise<void> {
    const oldNode = this.node;
    if (oldNode.options.identifier === newNode.options.identifier) return;

    if (oldNode.connected && oldNode.sessionId) {
      await oldNode.request(`/sessions/${oldNode.sessionId}/players/${this.guildId}`, {
        method: 'DELETE',
      }).catch(() => null);
    }

    this.node = newNode;

    if (this.node.sessionId) {
      await this.node.request(`/sessions/${this.node.sessionId}/players/${this.guildId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          encodedTrack: this.queue.current?.encoded || null,
          volume: this.volume,
          paused: this.paused,
        }),
      });
    }
  }
}

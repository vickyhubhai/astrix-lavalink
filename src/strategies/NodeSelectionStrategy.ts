import { LavalinkNode } from '../nodes/LavalinkNode';
import { LavalinkManager } from '../manager/LavalinkManager';

export interface NodeSelectionStrategy {
  selectNode(manager: LavalinkManager): LavalinkNode | null;
}

export class LowestPingStrategy implements NodeSelectionStrategy {
  public selectNode(manager: LavalinkManager): LavalinkNode | null {
    const nodes = Array.from(manager.nodes.values()).filter(n => n.connected && n.stats);
    if (!nodes.length) return null;

    return nodes.sort((a, b) => {
      const aPing = a.stats?.frameStats?.deficit ?? Infinity;
      const bPing = b.stats?.frameStats?.deficit ?? Infinity;
      return aPing - bPing;
    })[0];
  }
}

export class LeastPlayersStrategy implements NodeSelectionStrategy {
  public selectNode(manager: LavalinkManager): LavalinkNode | null {
    const nodes = Array.from(manager.nodes.values()).filter(n => n.connected && n.stats);
    if (!nodes.length) return null;

    return nodes.sort((a, b) => (a.stats?.players ?? 0) - (b.stats?.players ?? 0))[0];
  }
}

export class RoundRobinStrategy implements NodeSelectionStrategy {
  private currentIndex = 0;

  public selectNode(manager: LavalinkManager): LavalinkNode | null {
    const nodes = Array.from(manager.nodes.values()).filter(n => n.connected);
    if (!nodes.length) return null;

    if (this.currentIndex >= nodes.length) {
      this.currentIndex = 0;
    }

    const node = nodes[this.currentIndex];
    this.currentIndex++;
    
    return node;
  }
}

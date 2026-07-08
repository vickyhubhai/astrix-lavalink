import { LavalinkNode } from '../nodes/LavalinkNode';
import { LavalinkManager } from '../manager/LavalinkManager';
import { Logger } from '../logger/Logger';

export interface HealthMonitorOptions {
  interval?: number;
  maxDeficit?: number;
}

export class HealthMonitor {
  private manager: LavalinkManager;
  private logger: Logger;
  private interval: number;
  private maxDeficit: number;
  private timer: NodeJS.Timeout | null = null;

  constructor(manager: LavalinkManager, options: HealthMonitorOptions = {}) {
    this.manager = manager;
    this.logger = manager.logger;
    this.interval = options.interval ?? 30000; // Check every 30 seconds
    this.maxDeficit = options.maxDeficit ?? 1000; // Deficit threshold for 'unhealthy'
  }

  public start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.checkHealth(), this.interval);
    this.logger.info(`Health Monitor started. Checking nodes every ${this.interval}ms.`);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
      this.logger.info('Health Monitor stopped.');
    }
  }

  private checkHealth(): void {
    for (const node of this.manager.nodes.values()) {
      if (!node.connected || !node.stats) continue;

      const deficit = node.stats.frameStats?.deficit ?? 0;
      if (deficit > this.maxDeficit) {
        this.logger.warn(`Health Monitor: Node ${node.options.identifier} is unhealthy (Deficit: ${deficit}). Initiating failover for affected players.`);
        // Emit healthChange
        this.manager.emit('nodeError', node, new Error(`Unhealthy node detected by HealthMonitor (Deficit: ${deficit})`));
      } else {
        this.logger.debug(`Health Monitor: Node ${node.options.identifier} is healthy.`);
      }
    }
  }
}

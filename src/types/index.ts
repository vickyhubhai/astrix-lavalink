export interface NodeOptions {
  /** The identifier for this node */
  identifier: string;
  /** The host or IP of the node */
  host: string;
  /** The port of the node */
  port: number;
  /** The password for the node */
  password: string;
  /** Whether to use secure connection (wss/https) */
  secure?: boolean;
  /** The region of the node for load balancing */
  region?: string;
  /** Priority of the node (higher is preferred) */
  priority?: number;
  /** Retry options for reconnecting */
  retryAmount?: number;
  /** Delay between retries in ms */
  retryDelay?: number;
  /** Whether to automatically reconnect */
  reconnect?: boolean;
}

export interface NodeStats {
  players: number;
  playingPlayers: number;
  uptime: number;
  memory: {
    free: number;
    used: number;
    allocated: number;
    reservable: number;
  };
  cpu: {
    cores: number;
    systemLoad: number;
    lavalinkLoad: number;
  };
  frameStats?: {
    sent: number;
    nulled: number;
    deficit: number;
  };
}

export type ManagerEvents = {
  nodeConnect: [node: unknown];
  nodeDisconnect: [node: unknown, code: number, reason: string];
  nodeReconnect: [node: unknown];
  nodeError: [node: unknown, error: Error];
  playerMove: [player: unknown, oldNode: unknown, newNode: unknown];
  // Add more as we build
};

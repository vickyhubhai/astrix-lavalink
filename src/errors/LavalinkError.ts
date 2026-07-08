export class LavalinkError extends Error {
  public code: string;

  constructor(message: string, code: string = 'UNKNOWN_ERROR') {
    super(message);
    this.name = 'LavalinkError';
    this.code = code;
  }
}

export class NodeError extends LavalinkError {
  constructor(message: string) {
    super(message, 'NODE_ERROR');
    this.name = 'NodeError';
  }
}

export class PlayerError extends LavalinkError {
  constructor(message: string) {
    super(message, 'PLAYER_ERROR');
    this.name = 'PlayerError';
  }
}

import WebSocket from 'ws';
import { NodeOptions, NodeStats } from '../types';
import { TypedEmitter } from '../utils/TypedEmitter';
import { NodeError } from '../errors/LavalinkError';
import { Logger } from '../logger/Logger';

export type LavalinkNodeEvents = {
  connected: [];
  disconnected: [code: number, reason: string];
  error: [error: Error];
  stats: [stats: NodeStats];
  reconnecting: [retryCount: number];
};

export class LavalinkNode extends TypedEmitter<LavalinkNodeEvents> {
  public options: NodeOptions;
  public ws: WebSocket | null = null;
  public stats: NodeStats | null = null;
  public sessionId: string | null = null;
  public connected: boolean = false;
  
  private logger: Logger;
  private retryCount: number = 0;
  private reconnectTimeout: NodeJS.Timeout | null = null;

  constructor(options: NodeOptions, logger: Logger) {
    super();
    this.options = {
      secure: false,
      retryAmount: 5,
      retryDelay: 3000,
      reconnect: true,
      ...options,
    };
    this.logger = logger;
  }

  public connect(): void {
    if (this.ws) return;

    const protocol = this.options.secure ? 'wss' : 'ws';
    const url = `${protocol}://${this.options.host}:${this.options.port}/v4/websocket`;

    this.logger.info(`Node ${this.options.identifier} connecting to ${url}...`);

    this.ws = new WebSocket(url, {
      headers: {
        Authorization: this.options.password,
        'Num-Shards': '1', // We will update this dynamically later via Manager
        'User-Id': '0', // We will update this dynamically later
        'Client-Name': 'Titanium/Lavalink',
      },
    });

    this.ws.on('open', this.onOpen.bind(this));
    this.ws.on('close', this.onClose.bind(this));
    this.ws.on('error', this.onError.bind(this));
    this.ws.on('message', this.onMessage.bind(this));
  }

  public disconnect(): void {
    if (!this.ws) return;
    this.options.reconnect = false;
    this.ws.close(1000, 'Destroyed by user');
    this.ws = null;
  }

  public request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const protocol = this.options.secure ? 'https' : 'http';
    const url = `${protocol}://${this.options.host}:${this.options.port}/v4${endpoint}`;

    return fetch(url, {
      ...options,
      headers: {
        Authorization: this.options.password,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }).then(async (res) => {
      if (!res.ok) {
        throw new NodeError(`Node request failed: ${res.status} ${res.statusText}`);
      }
      return res.json() as Promise<T>;
    });
  }

  private onOpen(): void {
    this.logger.success(`Node ${this.options.identifier} connected.`);
    this.connected = true;
    this.retryCount = 0;
    this.emit('connected');
  }

  private onClose(code: number, reason: Buffer): void {
    this.logger.warn(`Node ${this.options.identifier} disconnected. Code: ${code}, Reason: ${reason.toString()}`);
    this.connected = false;
    this.ws = null;
    this.emit('disconnected', code, reason.toString());

    if (this.options.reconnect && this.retryCount < (this.options.retryAmount ?? 5)) {
      this.retryCount++;
      const delay = this.options.retryDelay ?? 3000;
      this.logger.info(`Node ${this.options.identifier} reconnecting in ${delay}ms... (Attempt ${this.retryCount})`);
      this.emit('reconnecting', this.retryCount);
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect();
      }, delay);
    }
  }

  private onError(error: Error): void {
    this.logger.error(`Node ${this.options.identifier} encountered an error: ${error.message}`);
    this.emit('error', error);
  }

  private onMessage(data: WebSocket.Data): void {
    try {
      const payload = JSON.parse(data.toString());
      if (payload.op === 'ready') {
        this.sessionId = payload.sessionId;
      } else if (payload.op === 'stats') {
        this.stats = payload;
        this.emit('stats', this.stats!);
      }
      // Handle other ops (playerUpdate, event, etc.) later
    } catch (error) {
      this.logger.error(`Node ${this.options.identifier} failed to parse message: ${error}`);
    }
  }
}

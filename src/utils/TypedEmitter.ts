import { EventEmitter } from 'events';

export class TypedEmitter<Events extends Record<string, any[]>> {
  private emitter = new EventEmitter();

  public on<K extends keyof Events>(event: K, listener: (...args: Events[K]) => void): this {
    this.emitter.on(event as string, listener as (...args: any[]) => void);
    return this;
  }

  public once<K extends keyof Events>(event: K, listener: (...args: Events[K]) => void): this {
    this.emitter.once(event as string, listener as (...args: any[]) => void);
    return this;
  }

  public off<K extends keyof Events>(event: K, listener: (...args: Events[K]) => void): this {
    this.emitter.off(event as string, listener as (...args: any[]) => void);
    return this;
  }

  public emit<K extends keyof Events>(event: K, ...args: Events[K]): boolean {
    return this.emitter.emit(event as string, ...args);
  }

  public removeAllListeners<K extends keyof Events>(event?: K): this {
    this.emitter.removeAllListeners(event as string | undefined);
    return this;
  }
}

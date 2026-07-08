import { Track } from '../player/Track';

export class Queue extends Array<Track> {
  public current: Track | null = null;
  public previous: Track[] = [];

  constructor() {
    super();
  }

  public get size(): number {
    return this.length;
  }

  public add(track: Track | Track[], position?: number): void {
    const tracks = Array.isArray(track) ? track : [track];
    if (position !== undefined && position >= 0 && position < this.length) {
      this.splice(position, 0, ...tracks);
    } else {
      this.push(...tracks);
    }
  }

  public remove(position: number): Track | null {
    if (position < 0 || position >= this.length) return null;
    return this.splice(position, 1)[0];
  }

  public clear(): void {
    this.splice(0, this.length);
  }

  public shuffle(): void {
    for (let i = this.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this[i], this[j]] = [this[j], this[i]];
    }
  }
}

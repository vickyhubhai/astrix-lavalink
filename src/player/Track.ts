export interface TrackInfo {
  identifier: string;
  isSeekable: boolean;
  author: string;
  length: number;
  isStream: boolean;
  position: number;
  title: string;
  uri: string | null;
  artworkUrl: string | null;
  isrc: string | null;
  sourceName: string;
}

export interface TrackData {
  encoded: string;
  info: TrackInfo;
  pluginInfo: Record<string, unknown>;
  userData: Record<string, unknown>;
}

export class Track {
  public encoded: string;
  public info: TrackInfo;
  public pluginInfo: Record<string, unknown>;
  public userData: Record<string, unknown>;

  constructor(data: TrackData) {
    this.encoded = data.encoded;
    this.info = data.info;
    this.pluginInfo = data.pluginInfo || {};
    this.userData = data.userData || {};
  }

  /** Gets the requester of this track if set in userData */
  public get requester(): unknown {
    return this.userData?.requester;
  }
}

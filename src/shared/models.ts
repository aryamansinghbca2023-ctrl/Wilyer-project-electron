export interface PlayableDataResponse {
  type: string;
  playable_data: PlayableData;
}

export interface PlayableData {
  status: string;
  playlists: Playlist[];
}

export interface Playlist {
  playlist_name: string;
  playlist_id: string;
  duration: number | null;
  layouts: Layout[];
}

export interface Layout {
  id: string;
  duration: number;
  displayConditions: any;
  config: {
    height: number;
    width: number;
  };
  zones: Zone[];
}

export interface ZoneConfig {
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

export interface SequenceConfig {
  id: string;
  name: string;
  transition: string;
  type: string;
}

export interface SequenceItem {
  id: string;
  name: string;
  path: string;
  duration: number;
  type: 'image' | 'video' | 'web';
  size?: number;
  data?: any;
  isWebPageTransparent?: boolean;
  displayConditions: any;
}

export interface Sequence {
  config: SequenceConfig;
  data: SequenceItem[];
}

export interface Zone {
  id: string;
  name: string | null;
  config: ZoneConfig;
  content_type: string;
  isZoneContentStretchToFitEnabled: boolean;
  isZoneContentMuted: boolean;
  sequence: Sequence;
}

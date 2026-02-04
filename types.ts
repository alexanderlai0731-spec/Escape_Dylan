export interface GameStateResponse {
  narrative: string;
  // location_name is now derived from the map node
  dylan_proximity: number; // Still useful for "noise/awareness"
  game_status: 'PLAYING' | 'CAUGHT' | 'ESCAPED';
  suggested_actions: string[];
  inventory_update?: string | null;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface PlayerStats {
  inventory: string[];
  stealth: number;
  turnCount: number;
  isHidden: boolean;
}

export interface MapNode {
  id: string;
  name: string;
  x: number;
  y: number;
  type: 'hall' | 'room' | 'exit' | 'start' | 'gym' | 'cafeteria' | 'library' | 'office' | 'hide' | 'safe';
  description?: string;
}

export interface GameWorld {
  nodes: MapNode[];
  width: number;
  height: number;
  playerLocationId: string;
  dylanLocationId: string;
  exitKeyLocationId: string;
}
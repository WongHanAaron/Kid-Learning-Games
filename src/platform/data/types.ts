// Platform data types. Game-contract types (SaveData, GameSettings, GameEvent,
// GameOptions, GameHandle) live in the shared game module; the platform
// re-exports them so platform code has a single import point.
import type {
  SaveData,
  GameSettings,
  GameEvent,
  GameOptions,
  GameHandle,
} from '@/games/shared/types';

export type { SaveData, GameSettings, GameEvent, GameOptions, GameHandle };

export interface Category {
  id: string;
  label: string;
  icon: string;
}

export interface GameMeta {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: string;
  glyph?: string;
  tags?: string[];
  accentColor?: string;
  featured?: boolean;
  load: () => Promise<{ default: (options: GameOptions) => GameHandle }>;
}

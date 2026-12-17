// Game -> platform event bus. The GameEvent type is the source of truth in
// shared/types.ts; this module re-exports it for game scenes. Phase 3 adds the
// runtime emitter (emit/subscribe) on top of this type.
export type { GameEvent } from './types';

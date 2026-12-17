// Global window augmentation for the test seam.
import type { TestSeam } from '@/games/shared/types';

declare global {
  interface Window {
    __TEST__?: TestSeam;
  }
}

export {};

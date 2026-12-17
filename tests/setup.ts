import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Clean up the DOM between tests so testids don't collide across renders.
afterEach(() => {
  cleanup();
});

// Phaser probes canvas features at module load. jsdom's HTMLCanvasElement has
// no getContext, so stub it to return a minimal 2D context.
if (typeof HTMLCanvasElement !== 'undefined') {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    type: string
  ) {
    if (type === '2d') {
      return {
        fillStyle: '',
        fillRect: () => {},
        clearRect: () => {},
        getImageData: () => ({ data: new Uint8ClampedArray(4) }),
        putImageData: () => {},
        createImageData: () => ({ data: new Uint8ClampedArray(4) }),
        measureText: () => ({ width: 0 }),
        fillText: () => {},
        strokeText: () => {},
        setTransform: () => {},
        save: () => {},
        restore: () => {},
        scale: () => {},
        translate: () => {},
        rotate: () => {},
        drawImage: () => {},
        beginPath: () => {},
        closePath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        arc: () => {},
        fill: () => {},
        stroke: () => {},
        clip: () => {},
        rect: () => {},
        canvas: this,
      } as unknown as CanvasRenderingContext2D;
    }
    return (original?.call(this, type) ?? null) as CanvasRenderingContext2D | null;
  } as typeof HTMLCanvasElement.prototype.getContext;
}

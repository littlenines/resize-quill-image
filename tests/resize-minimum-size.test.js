import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

describe('the minimum size', () => {
  it('never makes the image smaller than minWidth / minHeight', async () => {
    const editor = await createEditor({ options: { minWidth: 30, minHeight: 20 } });
    editor.click();
    await editor.drag({ x: -1000, frames: 1 });

    const [width, height] = editor.screenSize().split('x').map(Number);
    expect(width).toBeGreaterThanOrEqual(30);
    expect(width).toBeLessThan(100);
    expect(height).toBeGreaterThanOrEqual(20);
    expect(height).toBeLessThanOrEqual(50);
  });

  it('keeps the aspect ratio at the minimum size and when dragging back out', async () => {
    const editor = await createEditor();
    editor.click();
    editor.pressHandle();
    editor.moveMouse(-1000);
    expect(editor.screenSize()).toBe('32x16');

    editor.moveMouse(0);
    expect(editor.screenSize()).toBe('100x50');
  });

  it('does not enlarge an image that is already below the minimum size', async () => {
    const editor = await createEditor({ options: { minHeight: 60 } });
    editor.click();
    editor.pressHandle();
    editor.moveMouse(-10);
    expect(editor.screenSize()).toBe('100x50');

    editor.moveMouse(10);
    expect(editor.screenSize()).toBe('110x55');
  });
});

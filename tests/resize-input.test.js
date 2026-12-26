import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors, flush } from './helpers.js';

afterEach(destroyEditors);

describe('mouse and touch input', () => {
  it('resizes with touch', async () => {
    const editor = await createEditor();
    editor.click();
    editor.touch('touchstart', editor.bottomRightHandle(), 0);
    editor.touch('touchmove', document, 40);
    editor.touch('touchend', document, 40);
    await flush();

    expect(editor.screenSize()).toBe('140x70');
    expect(editor.modelSize()).toBe('140x70');
  });

  it.each([['middle', 1], ['right', 2]])('does not resize with the %s mouse button', async (_name, button) => {
    const editor = await createEditor();
    editor.click();
    editor.pressHandle({ button });
    editor.moveMouse(40);
    editor.release();
    await flush();

    expect(editor.screenSize()).toBe('100x50');
    expect(editor.isShown()).toBe(true);
  });

  it('stops resizing when the mouse is released', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ x: 40, frames: 1 });
    editor.moveMouse(200);
    await flush();

    expect(editor.screenSize()).toBe('140x70');
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

describe('resize modes', () => {
  it('keeps the aspect ratio by default, following a horizontal drag', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ x: 40, frames: 1 });

    expect(editor.screenSize()).toBe('140x70');
  });

  it('keeps the aspect ratio by default, following a vertical drag', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ y: 20, frames: 1 });

    expect(editor.screenSize()).toBe('120x60');
  });

  it('resizes width and height independently with Ctrl', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ x: 40, y: -10, frames: 1, ctrlKey: true });

    expect(editor.screenSize()).toBe('140x40');
  });

  it('changes only the height with Shift', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ x: 40, y: 30, frames: 1, shiftKey: true });

    expect(editor.screenSize()).toBe('100x80');
  });

  it('changes only the width with Alt', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.drag({ x: 40, y: 30, frames: 1, altKey: true });

    expect(editor.screenSize()).toBe('140x50');
  });

  it('carries on from the current size when a key is pressed or released during a drag', async () => {
    const editor = await createEditor();
    editor.click();
    editor.pressHandle();
    editor.moveMouse(40);
    expect(editor.screenSize()).toBe('140x70');

    editor.moveMouse(40, 10, { shiftKey: true });
    expect(editor.screenSize()).toBe('140x80');

    editor.moveMouse(54, 10);
    expect(editor.screenSize()).toBe('154x88');
  });
});

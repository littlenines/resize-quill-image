import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors, flush } from './helpers.js';

afterEach(destroyEditors);

describe('resize accuracy', () => {
  it.each([1, 10, 25, 50, 100])('gives the same size when the drag takes %i mouse moves', async (frames) => {
    const editor = await createEditor({ options: { minWidth: 10, minHeight: 10 } });
    editor.img.width = 300;
    editor.img.height = 200;
    await flush();
    editor.click();
    editor.pressHandle();
    for (let i = 1; i <= frames; i++) editor.moveMouse((100 * i) / frames);
    editor.release();
    await flush();

    expect(editor.screenSize()).toBe('400x267');
  });

  it('does not jump when the mouse moves right and up by about the same amount', async () => {
    const editor = await createEditor();
    editor.click();
    editor.pressHandle();
    editor.moveMouse(41, -40);
    expect(editor.screenSize()).toBe('101x51');

    editor.moveMouse(40, -41);
    expect(editor.screenSize()).toBe('99x50');
  });
});

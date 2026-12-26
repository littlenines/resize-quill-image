import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors, flush } from './helpers.js';

afterEach(destroyEditors);

describe('resizing from each handle', () => {
  it.each([
    ['top-left', 0, -40, -40],
    ['top-right', 1, 40, -40],
    ['bottom-left', 2, -40, 40],
    ['bottom-right', 3, 40, 40],
  ])('grows when the %s handle is dragged outward and shrinks when dragged inward', async (_name, index, x, y) => {
    const editor = await createEditor();
    editor.click();
    editor.img.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 50 });
    const handle = editor.handles()[index];
    handle.getBoundingClientRect = () => ({
      left: index % 2 ? 85 : 0,
      top: index > 1 ? 35 : 0,
      width: 15,
      height: 15,
    });
    editor.pressHandle({ handle });

    editor.moveMouse(x, y);
    expect(editor.screenSize()).toBe('140x70');

    editor.moveMouse(-x, -y);
    expect(editor.screenSize()).toBe('60x30');
  });

  it.each([
    ['top-left', 0, -40, -40],
    ['top-right', 1, 40, -40],
    ['bottom-left', 2, -40, 40],
    ['bottom-right', 3, 40, 40],
  ])('can enlarge an image smaller than its %s handle', async (_name, index, x, y) => {
    const editor = await createEditor();
    editor.img.width = 16;
    editor.img.height = 16;
    await flush();
    editor.click();
    editor.img.getBoundingClientRect = () => ({ left: 0, top: 0, width: 16, height: 16 });
    const handle = editor.handles()[index];
    handle.getBoundingClientRect = () => ({
      left: index % 2 ? -9 : 1,
      top: index > 1 ? -9 : 1,
      width: 24,
      height: 24,
    });
    editor.pressHandle({ handle });
    editor.moveMouse(x, y);

    expect(editor.screenSize()).toBe('56x56');
  });

  it('measures which side a handle with a percentage position is on', async () => {
    const positions = [{ top: '50%', left: 'calc(100% - 8px)' }];
    const editor = await createEditor({ options: { positions } });
    editor.click();
    editor.img.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 50 });
    const handle = editor.handles()[0];
    handle.getBoundingClientRect = () => ({ left: 92, top: 25, width: 15, height: 15 });
    editor.pressHandle({ handle });
    editor.moveMouse(40);

    expect(editor.screenSize()).toBe('140x70');
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors, flush } from './helpers.js';

afterEach(destroyEditors);

describe('the overlay', () => {
  it('has four corner handles with matching resize cursors', async () => {
    const editor = await createEditor();
    editor.click();

    expect(editor.handles().map((handle) => handle.style.cursor)).toEqual([
      'nwse-resize',
      'nesw-resize',
      'nesw-resize',
      'nwse-resize',
    ]);
  });

  it('is hidden from screen readers', async () => {
    const editor = await createEditor();
    editor.click();

    expect(editor.frame().getAttribute('aria-hidden')).toBe('true');
  });

  it('is removed with its handles when the image is deselected', async () => {
    const editor = await createEditor();
    editor.click();
    editor.quill.setSelection(0, 0, 'user');
    await flush();

    expect(editor.overlays()).toHaveLength(0);
  });

  it('sits over the image', async () => {
    const editor = await createEditor();
    editor.img.getBoundingClientRect = () => ({ left: 50, top: 30, width: 100, height: 50 });
    editor.quill.root.getBoundingClientRect = () => ({ left: 10, top: 10, width: 500, height: 300 });
    editor.click();

    const { left, top, width, height } = editor.overlay().style;
    expect({ left, top, width, height }).toEqual({ left: '40px', top: '20px', width: '100px', height: '50px' });
  });

  it('moves with the image when the content changes', async () => {
    const editor = await createEditor();
    editor.quill.root.getBoundingClientRect = () => ({ left: 10, top: 10, width: 500, height: 300 });
    editor.img.getBoundingClientRect = () => ({ left: 50, top: 30, width: 100, height: 50 });
    editor.click();

    editor.img.getBoundingClientRect = () => ({ left: 60, top: 80, width: 100, height: 50 });
    editor.quill.insertText(editor.quill.getLength() - 1, '!', 'api');
    await flush();

    expect(editor.overlay().style.left).toBe('50px');
    expect(editor.overlay().style.top).toBe('70px');
  });
});

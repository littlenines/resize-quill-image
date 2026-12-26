import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

const observers = [];

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    targets = new Set();
    constructor(callback) {
      this.resize = callback;
      observers.push(this);
    }
    observe(target) {
      this.targets.add(target);
    }
    disconnect() {
      this.targets.clear();
    }
  });
});

afterEach(() => {
  destroyEditors();
  observers.length = 0;
  vi.unstubAllGlobals();
});

describe('resizing the text area', () => {
  it('fits the frame to the new size while an image is selected', async () => {
    const editor = await createEditor();
    editor.click();
    expect(observers[0].targets.has(editor.quill.root)).toBe(true);

    Object.defineProperty(editor.quill.root, 'clientWidth', { value: 320 });
    observers[0].resize();

    expect(editor.frame().style.width).toBe('320px');
  });

  it.each([
    ['the image is deselected', (editor) => editor.imageResize.hide()],
    ['the module is destroyed', (editor) => editor.imageResize.destroy()],
  ])('stops watching when %s', async (_, stop) => {
    const editor = await createEditor();
    editor.click();
    stop(editor);

    expect(observers[0].targets.size).toBe(0);
  });
});

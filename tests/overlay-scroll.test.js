import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

async function createScrollingEditor(options) {
  const editor = await createEditor({ options });
  const { root } = editor.quill;
  const position = { left: 50, top: 100 };

  root.style.overflowY = 'auto';
  root.getBoundingClientRect = () => new DOMRect(0, 0, 400, 300);
  Object.defineProperties(root, { clientWidth: { value: 400 }, clientHeight: { value: 300 } });
  editor.host.getBoundingClientRect = () => new DOMRect(0, 0, 400, 300);
  editor.img.getBoundingClientRect = () => new DOMRect(position.left, position.top, 100, 50);

  editor.scrollImageTo = (moved, scroller = root) => {
    Object.assign(position, moved);
    scroller.dispatchEvent(new Event('scroll'));
  };
  editor.click();
  return editor;
}

describe('scrolling the text area', () => {
  it('keeps the overlay on the image', async () => {
    const editor = await createScrollingEditor();
    editor.scrollImageTo({ top: 30 });

    expect(editor.overlay().style.top).toBe('30px');
    expect(editor.frame().style.overflow).toBe('visible');
  });

  it('follows an element that scrolls inside the text area', async () => {
    const editor = await createScrollingEditor();
    editor.scrollImageTo({ left: 20 }, editor.img.parentElement);

    expect(editor.overlay().style.left).toBe('20px');
  });

  it('keeps the frame on the visible text area', async () => {
    const editor = await createScrollingEditor();
    editor.scrollImageTo({ top: -500 });

    const { left, top, width, height } = editor.frame().style;
    expect({ left, top, width, height }).toEqual({ left: '0px', top: '0px', width: '400px', height: '300px' });
  });

  it.each([
    ['top', { top: -20 }],
    ['right', { left: 330 }],
    ['bottom', { top: 260 }],
    ['left', { left: -40 }],
  ])('cuts the overlay off at the %s edge until the image is back in view', async (_, position) => {
    const editor = await createScrollingEditor();
    editor.scrollImageTo(position);
    expect(editor.frame().style.overflow).toBe('hidden');

    editor.scrollImageTo({ left: 50, top: 40 });
    expect(editor.frame().style.overflow).toBe('visible');
  });

  it('does not cut the overlay off when the text area does not clip its content', async () => {
    const editor = await createScrollingEditor();
    editor.quill.root.style.overflowY = 'visible';
    editor.scrollImageTo({ top: 260 });

    expect(editor.frame().style.overflow).toBe('visible');
  });

  it('does nothing when no image is selected or after destroy()', async () => {
    const editor = await createScrollingEditor();
    editor.imageResize.hide();
    editor.scrollImageTo({ top: 10 });
    editor.imageResize.destroy();
    editor.scrollImageTo({ top: 20 });

    expect(editor.overlays()).toHaveLength(0);
  });

  it('scrolls the text area when the wheel is used over the overlay', async () => {
    const editor = await createScrollingEditor();
    const wheel = (init) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init });
      editor.overlay().dispatchEvent(event);
      return [editor.quill.root.scrollTop, event.defaultPrevented];
    };

    expect(wheel({ deltaY: 40 })).toEqual([40, true]);
    expect(wheel({ deltaY: 40, ctrlKey: true })).toEqual([40, false]);
    expect(wheel({ deltaY: 0 })).toEqual([40, false]);
  });
});

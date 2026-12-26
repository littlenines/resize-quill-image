import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

describe('the size badge', () => {
  it('shows the image size', async () => {
    const editor = await createEditor();
    editor.click();

    expect(editor.badge().textContent).toBe('100 × 50');
  });

  it('updates while resizing', async () => {
    const editor = await createEditor();
    editor.click();
    await editor.startDrag({ x: 40, frames: 1 });

    expect(editor.badge().textContent).toBe('140 × 70');
  });

  it('sits outside small images and inside large ones', async () => {
    const editor = await createEditor();
    editor.click();
    expect(editor.badge().style.right).toMatch(/^-/);

    await editor.drag({ x: 100, frames: 1 });
    expect(editor.badge().style.right).toBe('20px');
  });
});

describe('the help icon', () => {
  it('shows the keyboard shortcuts on hover', async () => {
    const editor = await createEditor();
    editor.click();
    const tooltip = editor.tooltip();

    expect(tooltip.style.display).toBe('none');
    expect([...tooltip.children].map((line) => line.textContent)).toEqual([
      'Shift for vertical',
      'Ctrl for custom',
      'Alt for horizontal',
    ]);

    editor.helpIcon().dispatchEvent(new MouseEvent('mouseenter'));
    expect(tooltip.style.display).toBe('block');

    editor.helpIcon().dispatchEvent(new MouseEvent('mouseleave'));
    expect(tooltip.style.display).toBe('none');
  });
});

import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

describe('style options', () => {
  it('merges handleStyles with the defaults', async () => {
    const editor = await createEditor({ options: { handleStyles: { backgroundColor: 'red' } } });
    editor.click();

    const handle = editor.bottomRightHandle();
    expect(handle.style.backgroundColor).toBe('red');
    expect(handle.style.width).toBe('15px');
  });

  it('merges overlayStyles with the defaults', async () => {
    const editor = await createEditor({ options: { overlayStyles: { border: '2px solid red' } } });
    editor.click();

    expect(editor.overlay().style.border).toBe('2px solid red');
    expect(editor.overlay().style.boxSizing).toBe('border-box');
  });

  it('merges displaySizeStyles with the defaults', async () => {
    const editor = await createEditor({ options: { displaySizeStyles: { color: 'red' } } });
    editor.click();

    expect(editor.badge().style.color).toBe('red');
    expect(editor.badge().style.fontSize).toBe('12px');
  });

  it('drops the light inner line when a custom border is set', async () => {
    const editor = await createEditor({ options: { overlayStyles: { borderColor: 'red' } } });
    editor.click();

    expect(editor.overlay().style.borderStyle).toBe('dashed');
    expect(editor.overlay().style.boxShadow).toBe('none');
  });

  it('keeps the light inner line when only the border radius is set', async () => {
    const editor = await createEditor({ options: { overlayStyles: { borderRadius: '4px' } } });
    editor.click();

    expect(editor.overlay().style.boxShadow).toContain('inset');
  });

  it('uses the defaults for single styles set to undefined', async () => {
    const options = {
      overlayStyles: { border: undefined },
      handleStyles: { width: undefined },
      displaySizeStyles: { fontSize: undefined },
    };
    const editor = await createEditor({ options });
    editor.click();

    expect(editor.overlay().style.borderStyle).toBe('dashed');
    expect(editor.overlay().style.boxShadow).toContain('inset');
    expect(editor.bottomRightHandle().style.width).toBe('15px');
    expect(editor.badge().style.fontSize).toBe('12px');
  });
});

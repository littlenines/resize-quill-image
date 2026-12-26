import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors, flush } from './helpers.js';

afterEach(destroyEditors);

describe('pressing the mouse button', () => {
  const press = (target) => target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));

  it('hides the selection highlight before the click on an image', async () => {
    const editor = await createEditor();
    press(editor.img);
    expect(editor.hasNoSelectionClass()).toBe(true);

    press(editor.quill.root);
    expect(editor.hasNoSelectionClass()).toBe(false);
  });

  it('keeps the highlight hidden while an image is selected', async () => {
    const editor = await createEditor();
    editor.click();
    press(editor.quill.root);

    expect(editor.hasNoSelectionClass()).toBe(true);
  });

  it('changes nothing in a read-only editor', async () => {
    const editor = await createEditor({ readOnly: true });
    press(editor.img);

    expect(editor.hasNoSelectionClass()).toBe(false);
  });
});

describe('deselecting an image', () => {
  it('hides the UI and restores the text selection highlight when the cursor moves to text', async () => {
    const editor = await createEditor();
    editor.click();
    editor.quill.setSelection(0, 0, 'user');
    await flush();

    expect(editor.isShown()).toBe(false);
    expect(editor.hasNoSelectionClass()).toBe(false);
  });

  it('hides the UI when the editor loses the selection', async () => {
    const editor = await createEditor();
    editor.click();
    editor.quill.setSelection(null);
    await flush();

    expect(editor.isShown()).toBe(false);
  });

  it('hides the UI when the selected image is deleted', async () => {
    const editor = await createEditor();
    editor.click();
    editor.quill.deleteText(editor.imageIndex, 1, 'user');
    await flush();

    expect(editor.isShown()).toBe(false);
    expect(editor.hasNoSelectionClass()).toBe(false);
  });

  it('keeps the UI when other content changes', async () => {
    const editor = await createEditor();
    editor.click();
    editor.quill.insertText(editor.quill.getLength() - 1, '!', 'api');
    await flush();

    expect(editor.isShown()).toBe(true);
  });
});

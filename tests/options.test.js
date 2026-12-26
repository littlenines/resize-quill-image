import { afterEach, describe, expect, it } from 'vitest';
import { createEditor, destroyEditors } from './helpers.js';

afterEach(destroyEditors);

describe('options', () => {
  it('shows the size badge and help icon by default', async () => {
    const editor = await createEditor();
    editor.click();

    expect(editor.overlay().textContent).toContain('100 × 50');
    expect(editor.overlay().textContent).toContain('?');
  });

  it('hides the size badge with displaySize: false', async () => {
    const editor = await createEditor({ options: { displaySize: false } });
    editor.click();

    expect(editor.overlay().textContent).not.toContain('×');
  });

  it('hides the help icon with helpIcon: false', async () => {
    const editor = await createEditor({ options: { helpIcon: false } });
    editor.click();

    expect(editor.overlay().textContent).not.toContain('?');
  });

  it('leaves the text selection highlight alone with styleSelection: false', async () => {
    const editor = await createEditor({ options: { styleSelection: false } });
    editor.click();

    expect(editor.isShown()).toBe(true);
    expect(editor.hasNoSelectionClass()).toBe(false);
  });

  it('uses a custom noSelectionClass', async () => {
    const editor = await createEditor({ options: { noSelectionClass: 'my-no-selection' } });
    editor.click();

    expect(editor.hasNoSelectionClass('my-no-selection')).toBe(true);
    expect(editor.hasNoSelectionClass()).toBe(false);
  });

  it('uses the defaults for options set to undefined', async () => {
    const options = {
      positions: undefined,
      minWidth: undefined,
      minHeight: undefined,
      displaySize: undefined,
      overlayStyles: undefined,
    };
    const editor = await createEditor({ options });
    editor.click();
    expect(editor.handles()).toHaveLength(4);
    expect(editor.badge()).toBeDefined();

    await editor.drag({ x: 40, frames: 1 });
    expect(editor.screenSize()).toBe('140x70');
  });

  it('places handles where positions says', async () => {
    const positions = [{ top: 0, left: 0 }, { bottom: 0, right: 0 }];
    const editor = await createEditor({ options: { positions } });
    editor.click();

    const handles = editor.handles();
    expect(handles).toHaveLength(2);
    expect([handles[0].style.top, handles[0].style.left]).toEqual(['0px', '0px']);
    expect([handles[1].style.bottom, handles[1].style.right]).toEqual(['0px', '0px']);
  });
});

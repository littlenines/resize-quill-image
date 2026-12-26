import { OverlayManager } from "./OverlayManager.js";
import { HandleManager } from "./HandleManager.js";
import { DragController } from "./DragController.js";
import { DisplaySizeManager } from "./DisplaySizeManager.js";
import { TooltipInfoManager } from "./TooltipInfoManager.js";

export class ResizeUIController {
  /**
   * @param {HTMLElement} parent
   * @param {Required<import('../index.d.ts').ImageResizeOptions>} options
   * @param {import('quill').default} quill
   */
  constructor(parent, options, quill) {
    this.options = options;
    this.img = null;
    this._showing = false;

    /** @type {OverlayManager | null} */
    this.overlayManager = new OverlayManager(parent, options.overlayStyles, quill.root);
    /** @type {DragController | null} */
    this.dragController = new DragController(
      options.minWidth,
      options.minHeight,
      this.overlayManager,
      null,
      null,
      quill,
    );

    this.root = quill.root;
    this.resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => this.reposition());

    this.handleMousedown = this.handleMousedown.bind(this);
  }

  /** @param {HTMLImageElement} img */
  show(img) {
    if (this.img === img) return;
    if (!img || !(img instanceof HTMLImageElement)) return;
    if (this._showing) return;

    this._showing = true;
    this.hide();

    this.img = img;
    if (!this.overlayManager?.overlay) this.overlayManager?.create();
    this.handleManager = new HandleManager(
      this.overlayManager?.overlay,
      this.options.positions,
      this.options.handleStyles,
      this.handleMousedown,
    );
    this.handleManager.createHandles();
    this.reposition();
    this.resizeObserver?.observe(this.root);

    if (this.options.displaySize) {
      this.displaySizeManager = new DisplaySizeManager(
        this.overlayManager?.overlay,
        this.img,
        this.options.displaySizeStyles,
      );
      this.displaySizeManager.create();
      this.dragController?.setDisplaySizeManager(this.displaySizeManager);
    }

    if (this.options.helpIcon) {
      this.tooltipInfoManager = new TooltipInfoManager(
        this.overlayManager?.overlay,
      );
      this.tooltipInfoManager.create();
      this.dragController?.setTooltipInfoManager(this.tooltipInfoManager);
    }

    this._showing = false;
  }

  hide() {
    this.resizeObserver?.disconnect();
    this.dragController?.setDisplaySizeManager(null);
    this.dragController?.setTooltipInfoManager(null);

    if (this.handleManager) this.handleManager.removeHandles();
    this.handleManager = null;
    this.overlayManager?.remove();

    if (this.displaySizeManager) this.displaySizeManager.remove();
    this.displaySizeManager = null;

    if (this.tooltipInfoManager) {
      this.tooltipInfoManager.remove();
      this.tooltipInfoManager = null;
    }

    this.img = null;
  }

  reposition() {
    if (this.img) this.overlayManager?.reposition(this.img);
  }

  update() {
    this.reposition();
    if (this.displaySizeManager) this.displaySizeManager.update();
    if (this.tooltipInfoManager) this.tooltipInfoManager.update();
  }

  /** @param {MouseEvent | TouchEvent} evt */
  handleMousedown(evt) {
    if (!(evt.target instanceof HTMLElement)) return;
    this.dragController?.startDragging(evt, this.img, evt.target);
  }

  destroy() {
    this.hide();
    this.dragController?.destroy();
    this.dragController = null;
    this.overlayManager = null;
  }
}

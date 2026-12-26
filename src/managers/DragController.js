/**
 * @import Quill from 'quill'
 * @import { OverlayManager } from './OverlayManager.js'
 * @import { DisplaySizeManager } from './DisplaySizeManager.js'
 * @import { TooltipInfoManager } from './TooltipInfoManager.js'
 */

/** @param {MouseEvent | TouchEvent} evt */
const getMode = (evt) => {
  if (evt.ctrlKey) return "free";
  if (evt.shiftKey) return "vertical";
  if (evt.altKey) return "horizontal";
  return "proportional";
};

/**
 * @param {string} start
 * @param {string} end
 * @param {number} offset
 */
const getDirection = (start, end, offset) => {
  if (start && !end && !start.includes("%")) return -1;
  if (end && !start && !end.includes("%")) return 1;
  return offset < -1 ? -1 : 1;
};

export class DragController {
  /**
   * @param {number} minWidth
   * @param {number} minHeight
   * @param {OverlayManager | null} overlayManager
   * @param {DisplaySizeManager | null} displaySizeManager
   * @param {TooltipInfoManager | null} tooltipInfoManager
   * @param {Quill | null} quill
   */
  constructor(
    minWidth,
    minHeight,
    overlayManager,
    displaySizeManager,
    tooltipInfoManager,
    quill,
  ) {
    this.minWidth = minWidth;
    this.minHeight = minHeight;
    this.overlayManager = overlayManager;
    this.displaySizeManager = displaySizeManager;
    this.tooltipInfoManager = tooltipInfoManager;
    this.quill = quill;
    this.batching = false;

    /** @type {any} */
    this.img = null;
    this.startX = 0;
    this.startY = 0;
    this.startWidth = 0;
    this.startHeight = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.directionX = 1;
    this.directionY = 1;
    /** @type {string | null} */
    this.mode = null;

    this.handleDrag = this.handleDrag.bind(this);
    this.handleMouseup = this.handleMouseup.bind(this);
  }

  /** @param {DisplaySizeManager | null} displaySizeManager */
  setDisplaySizeManager(displaySizeManager) {
    this.displaySizeManager = displaySizeManager;
  }

  /** @param {TooltipInfoManager | null} tooltipInfoManager */
  setTooltipInfoManager(tooltipInfoManager) {
    this.tooltipInfoManager = tooltipInfoManager;
  }

  addEventListeners() {
    document.addEventListener("mousemove", this.handleDrag);
    document.addEventListener("touchmove", this.handleDrag, { passive: false });
    document.addEventListener("mouseup", this.handleMouseup, true);
    document.addEventListener("touchend", this.handleMouseup, true);
    document.addEventListener("touchcancel", this.handleMouseup, true);
    window.addEventListener("blur", this.handleMouseup);
  }

  removeEventListeners() {
    document.removeEventListener("mousemove", this.handleDrag);
    document.removeEventListener("touchmove", this.handleDrag);
    document.removeEventListener("mouseup", this.handleMouseup, true);
    document.removeEventListener("touchend", this.handleMouseup, true);
    document.removeEventListener("touchcancel", this.handleMouseup, true);
    window.removeEventListener("blur", this.handleMouseup);
  }

  startBatch() {
    if (this.batching || !this.quill) return;
    this.quill.scroll.batchStart();
    this.batching = true;
  }

  endBatch() {
    if (!this.batching) return;
    this.batching = false;
    const scroll = this.quill?.scroll;
    if (!scroll) return;

    scroll.update(scroll.observer.takeRecords());
    scroll.batchEnd();
  }

  /**
   * @param {any} evt
   * @param {HTMLImageElement} img
   * @param {HTMLElement} box
   */
  startDragging(evt, img, box) {
    if (this.quill && !this.quill.isEnabled()) return;

    evt.preventDefault();
    if (evt.type === "mousedown" && evt.button !== 0) return;

    this.img = img;

    if (evt.type === "touchstart") {
      if (!evt.changedTouches.length) return;
      this.startX = evt.changedTouches[0].clientX;
      this.startY = evt.changedTouches[0].clientY;
    } else {
      this.startX = evt.clientX;
      this.startY = evt.clientY;
    }

    this.startWidth = img.width || img.naturalWidth;
    this.startHeight = img.height || img.naturalHeight;
    this.mode = null;
    this.setDirection(img, box);

    this.addEventListeners();
    this.startBatch();
  }

  /**
   * @param {HTMLImageElement} img
   * @param {HTMLElement} box
   */
  setDirection(img, box) {
    const imgRect = img.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    const offsetX = boxRect.left + boxRect.width / 2 - (imgRect.left + imgRect.width / 2);
    const offsetY = boxRect.top + boxRect.height / 2 - (imgRect.top + imgRect.height / 2);

    this.directionX = getDirection(box.style.left, box.style.right, offsetX);
    this.directionY = getDirection(box.style.top, box.style.bottom, offsetY);
  }

  restartFromCurrentSize() {
    this.startX = this.lastX;
    this.startY = this.lastY;
    this.startWidth = this.img.offsetWidth;
    this.startHeight = this.img.offsetHeight;
  }

  /**
   * @param {number} deltaX
   * @param {number} deltaY
   */
  resizeProportionally(deltaX, deltaY) {
    const { startWidth, startHeight } = this;
    const aspectRatio = startWidth && startHeight ? startWidth / startHeight : 1;

    const delta = Math.max(deltaX, deltaY, 0) + Math.min(deltaX, deltaY, 0);

    const smallestWidth = Math.min(startWidth || Infinity, Math.max(this.minWidth, this.minHeight * aspectRatio));
    const newWidth = Math.max(startWidth + delta, smallestWidth);

    this.img.width = Math.round(newWidth);
    this.img.height = Math.round(newWidth / aspectRatio);
  }

  /** @param {any} evt */
  handleDrag(evt) {
    if (!this.img) return;

    let clientX, clientY;
    if (evt.type === "touchmove") {
      if (!evt.changedTouches.length) return;
      clientX = evt.changedTouches[0].clientX;
      clientY = evt.changedTouches[0].clientY;
    } else {
      clientX = evt.clientX;
      clientY = evt.clientY;
    }

    const mode = getMode(evt);
    if (this.mode && mode !== this.mode) this.restartFromCurrentSize();
    this.mode = mode;

    const deltaX = (clientX - this.startX) * this.directionX;
    const deltaY = (clientY - this.startY) * this.directionY;

    if (mode === "proportional") {
      this.resizeProportionally(deltaX, deltaY);
    } else {
      if (mode !== "vertical") this.img.width = Math.round(Math.max(this.startWidth + deltaX, this.minWidth));

      if (mode !== "horizontal") this.img.height = Math.round(Math.max(this.startHeight + deltaY, this.minHeight));
    }

    if (this.overlayManager) this.overlayManager.reposition(this.img);

    if (this.displaySizeManager) this.displaySizeManager.update();
    if (this.tooltipInfoManager) this.tooltipInfoManager.update();

    this.lastX = clientX;
    this.lastY = clientY;
  }

  handleMouseup() {
    this.removeEventListeners();
    this.endBatch();
    this.img = null;
  }

  destroy() {
    this.removeEventListeners();
    this.endBatch();
    this.img = null;
    this.overlayManager = null;
    this.displaySizeManager = null;
    this.tooltipInfoManager = null;
    this.quill = null;
  }
}

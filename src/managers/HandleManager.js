export class HandleManager {
  /**
   * @param {HTMLElement} overlay
   * @param {import('../index.d.ts').HandlePosition[]} positions
   * @param {import('../index.d.ts').CSSStyles} handleStyles
   * @param {(evt: MouseEvent | TouchEvent) => void} mousedownCallback
   */
  constructor(overlay, positions, handleStyles, mousedownCallback) {
    this.overlay = overlay;
    this.positions = positions;
    this.handleStyles = handleStyles;
    this.mousedownCallback = mousedownCallback;
    /** @type {HTMLElement[]} */
    this.boxes = [];
  }

  createHandles() {
    this.positions.forEach((pos) => {
      const box = document.createElement("div");
      box.className = "ql-image-resize-handle";
      Object.assign(box.style, this.handleStyles, pos);

      const isDiagonalNWSE = (pos.top !== undefined && pos.left !== undefined) || (pos.bottom !== undefined && pos.right !== undefined);
      
      box.style.cursor = isDiagonalNWSE ? "nwse-resize" : "nesw-resize";

      box.addEventListener("mousedown", this.mousedownCallback, false);
      box.addEventListener("touchstart", this.mousedownCallback, { passive: false });

      this.overlay.appendChild(box);
      this.boxes.push(box);
    });
  }

  removeHandles() {
    this.boxes.forEach((box) => {
      box.removeEventListener("mousedown", this.mousedownCallback);
      box.removeEventListener("touchstart", this.mousedownCallback);
      box.onmousedown = null;
      box.ontouchstart = null;
      box.remove();
    });

    this.boxes = [];
  }
}

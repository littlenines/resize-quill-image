export class OverlayManager {
  /**
   * @param {HTMLElement} parent
   * @param {import('../index.d.ts').CSSStyles} styles
   * @param {HTMLElement} root
   */
  constructor(parent, styles, root) {
    this.parent = parent;
    this.styles = styles;
    this.root = root;
    /** @type {any} */
    this.frame = null;
    /** @type {any} */
    this.overlay = null;

    this.handleWheel = this.handleWheel.bind(this);
  }

  create() {
    this.frame = document.createElement("div");
    this.frame.setAttribute("aria-hidden", "true");
    Object.assign(this.frame.style, { position: "absolute", pointerEvents: "none" });

    this.overlay = document.createElement("div");
    Object.assign(this.overlay.style, { pointerEvents: "auto" }, this.styles);
    this.overlay.addEventListener("wheel", this.handleWheel, { passive: false });
    this.frame.appendChild(this.overlay);
    this.parent.appendChild(this.frame);
  }

  /** @param {WheelEvent} evt */
  handleWheel(evt) {
    if (evt.ctrlKey) return;

    const { root } = this;
    const { scrollLeft, scrollTop } = root;

    root.scrollLeft += evt.deltaX;
    root.scrollTop += evt.deltaY;

    if (root.scrollLeft !== scrollLeft || root.scrollTop !== scrollTop) evt.preventDefault();
  }

  remove() {
    if (this.overlay) {
      this.overlay.removeEventListener("wheel", this.handleWheel);
      this.frame.remove();
      this.frame = null;
      this.overlay = null;
    }
  }

  /** @param {HTMLImageElement} img */
  reposition(img) {
    if (!this.overlay) return;

    const { root, frame } = this;
    const imgRect = img.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    const container = frame.offsetParent || this.parent;
    const containerRect = container.getBoundingClientRect();

    const left = rootRect.left + root.clientLeft;
    const top = rootRect.top + root.clientTop;
    const isCutOff =
      top - imgRect.top > 1 ||
      left - imgRect.left > 1 ||
      imgRect.right - (left + root.clientWidth) > 1 ||
      imgRect.bottom - (top + root.clientHeight) > 1;

    Object.assign(frame.style, {
      left: `${left - containerRect.left - container.clientLeft + container.scrollLeft}px`,
      top: `${top - containerRect.top - container.clientTop + container.scrollTop}px`,
      width: `${root.clientWidth}px`,
      height: `${root.clientHeight}px`,
      overflow: isCutOff && getComputedStyle(root).overflowY !== "visible" ? "hidden" : "visible",
    });

    Object.assign(this.overlay.style, {
      left: `${imgRect.left - left}px`,
      top: `${imgRect.top - top}px`,
      width: `${imgRect.width}px`,
      height: `${imgRect.height}px`,
    });
  }
}

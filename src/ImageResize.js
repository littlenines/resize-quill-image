import { Module } from "quill";
import { DEFAULT_OPTIONS } from "./constants.js";
import { ResizeUIController } from "./managers/ResizeUIController.js";

const injectCSS = () => {
    if (typeof document === 'undefined') return;

    const style = document.createElement('style');

    style.textContent = `
        .no-selection::selection,
        .no-selection img::selection { background: transparent !important; }
        .no-selection img { forced-color-adjust: none; }
        @media (forced-colors: active) {
            .ql-image-resize-handle {
                background-color: Highlight !important;
                border: 2px solid Canvas !important;
            }
        }
    `;
    document.head.appendChild(style);
};

injectCSS();

/** @param {Record<string, any>} [options] */
const definedOnly = (options) => {
    const defined = { ...options };
    Object.keys(defined).forEach((key) => {
        if (defined[key] === undefined) delete defined[key];
    });
    return defined;
};

/** @param {import('./index.d.ts').CSSStyles} [styles] */
const mergeOverlayStyles = (styles) => {
    const custom = definedOnly(styles);
    const hasCustomBorder = Object.keys(custom).some((key) => /^border(?!.*Radius)/.test(key));
    return {
        ...DEFAULT_OPTIONS.overlayStyles,
        ...(hasCustomBorder ? { boxShadow: 'none' } : {}),
        ...custom,
    };
};

export default class ImageResize extends Module {
    /**
     * @param {import('quill').default} quill
     * @param {import('./index.d.ts').ImageResizeOptions} [options]
     */
    constructor(quill, options = {}) {
        super(quill, options);
        this.quill = quill;
        this.options = {
            helpIcon: true,
            displaySize: true,
            styleSelection: true,
            ...DEFAULT_OPTIONS,
            ...definedOnly(options),
            overlayStyles: mergeOverlayStyles(options.overlayStyles),
            handleStyles: { ...DEFAULT_OPTIONS.handleStyles, ...definedOnly(options.handleStyles) },
            displaySizeStyles: { ...DEFAULT_OPTIONS.displaySizeStyles, ...definedOnly(options.displaySizeStyles) },
        };

        const rootParent = /** @type {HTMLElement | null} */ (this.quill.root.parentNode);
        if (!rootParent) throw new Error('ImageResize: quill.root has no parentNode');

        /** @type {ResizeUIController | null} */
        this.uiController = new ResizeUIController(rootParent, this.options, this.quill);

        this.bindHandlers();
        this.addEventListeners();
    }

    bindHandlers() {
        this.handleMousedown = this.handleMousedown.bind(this);
        this.handleClick = this.handleClick.bind(this);
        this.handleSelectionChange = this.handleSelectionChange.bind(this);
        this.handleTextChange = this.handleTextChange.bind(this);
        this.handleScroll = this.handleScroll.bind(this);
    }

    addEventListeners() {
        this.quill.root.addEventListener("mousedown", this.handleMousedown);
        this.quill.root.addEventListener("click", this.handleClick);
        this.quill.root.addEventListener("scroll", this.handleScroll, true);
        this.quill.on("selection-change", this.handleSelectionChange);
        this.quill.on("text-change", this.handleTextChange);
    }

    removeEventListeners() {
        this.quill.root.removeEventListener("mousedown", this.handleMousedown);
        this.quill.root.removeEventListener("click", this.handleClick);
        this.quill.root.removeEventListener("scroll", this.handleScroll, true);
        this.quill.off("selection-change", this.handleSelectionChange);
        this.quill.off("text-change", this.handleTextChange);
    }

    /** @param {MouseEvent} evt */
    handleMousedown(evt) {
        if (!this.quill.isEnabled()) return;

        if (evt.target instanceof HTMLImageElement) this.disableTextSelection();
        else if (!this.uiController?.img) this.enableTextSelection();
    }

    /** @param {MouseEvent} evt */
    handleClick(evt) {
        if (!this.quill.isEnabled()) return this.deselect();

        if (evt.target instanceof HTMLImageElement) {
            const blot = /** @type {any} */ (this.quill.constructor).find(evt.target);
            if (blot) {
                this.quill.setSelection(blot.offset(this.quill.scroll), blot.length(), 'silent');
                this.show(evt.target);
                this.disableTextSelection();
            }
        }
    }

    /** @param {import('quill').Range | null} range */
    handleSelectionChange(range) {
        if (!range) return this.hide();
        if (!this.quill.isEnabled()) return this.deselect();

        const [blot] = range.length === 1
            ? this.quill.scroll.descendant(/** @type {any} */ (this.quill.constructor).import('formats/image'), range.index)
            : [null];

        if (blot && blot.domNode instanceof HTMLImageElement) {
            this.disableTextSelection();
            this.show(blot.domNode);
        } else {
            this.enableTextSelection();
            this.hide();
        }
    }

    handleTextChange() {
        const img = this.uiController?.img;
        if (!img) return;

        if (img && !this.quill.root.contains(img)) {
            this.hide();
            this.enableTextSelection();
        } else {
            this.uiController?.update();
        }
    }

    handleScroll() {
        this.uiController?.reposition();
    }

    disableTextSelection() {
        if (this.options.styleSelection) this.quill.root.classList.toggle(this.options.noSelectionClass, true);
    }

    enableTextSelection() {
        if (this.options.styleSelection) this.quill.root.classList.toggle(this.options.noSelectionClass, false);
    }

    /** @param {HTMLImageElement} img */
    show(img) {
        this.uiController?.show(img);
    }

    hide() {
        this.uiController?.hide();
    }

    deselect() {
        this.enableTextSelection();
        this.hide();
    }

    destroy() {
        if (!this.quill) return;

        this.removeEventListeners();
        this.enableTextSelection();
        this.uiController?.destroy();
        this.uiController = null;
        this.quill = /** @type {any} */ (null);
    }
}

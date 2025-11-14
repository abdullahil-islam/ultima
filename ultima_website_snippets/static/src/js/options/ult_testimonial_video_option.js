/** @odoo-module **/

import options from "@web_editor/js/editor/snippets.options";

/**
 * ULT Testimonial Video URL option
 * - Shows for the testimonial section
 * - Edits data-video-url on the ACTIVE .carousel-item inside #ultTestimonialCarousel
 */
options.registry.UltTestimonialVideoURL = options.Class.extend({
    name: "ULT Testimonial · Video URL",
    template: "your_module_name.ult_testimonial_video_option_template",
    // Show this option when user selects your testimonial section:
    selector: ".ult_home_testimonials_wrapper",

    /**
     * Called when the option UI is mounted.
     */
    async start() {
        const res = await this._super(...arguments);
        this._bindUI();
        this._refreshInputFromActiveSlide();
        return res;
    },

    /**
     * When the target (selected snippet DOM) changes in the editor,
     * keep the sidebar input in sync.
     */
    onTargetChange() {
        this._refreshInputFromActiveSlide();
    },

    // ---- Private helpers ----

    _bindUI() {
        // Input change
        const inputEl = this.el.querySelector('we-input[data-name="video_url"] input');
        if (inputEl) {
            inputEl.addEventListener("change", (ev) => {
                this._applyUrlToActiveSlide(ev.target.value || "");
            });
        }

        // Buttons
        this.el.querySelector('we-button[data-name="clear_url"]')
            ?.addEventListener("click", () => this._applyUrlToActiveSlide(""));

        this.el.querySelector('we-button[data-name="prev_slide"]')
            ?.addEventListener("click", () => this._goto("prev"));

        this.el.querySelector('we-button[data-name="next_slide"]')
            ?.addEventListener("click", () => this._goto("next"));
    },

    _carouselEl() {
        return this.$target[0]?.querySelector("#ultTestimonialCarousel");
    },

    _activeSlide() {
        const c = this._carouselEl();
        return c?.querySelector(".carousel-item.active") || null;
    },

    _refreshInputFromActiveSlide() {
        const inputEl = this.el.querySelector('we-input[data-name="video_url"] input');
        const active = this._activeSlide();
        if (!inputEl || !active) return;
        inputEl.value = active.getAttribute("data-video-url") || "";
    },

    _applyUrlToActiveSlide(url) {
        const active = this._activeSlide();
        if (!active) return;

        const trimmed = (url || "").trim();
        if (trimmed) {
            active.setAttribute("data-video-url", trimmed);
            active.querySelector(".ult-play-btn")?.removeAttribute("hidden");
        } else {
            active.removeAttribute("data-video-url");
            active.querySelector(".ult-play-btn")?.setAttribute("hidden", "");
        }
        // Keep the input in sync
        this._refreshInputFromActiveSlide();
    },

    _goto(direction) {
        const c = this._carouselEl();
        if (!c) return;
        // Use Bootstrap's Carousel API if available in editor, else simulate with classes.
        // eslint-disable-next-line no-undef
        const bs = window.bootstrap?.Carousel.getOrCreateInstance(c);
        if (bs) {
            direction === "prev" ? bs.prev() : bs.next();
        } else {
            // Fallback: toggle 'active' manually in editor (rare).
            const slides = [...c.querySelectorAll(".carousel-item")];
            const idx = slides.findIndex((s) => s.classList.contains("active"));
            if (idx >= 0) {
                slides[idx].classList.remove("active");
                const nextIdx = direction === "prev"
                    ? (idx - 1 + slides.length) % slides.length
                    : (idx + 1) % slides.length;
                slides[nextIdx].classList.add("active");
            }
        }
        // After moving, sync the input to the new active slide
        setTimeout(() => this._refreshInputFromActiveSlide(), 0);
    },
});

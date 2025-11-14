/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";
import Dialog from "@web/legacy/js/core/dialog"; // ✅ Odoo's dialog (no window.bootstrap needed)

/** Normalize YouTube URLs to embed form */
function toYouTubeEmbed(url) {
    try {
        const u = new URL(url);
        const host = u.hostname.replace(/^www\./, "");
        let id = null;

        if (host === "youtube.com" || host === "m.youtube.com") {
            if (u.pathname === "/watch") {
                id = u.searchParams.get("v");
            } else if (u.pathname.startsWith("/shorts/")) {
                id = u.pathname.split("/")[2];
            } else if (u.pathname.startsWith("/embed/")) {
                id = u.pathname.split("/")[2];
                return `https://www.youtube.com/embed/${id}`;
            }
        } else if (host === "youtu.be") {
            id = u.pathname.slice(1);
        }
        if (!id) return null;
        return `https://www.youtube.com/embed/${id}`;
    } catch {
        return null;
    }
}

publicWidget.registry.UltTestimonialVideo = publicWidget.Widget.extend({
    selector: ".ult_home_testimonials_wrapper",
    events: {
        "click .ult-play-btn": "_onPlayClick",
        "click .testimonial-media .testimonial-image": "_onPlayClick",
    },

    start() {
        this._videoDialog = null;
        return this._super(...arguments);
    },

    /** Click handler for play button / image */
    _onPlayClick(ev) {
        ev.preventDefault();
        ev.stopPropagation();

        const slide = ev.currentTarget.closest(".carousel-item");
        if (!slide) return;

        const url = slide.getAttribute("data-video-url");
        if (!url) return;

        const embed = toYouTubeEmbed(url);
        if (!embed) return;

        this._openVideoDialog(`${embed}?autoplay=1&mute=1&rel=0&playsinline=1`);
    },

    /** Open Odoo Dialog with responsive 16:9 iframe, destroy on close */
    _openVideoDialog(src) {
        // Build content (jQuery is available in legacy widgets)
        const $content = $(`
            <div class="o_ult_video_wrapper" style="background:#000;">
                <div class="ratio ratio-16x9">
                    <iframe
                        src="${src}"
                        allow="autoplay; encrypted-media"
                        allowfullscreen="1"
                        title="YouTube video"
                        style="border:0;">
                    </iframe>
                </div>
            </div>
        `);

        // If a dialog is already open, close it first
        if (this._videoDialog) {
            this._videoDialog.close();
            this._videoDialog = null;
        }

        // Create and open dialog
        this._videoDialog = new Dialog(this, {
            title: "",
            $content,
            size: "extra-large",
            technical: false,
            fullscreen: false,
            buttons: [],
            showFooter: false,
        });

        // Clean up iframe on close to stop playback
        this._videoDialog.on("closed", this, () => {
            try {
                $content.find("iframe").attr("src", "");
            } catch {}
            this._videoDialog = null;
        });

        this._videoDialog.open();
    },

    destroy() {
        if (this._videoDialog) {
            this._videoDialog.close();
            this._videoDialog = null;
        }
        this._super(...arguments);
    },
});

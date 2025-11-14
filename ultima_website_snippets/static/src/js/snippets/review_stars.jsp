/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.ultimaReviewStars = publicWidget.Widget.extend({
    selector: ".ult-rev-stars",

    /**
     * Called automatically when widget is mounted
     */
    start: function () {
        this.renderStars();
        return this._super(...arguments);
    },

    renderStars: function () {
        this.$el.empty();
        const rating = parseFloat(this.$el.closest(".ult-rev-item").data("rating")) || 0;
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const maxStars = 5;

        let starsHtml = "";

        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<span class="star full">★</span>';
        }
        if (halfStar) {
            starsHtml += '<span class="star half">★</span>';
        }
        for (let i = fullStars + (halfStar ? 1 : 0); i < maxStars; i++) {
            starsHtml += '<span class="star empty">★</span>';
        }

        this.$el.html(starsHtml);
    },
});


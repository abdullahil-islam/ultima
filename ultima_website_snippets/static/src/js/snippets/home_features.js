/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.ultimaHomeFeatures = publicWidget.Widget.extend({
    selector: '.ult_feature_section_wrapper',
    events: {
        'mouseenter .feature-card': 'showFeatureDescription',
        'mouseleave .feature-card': 'hideFeatureDescription',
    },

    showFeatureDescription: function(event) {
        // Remove placeholder
        const placeholderCard = this.$el.find('.card-placeholder');
        if (placeholderCard.length > 0) {
            placeholderCard[0].remove();
        }

        const width = window.innerWidth;

        const grid = this.$el.find('.features-grid')[0];
        const card = event.currentTarget;

        if (width > 540) {
            let placeholder = null;
            placeholder = card.cloneNode(true);
            placeholder.classList.add("card-placeholder");
            card.parentNode.insertBefore(placeholder, card.nextSibling);

            // Get positions
            const rect = card.getBoundingClientRect();
            const gridRect = grid.getBoundingClientRect();
            const top = rect.top - gridRect.top;
            const left = rect.left - gridRect.left;

            // Absolute positioning
            card.style.top = top + "px";
            card.style.left = left + "px";
            card.style.width = rect.width + "px";
        }

        card.classList.add("active");
    },

    hideFeatureDescription: function (event) {
        const width = window.innerWidth;
        const card = event.currentTarget;
        card.classList.remove("active");
        if (width > 540) {
            card.style.top = "";
            card.style.left = "";
            card.style.width = "";

            // Remove placeholder
            const placeholderCard = this.$el.find('.card-placeholder');
            if (placeholderCard.length > 0) {
                placeholderCard[0].remove();
            }
        }
    }
});

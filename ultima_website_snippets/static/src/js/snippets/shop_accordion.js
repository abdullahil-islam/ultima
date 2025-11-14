/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.ultimaAccordion = publicWidget.Widget.extend({
    selector: '.ult_accordion_wrapper',
    events: {
        'click .faq-header': 'accordionToggle',
    },

    accordionToggle: function (event) {
        const header = event.currentTarget;
        const content = header.nextElementSibling;
        const icon = header.querySelector('.faq-icon');

        // Close all other FAQ items
        const allContents = this.$el.find('.faq-content');
        for(let item of allContents) {
            if (item !== content) {
                item.classList.remove('active');
            }
        }

        // Toggle current FAQ item
        content.classList.toggle('active');

        // Rotate icon
        if (content.classList.contains('active')) {
            icon.style.transform = 'rotate(180deg)';
        } else {
            icon.style.transform = 'rotate(0deg)';
        }
    }
});

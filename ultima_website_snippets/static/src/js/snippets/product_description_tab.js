/** @odoo-module **/
import publicWidget from "@web/legacy/js/public/public_widget";

publicWidget.registry.UltTabsUniqueIds = publicWidget.Widget.extend({
    selector: '.ult_tabs_section',
    start() {
        // Base UID for this snippet instance
        const base = `ulttabs-${Date.now()}-${Math.floor(Math.random() * 100000)}`;

        // Find the tab-content wrapper with a placeholder attribute
        const $wrapper = this.$('.ult-tabs-body[data-tab-uid="__WILL_BE_UNIQ__"]');
        if (!$wrapper.length) {
            return this._super(...arguments);
        }

        // Map of original -> unique IDs
        const idMap = {
            '#tab-overview': `#${base}-overview`,
            '#tab-kits': `#${base}-kits`,
            '#tab-manual': `#${base}-manual`,
            '#tab-disclaimer': `#${base}-disclaimer`,
            '#tab-faq': `#${base}-faq`,
        };

        // Update tab buttons' targets
        this.$('.ult-tabs-header .nav-link').each(function () {
            const $btn = $(this);
            const target = $btn.attr('data-bs-target'); // e.g., "#tab-overview"
            if (idMap[target]) {
                $btn.attr('data-bs-target', idMap[target])
                    .attr('aria-controls', idMap[target].slice(1));
            }
        });

        // Update pane IDs to the unique versions
        Object.entries(idMap).forEach(([oldSel, newHash]) => {
            const $pane = this.$(oldSel);
            if ($pane.length) {
                $pane.attr('id', newHash.slice(1));
            }
        });

        // Mark done
        $wrapper.attr('data-tab-uid', base);

        return this._super(...arguments);
    },
});

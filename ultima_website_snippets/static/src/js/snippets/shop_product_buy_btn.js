/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";
const { cartHandlerMixin } = require('@website_sale/js/website_sale_utils');
const { WebsiteSale } = require('@website_sale/js/website_sale');
const { _t } = require("@web/core/l10n/translation");


publicWidget.registry.ultimaShopBuyNowBtn = WebsiteSale.extend(cartHandlerMixin, {
    selector: '.o_wsale_products_main_row',
    events: {
        'click #ult-shop-buy-now-btn': '_onClickShopBuyNowButton'
    },

    init: function () {
        this._super.apply(this, arguments);
        this.notification = this.bindService("notification");
    },

    _onClickShopBuyNowButton: async function (ev) {
        const dataset = ev.currentTarget.dataset;

        const productId = parseInt(dataset.productVariantId);

        if (!productId) {
            return;
        }
        console.log(dataset);
        const isAddToCartAllowed = await this.rpc(`/shop/product/is_add_to_cart_allowed`, {
            product_id: productId,
        });
        if (!isAddToCartAllowed) {
            this.notification.add(
                _t('This product does not exist therefore it cannot be added to cart.'),
                { title: 'User Error', type: 'warning' }
            );
            return;
        }
        this.stayOnPageOption = true;
        this.addToCart({product_id: productId, add_qty: 1});
    }
});

/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";
const { cartHandlerMixin } = require('@website_sale/js/website_sale_utils');
const { WebsiteSale } = require('@website_sale/js/website_sale');
const { _t } = require("@web/core/l10n/translation");


publicWidget.registry.ultimaHomeProducts = publicWidget.Widget.extend({
    selector: '.ult_home_products_wrapper',
    events: {
        'click .tab-button': 'navigationClicked',
    },

    init: function () {
        this._super.apply(this, arguments);
        this.rpc = this.bindService("rpc");
        this.notification = this.bindService("notification");
        this.carouselProducts = [];
        this.currentCarousel = '#home_carousel'
        this._resizeTimer = null;
        this._isTransitioning = false;
    },

    start: async function() {
        this._super.apply(this, arguments);
        await this._fetchProducts('Home');
        this.setProductCarousel(this.currentCarousel);
        $(window).on('resize', this._onResize.bind(this));
    },

    _fetchProducts: async function(tagName) {
//        let res = null;
        this.carouselProducts = await this.rpc('/ultima/home/products-json', {tagName});
//        return res;
    },

    _getItemsPerSlide: function () {
        const width = window.innerWidth;
        if (width < 540) { // Mobile devices (Bootstrap 'sm' breakpoint)
            return 1;
        } else if (width >= 540 && width < 992) { // Tablet devices (Bootstrap 'md' breakpoint)
            return 2;
        } else { // Desktop and larger (Bootstrap 'lg' and up)
            return 3;
        }
    },

    setProductCarousel: function (carouseID) {
        const products = this.carouselProducts;
        const carousel = this.$el.find(carouseID)
        if (carousel.length > 0){
            const slideWrapper = carousel.find('.carousel-inner')[0];
            if (!products.length) {
                slideWrapper.innerHTML = '<h3 class="text-center">No products available.</h3>';
                return;
            }

            let slides = '';
            let chunkSize = 1;
            const itemsPerSlide = this._getItemsPerSlide();
            for (let i = 0; i < products.length; i += itemsPerSlide) {
                const chunk = products.slice(i, i + itemsPerSlide);

                let productCards = '';

                chunk.forEach(product => {
                    let eachCard = `
                        <div class="product-card" style="background-image: url('${product.image}');">
                            <a href="${product.url}" style="height: 100% !important;"></a>
                            <div class="product-overlay">
                                <h3 class="product-name">${product.name}</h3>
                                <div class="product-footer">
                                    <span class="product-price">৳ ${product.reduce_price} BDT</span>
                                    <span class="old-price">৳ ${product.base_price } BDT</span>
                                    <button id="ult-buy-now-btn" class="buy-button" data-visitor-choice="false" data-product-variant-id="${product.variant_id}" data-action="add_to_cart">
                                        Buy Now
                                    </button>
                                </div>
                                <div class="product-info">
                                    <div class="product-details">`;

                                    if (product.feature_01.length) {
                                        eachCard += `<span>${product.feature_01 }</span>`;
                                    }
                                    if (product.feature_02.length) {
                                        eachCard += `<span class="dot"></span><span>${product.feature_02}</span>`;
                                    }
                                    if (product.feature_03.length) {
                                        eachCard += `<span class="dot"></span><span>${product.feature_03 }</span>`;
                                    }
                                    eachCard += `</div>`

                                    if (product.feature_04.length) {
                                        eachCard += `<p class="product-guarantee">${product.feature_04 }</p>`;
                                    }
                                eachCard += `</div>
                            </div>
                        </div>
                    `;
                    productCards += eachCard;
                });

                slides += `
                    <div class="carousel-item ${i === 0 ? 'active' : ''}">
                        <div class="product-slider">
                            ${productCards}
                        </div>
                    </div>
                `;
            }
            slideWrapper.innerHTML = slides;
        }
    },

    navigationClicked: async function(target) {
        // Prevent multiple clicks during transition
        if (this._isTransitioning) {
            return;
        }

        this._isTransitioning = true;

        const $wrapper = this.$el;
        const targetCarousel = target.currentTarget.dataset.target;
        const tagName = target.currentTarget.dataset.tagname;

        // 1. Active class for buttons with smooth transition
        $wrapper.find('.tab-button').removeClass('active');
        target.currentTarget.classList.add('active');

        // 2. Find current and target carousels
        const $currentCarousel = $wrapper.find('.product-carousel').not('.d-none');
        const $targetCarousel = $wrapper.find('#' + targetCarousel);

        // 3. Fade out current carousel
        $currentCarousel.addClass('carousel-fade-out');

        // Wait for fade out animation to complete
        await new Promise(resolve => setTimeout(resolve, 400));

        // 4. Hide current and show target carousel
        $wrapper.find('.product-carousel').addClass('d-none').removeClass('carousel-fade-out');
        $targetCarousel.removeClass('d-none').addClass('carousel-fade-in');

        // 5. Update slider control target
        $wrapper.find('.slider-controls .slider-button.prev')
            .attr('data-bs-target', '#' + targetCarousel);
        $wrapper.find('.slider-controls .slider-button.next')
            .attr('data-bs-target', '#' + targetCarousel);

        // 6. Fetch products and update carousel
        await this._fetchProducts(tagName);
        this.currentCarousel = '#' + targetCarousel;
        this.setProductCarousel(this.currentCarousel);

        // Remove fade-in class after animation
        setTimeout(() => {
            $targetCarousel.removeClass('carousel-fade-in');
            this._isTransitioning = false;
        }, 400);
    },

    _onResize: function () {
        clearTimeout(this._resizeTimer);
        this._resizeTimer = setTimeout(() => {
            this.setProductCarousel(this.currentCarousel);
        }, 250);
    },

    destroy: function () {
        this._super.apply(this, arguments);
        // Remove the resize event listener to prevent memory leaks
        $(window).off('resize', this._onResize);
        clearTimeout(this._resizeTimer); // Clear any pending resize timers
    },
});


publicWidget.registry.ultimaHomeBuyNowBtn = WebsiteSale.extend(cartHandlerMixin, {
    selector: '.ult_home_products_wrapper',
    events: {
        'click #ult-buy-now-btn': '_onClickBuyNowButton'
    },

    init: function () {
        this._super.apply(this, arguments);
        this.notification = this.bindService("notification");
    },

    _onClickBuyNowButton: async function (ev) {
        const dataset = ev.currentTarget.dataset;

        const productId = parseInt(dataset.productVariantId);

        if (!productId) {
            return;
        }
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

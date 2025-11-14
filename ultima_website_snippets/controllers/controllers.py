# -*- coding: utf-8 -*-
import re
from odoo import http
from odoo.http import request
from odoo.tools import lazy
from odoo.addons.website_blog.controllers.main import WebsiteBlog


class WebsiteBlogCustom(WebsiteBlog):

    @http.route([
        '/blog',
        '/blog/page/<int:page>',
        '/blog/tag/<string:tag>',
        '/blog/tag/<string:tag>/page/<int:page>',
    ], type='http', auth="public", website=True, sitemap=True)
    def blog(self, blog=None, tag=None, page=1, search=None, **opt):
        # Call the parent method to get the default response
        response = super(WebsiteBlogCustom, self).blog(blog=blog, tag=tag, page=page, search=search, **opt)

        # Get the current website
        current_website = request.website

        # Add featured and latest blogs to the rendering context
        if hasattr(response, 'qcontext'):
            cover_images = dict()
            top_blogs = current_website.featured_blog_id | current_website.latest_blog_ids
            for blog in top_blogs:
                if blog.cover_properties:
                    s = blog.cover_properties

                    match = re.search(r"url\(['\"]?(.*?)['\"]?\)", s)
                    if match:
                        cover_images[blog.id] = match.group(1)

            response.qcontext.update({
                'featured_blog': current_website.featured_blog_id,
                'latest_blogs': current_website.latest_blog_ids[:2],  # Limit to 2
                'top_cover_images': cover_images
            })

        return response


class UltimaWebsiteSnippets(http.Controller):
    @http.route('/ultima/home/products-json', type='json', auth="public", website=True)
    def ultima_products_json(self, **kwargs):
        tag_name = [kwargs.get('tagName', '')]
        products = request.env['product.template'].sudo().search([
            ('website_published', '=', True),
            ('product_tag_ids.name', 'in', tag_name),
        ])

        website = request.env['website'].get_current_website()
        fiscal_position_sudo = website.fiscal_position_id.sudo()
        pricelist = website.pricelist_id
        products_prices = lazy(lambda: products._get_sales_prices(pricelist, fiscal_position_sudo))
        product_list = []
        for p in products:
            product_list.append({
                'id': p.id,
                'name': p.name,
                'base_price': products_prices[p.id].get('base_price', 0),
                'reduce_price': products_prices[p.id].get('price_reduce'),
                'show_base_price': True if products_prices[p.id].get('base_price', 0) > 0 else False,
                'image': f"/web/image/product.template/{p.id}/image_512",
                'url': p.website_url,
                'category': p.categ_id.name or "",
                'variant_id': p.product_variant_id.id,
                'feature_01': p.feature_01,
                'feature_02': p.feature_02,
                'feature_03': p.feature_03,
                'feature_04': p.feature_04,
            })
        return product_list

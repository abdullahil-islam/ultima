# -*- coding: utf-8 -*-

from odoo import models, fields, api


class ProductTemplate(models.Model):
    _inherit = 'product.template'

    feature_01 = fields.Char()
    feature_02 = fields.Char()
    feature_03 = fields.Char()
    feature_04 = fields.Char()


class Website(models.Model):
    _inherit = 'website'

    featured_blog_id = fields.Many2one(
        'blog.post',
        string='Featured Blog Post',
        help='Select the blog post to display in the featured section'
    )
    latest_blog_ids = fields.Many2many(
        'blog.post',
        'website_latest_blog_rel',
        'website_id',
        'blog_post_id',
        string='Latest Blog Posts',
        help='Select up to 2 blog posts to display in the latest section'
    )

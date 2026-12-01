import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'
import { seoFields } from '../../shared/seoFields'

// Paths under /statistics that are real pages or files on the website, so
// no category or data point may take them as a slug.
export const RESERVED_STAT_SLUGS = ['methodology', 'embed', 'image', 'category', 'statistics']

// A section of the statistics hub (Market size, Seasonality and occupancy,
// ...). Each has its own page at /statistics/<slug>.
export const statCategory = defineType({
  name: 'statCategory',
  title: 'Statistics Category',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'tag' }),
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    { ...marketField, group: 'content' },
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'content',
      description:
        'The page lives at /statistics/<slug>. Do not change this once the category is live: other sites link to it.',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) =>
        rule.required().custom((slug) =>
          slug?.current && RESERVED_STAT_SLUGS.includes(slug.current)
            ? `"${slug.current}" is reserved by the website. Choose another slug.`
            : true
        ),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'One or two plain sentences on what this category covers. Shown on the hub and at the top of the category page.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      group: 'content',
      description: 'Lower numbers come first on the hub.',
      validation: (rule) => rule.required().integer(),
    }),
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  orderings: [{ title: 'Hub order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', order: 'order', slug: 'slug.current' },
    prepare: ({ title, order, slug }) => ({ title, subtitle: `${order ?? '–'} · /statistics/${slug ?? ''}` }),
  },
})

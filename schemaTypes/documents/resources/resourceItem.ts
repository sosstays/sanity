import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField, sameMarketReference } from '../../fields/market'

export const RESOURCE_STAGES = [
  { title: 'Researching short-term letting', value: 'researching' },
  { title: 'Already hosting', value: 'hosting' },
  { title: 'Both', value: 'both' },
]

export const RESOURCE_FORMATS = [
  { title: 'Guide', value: 'guide' },
  { title: 'Checklist', value: 'checklist' },
  { title: 'Tool', value: 'tool' },
  { title: 'Template', value: 'template' },
  { title: 'Official source', value: 'official' },
]

type ItemDoc = { linkType?: string; post?: unknown; path?: string; url?: string; title?: string }

// One entry in the Host Resource Hub (/resources). It never holds the
// content itself: it points at a blog post where it already lives, at
// another page on the site, or at an official external source.
export const resourceItem = defineType({
  name: 'resourceItem',
  title: 'Resource Item',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'link' }),
  fields: [
    marketField,
    defineField({
      name: 'linkType',
      title: 'What does this item link to?',
      type: 'string',
      options: {
        list: [
          { title: 'A blog post', value: 'post' },
          { title: 'Another page on this site', value: 'page' },
          { title: 'An external official source', value: 'external' },
        ],
        layout: 'radio',
      },
      initialValue: 'post',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'post',
      title: 'Blog post',
      type: 'reference',
      to: [{ type: 'blogPost' }],
      options: sameMarketReference,
      description: 'The hub links to the post where it already lives. Its URL does not change.',
      hidden: ({ document }) => document?.linkType !== 'post',
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.document as ItemDoc)?.linkType === 'post' && !value ? 'Choose a blog post' : true
        ),
    }),
    defineField({
      name: 'path',
      title: 'Page path',
      type: 'string',
      description: 'The path of a page on this site, starting with "/". For example /pricing or /short-term-letting-register-ireland.',
      hidden: ({ document }) => document?.linkType !== 'page',
      validation: (rule) =>
        rule.custom((value, context) => {
          if ((context.document as ItemDoc)?.linkType !== 'page') return true
          if (!value) return 'Enter the page path'
          return /^\/[^\s]*$/.test(value) ? true : 'Start with "/" and use no spaces, e.g. /pricing'
        }),
    }),
    defineField({
      name: 'url',
      title: 'External URL',
      type: 'url',
      description: 'Link to the official page itself, not to a news article about it.',
      hidden: ({ document }) => document?.linkType !== 'external',
      validation: (rule) =>
        rule.uri({ scheme: ['https', 'http'] }).custom((value, context) =>
          (context.document as ItemDoc)?.linkType === 'external' && !value ? 'Enter the URL' : true
        ),
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      description: 'Who publishes it, shown next to the link. For example "Fáilte Ireland" or "Revenue".',
      hidden: ({ document }) => document?.linkType !== 'external',
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.document as ItemDoc)?.linkType === 'external' && !value ? 'Say who publishes this' : true
        ),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Shown as the link text. Leave blank for a blog post to use the post’s own title. Required for a page or an external link.',
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.document as ItemDoc)?.linkType !== 'post' && !value ? 'Give this link a title' : true
        ),
    }),
    defineField({
      name: 'whyRead',
      title: 'Why read this',
      type: 'text',
      rows: 2,
      description: 'One plain line on what the reader gets from it. No income promises.',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'stage',
      title: 'Who is it for?',
      type: 'string',
      options: { list: RESOURCE_STAGES, layout: 'radio' },
      initialValue: 'both',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'format',
      title: 'Format',
      type: 'string',
      options: { list: RESOURCE_FORMATS },
      initialValue: 'guide',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Featured?',
      type: 'boolean',
      description: 'Featured items are shown in their section on the hub page. Every item is always listed on the section’s own page.',
      initialValue: false,
    }),
    defineField({
      name: 'lastChecked',
      title: 'Last checked',
      type: 'date',
      description: 'For rules, tax and insurance content: the date the facts were last checked against the official source. Shown on the site.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      postTitle: 'post.title',
      linkType: 'linkType',
      stage: 'stage',
      format: 'format',
      featured: 'featured',
      path: 'path',
      source: 'source',
    },
    prepare: ({ title, postTitle, linkType, stage, format, featured, path, source }) => ({
      title: `${featured ? '★ ' : ''}${title || postTitle || 'Untitled item'}`,
      subtitle: [linkType === 'external' ? source : linkType === 'page' ? path : 'Blog post', stage, format]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

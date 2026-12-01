import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { seoFields } from '../../shared/seoFields'
import { iconField } from '../../shared/iconField'
import { marketField, sameMarketReference } from '../../fields/market'

// /resources/getting-started and /resources/for-hosts are the two fixed
// guide pages, so no section may take either slug.
const RESERVED_SLUGS = ['getting-started', 'for-hosts']

export const hubLink = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    type: 'object',
    description,
    options: { collapsible: true, collapsed: false },
    fields: [
      defineField({ name: 'label', title: 'Link text', type: 'string', description: 'Say where the link goes, e.g. "See how our management works".' }),
      defineField({
        name: 'href',
        title: 'Link',
        type: 'string',
        description: 'A path on this site (e.g. /landlords or /resources/getting-help) or a full https:// URL.',
        validation: (rule) =>
          rule.custom((value) => (!value || /^(\/|https?:\/\/)\S*$/.test(value) ? true : 'Start with "/" or https://')),
      }),
    ],
  })

// One of the sections of the Host Resource Hub. Has its own page at
// /resources/<slug> listing every item in the order set here.
export const resourceSection = defineType({
  name: 'resourceSection',
  title: 'Resource Section',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'stack-compact' }),
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    { ...marketField, group: 'content' },
    defineField({
      name: 'title',
      title: 'Title (H1 on the section page)',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 60 },
      description: 'The page lives at /resources/<slug>. "getting-started" and "for-hosts" are taken by the two guide pages.',
      validation: (rule) =>
        rule.required().custom((value) =>
          value?.current && RESERVED_SLUGS.includes(value.current)
            ? `"${value.current}" is used by a guide page. Choose another slug.`
            : true
        ),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Two or three plain sentences: what this section covers and who it helps.',
      validation: (rule) => rule.required(),
    }),
    { ...iconField({ initialValue: 'book-open' }), group: 'content' },
    defineField({
      name: 'rulesContent',
      title: 'Rules, tax or insurance content?',
      type: 'boolean',
      group: 'content',
      description: 'Turn on to show the "general information, not legal, tax or insurance advice" note and the "last checked" date on this section.',
      initialValue: false,
    }),
    defineField({
      name: 'items',
      title: 'Items, in order',
      type: 'array',
      group: 'content',
      description: 'Drag to reorder. This is the order on the section page. Items marked "Featured" are the ones shown on the hub page.',
      of: [{ type: 'reference', to: [{ type: 'resourceItem' }], options: sameMarketReference }],
      validation: (rule) => rule.unique(),
    }),
    {
      ...hubLink('nextStep', 'Next step', 'The one next step shown at the end of this section. Leave blank to point to the next section.'),
      group: 'content',
    },
    {
      ...hubLink('softLink', 'Soft link', 'A quieter second link, to a "Getting help" page or the landlords page. Leave blank to use the landlords page.'),
      group: 'content',
    },
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current', items: 'items' },
    prepare: ({ title, slug, items }) => ({
      title,
      subtitle: `/resources/${slug ?? ''} · ${Array.isArray(items) ? items.length : 0} items`,
    }),
  },
})

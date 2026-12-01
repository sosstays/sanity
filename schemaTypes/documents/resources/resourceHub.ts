import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { seoFields } from '../../shared/seoFields'
import { hubLink } from './resourceSection'

// The hub is a per-market singleton with no `market` field of its own: its
// market is the suffix of its ID (`resourceHub-ie`). Reference pickers are
// limited to that market's sections and items.
const sameMarketReference = {
  filter: ({ document }: { document?: { _id?: string } }) => {
    const market = document?._id?.replace(/^drafts\./, '').split('-').pop()
    return market ? { filter: 'market == $market', params: { market } } : { filter: '' }
  },
}

// Everything that changes when a visitor picks a stage on /resources, plus
// the text of that stage's own guide page. Nothing here hides content: it
// only sets the order and what is shown first.
const stageConfig = (name: 'researching' | 'hosting', title: string, guidePath: string, group: string) =>
  defineField({
    name,
    title,
    type: 'object',
    group,
    fields: [
      defineField({
        name: 'buttonLabel',
        title: 'Choice text',
        type: 'string',
        description: 'The text of this choice under the stage question.',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'sectionOrder',
        title: 'Section order for this stage',
        type: 'array',
        description: 'Drag to reorder. Sections left out are still shown, after these, in the default order.',
        of: [{ type: 'reference', to: [{ type: 'resourceSection' }], options: sameMarketReference }],
        validation: (rule) => rule.unique(),
      }),
      defineField({
        name: 'leadHeading',
        title: 'Lead-in heading',
        type: 'string',
        description: 'For example "Start here" or "Fix the thing that’s costing you time".',
        validation: (rule) => rule.required(),
      }),
      defineField({ name: 'leadText', title: 'Lead-in text', type: 'text', rows: 3 }),
      defineField({
        name: 'featuredItems',
        title: 'Featured items for this stage, in order',
        type: 'array',
        description: 'Shown first for this stage. For the researching path, put them in reading order.',
        of: [{ type: 'reference', to: [{ type: 'resourceItem' }], options: sameMarketReference }],
        validation: (rule) => rule.unique().max(8),
      }),
      hubLink('cta', 'Call to action', 'One low-pressure next step for this stage.'),
      defineField({
        name: 'searchPrompts',
        title: 'Search bar example questions',
        type: 'array',
        description: 'Short questions the search bar at the top of the hub types out for this stage, one after another. Use questions the hub actually answers.',
        of: [{ type: 'string' }],
        validation: (rule) => rule.max(6).unique(),
      }),
      defineField({
        name: 'guideTitle',
        title: `Guide page title (H1 of ${guidePath})`,
        type: 'string',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'guideIntro',
        title: 'Guide page intro',
        type: 'text',
        rows: 4,
        description: 'Written for this page only, so it is not a copy of the hub intro.',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'guideSeoTitle',
        title: 'Guide page SEO title',
        type: 'string',
        validation: (rule) => rule.max(60).warning('Titles over 60 characters may be truncated in search results'),
      }),
      defineField({
        name: 'guideSeoDescription',
        title: 'Guide page SEO description',
        type: 'text',
        rows: 3,
        validation: (rule) => rule.max(160).warning('Descriptions over 160 characters may be truncated'),
      }),
    ],
  })

// Singleton (one per market, ID `resourceHub-<market>`) for the Host
// Resource Hub at /resources and its two guide pages.
export const resourceHub = defineType({
  name: 'resourceHub',
  title: 'Host Resource Hub',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'bookmark' }),
  groups: [
    { name: 'hub', title: 'Hub page', default: true },
    { name: 'researching', title: 'Stage: researching' },
    { name: 'hosting', title: 'Stage: already hosting' },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Page title (H1)',
      type: 'string',
      group: 'hub',
      initialValue: 'Host Resource Hub',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 4,
      group: 'hub',
      description: 'Two or three plain sentences: what this is and who it is for.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'stageQuestion',
      title: 'Stage question',
      type: 'string',
      group: 'hub',
      initialValue: 'Where are you right now?',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'showAllLabel',
      title: '"Show everything" link text',
      type: 'string',
      group: 'hub',
      initialValue: 'Show me everything',
    }),
    defineField({
      name: 'sections',
      title: 'Sections, in default order',
      type: 'array',
      group: 'hub',
      description: 'Every section on the hub, in the order shown when no stage is chosen. This is also the order search engines see. Drag to reorder.',
      of: [{ type: 'reference', to: [{ type: 'resourceSection' }], options: sameMarketReference }],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'keyDates',
      title: 'Current compliance dates',
      type: 'array',
      group: 'hub',
      description: 'Shown to hosts with the "last checked" date below. Take every date from the official source and link it.',
      of: [
        {
          type: 'object',
          name: 'keyDate',
          fields: [
            defineField({ name: 'date', title: 'Date', type: 'date', validation: (rule) => rule.required() }),
            defineField({ name: 'label', title: 'What happens', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'sourceName', title: 'Source', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'sourceUrl', title: 'Source URL', type: 'url', validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'label', subtitle: 'date' } },
        },
      ],
    }),
    defineField({
      name: 'keyDatesLastChecked',
      title: 'Compliance dates last checked',
      type: 'date',
      group: 'hub',
    }),
    defineField({
      name: 'formHeading',
      title: 'Lead form heading',
      type: 'string',
      group: 'hub',
      initialValue: 'Is your home a fit for Sos Stays?',
    }),
    defineField({
      name: 'formIntro',
      title: 'Lead form intro',
      type: 'text',
      rows: 3,
      group: 'hub',
      description: 'Say plainly where Sos Stays manages homes. Do not imply everywhere.',
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      group: 'hub',
      description: 'Real questions only. These are also published as FAQ structured data.',
      of: [
        {
          type: 'object',
          name: 'faq',
          fields: [
            defineField({ name: 'question', title: 'Question', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'answer', title: 'Answer', type: 'text', rows: 3, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: 'question' } },
        },
      ],
    }),
    stageConfig('researching', 'Researching short-term letting', '/resources/getting-started', 'researching'),
    stageConfig('hosting', 'Already hosting', '/resources/for-hosts', 'hosting'),
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  preview: { prepare: () => ({ title: 'Host Resource Hub' }) },
})

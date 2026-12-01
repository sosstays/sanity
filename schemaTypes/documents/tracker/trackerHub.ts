import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { seoFields } from '../../shared/seoFields'

// Singleton (one per market, ID `trackerHub-<market>`) for the Short-Term
// Letting Law Tracker: the "Where the law stands today" panel, page text
// and the settings the planning-applications counts are built on.
export const trackerHub = defineType({
  name: 'trackerHub',
  title: 'Law Tracker Hub',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'clipboard' }),
  groups: [
    { name: 'hub', title: 'Hub page', default: true },
    { name: 'counts', title: 'Planning counts' },
    { name: 'methodology', title: 'Methodology' },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Page title (H1)', type: 'string', group: 'hub', initialValue: 'Short-Term Letting Law Tracker', validation: (rule) => rule.required() }),
    defineField({ name: 'intro', title: 'Intro', type: 'text', rows: 3, group: 'hub', validation: (rule) => rule.required() }),
    defineField({
      name: 'statusItems',
      title: 'Where the law stands today',
      type: 'array',
      group: 'hub',
      description: 'Each line needs its source and the day you checked it. Update these by hand when the law moves.',
      of: [
        {
          type: 'object',
          name: 'statusItem',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', description: 'e.g. "Register"', validation: (rule) => rule.required() }),
            defineField({ name: 'value', title: 'Status', type: 'string', description: 'e.g. "Open since 2 December 2026"', validation: (rule) => rule.required() }),
            defineField({ name: 'detail', title: 'Detail', type: 'text', rows: 2 }),
            defineField({ name: 'sourceName', title: 'Source', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'sourceUrl', title: 'Source link', type: 'url', validation: (rule) => rule.required() }),
            defineField({ name: 'asOf', title: 'Checked on', type: 'date', validation: (rule) => rule.required() }),
            defineField({ name: 'confirmed', title: 'Confirmed by an official source', type: 'boolean', initialValue: true }),
          ],
          preview: { select: { title: 'label', subtitle: 'value' } },
        },
      ],
    }),
    defineField({
      name: 'relatedLinks',
      title: 'Guides to link to',
      type: 'array',
      group: 'hub',
      description: 'Rules hub, register guide, planning guide.',
      of: [
        {
          type: 'object',
          name: 'relatedLink',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'href', title: 'Path', type: 'string', description: 'A site path, e.g. /blog/my-guide', validation: (rule) => rule.required() }),
            defineField({ name: 'description', title: 'One line', type: 'string' }),
          ],
          preview: { select: { title: 'label', subtitle: 'href' } },
        },
      ],
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      group: 'hub',
      description: 'Real questions only. Facts, not advice.',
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
    defineField({
      name: 'countStartDate',
      title: '"Since the new rules" start date',
      type: 'date',
      group: 'counts',
      description: 'Applications received on or after this date are counted. Changing it changes every headline figure.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'countStartLabel',
      title: 'What that date is',
      type: 'string',
      group: 'counts',
      description: 'Shown beside every count, e.g. "the day the retention regulations (S.I. No. 500 of 2026) were made".',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'countStartSourceUrl', title: 'Source for that date', type: 'url', group: 'counts', validation: (rule) => rule.required() }),
    defineField({
      name: 'minDecidedForRates',
      title: 'Minimum decided applications before a rate is shown',
      type: 'number',
      group: 'counts',
      initialValue: 30,
      validation: (rule) => rule.required().integer().min(10),
    }),
    defineField({
      name: 'minForCountyPage',
      title: 'Minimum applications before a county gets its own page',
      type: 'number',
      group: 'counts',
      initialValue: 5,
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({ name: 'methodology', title: 'Methodology', type: 'array', group: 'methodology', of: [{ type: 'block' }] }),
    defineField({ name: 'knownGaps', title: 'Known gaps', type: 'array', group: 'methodology', of: [{ type: 'block' }] }),
    defineField({ name: 'correctionPolicy', title: 'Correction policy', type: 'array', group: 'methodology', of: [{ type: 'block' }] }),
    defineField({ name: 'correctionsEmail', title: 'Corrections contact email', type: 'string', group: 'methodology', validation: (rule) => rule.email() }),
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  preview: { prepare: () => ({ title: 'Law Tracker Hub' }) },
})

import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { seoFields } from '../../shared/seoFields'

// Singleton (one per market, ID `statsHub-<market>`) for the statistics
// hub at /statistics and its methodology page.
export const statsHub = defineType({
  name: 'statsHub',
  title: 'Statistics Hub',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'chart-upward' }),
  groups: [
    { name: 'hub', title: 'Hub page', default: true },
    { name: 'methodology', title: 'Methodology' },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Page title (H1)',
      type: 'string',
      group: 'hub',
      initialValue: 'Irish short-term rental statistics',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'intro',
      title: 'Intro',
      type: 'text',
      rows: 4,
      group: 'hub',
      description: 'Two or three plain sentences: what this is, who it is for, and that every figure links to its source.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featuredStats',
      title: 'Headline stats',
      type: 'array',
      group: 'hub',
      description: 'Four to six figures shown as animated tiles at the top of the hub. Only published stats appear.',
      of: [{ type: 'reference', to: [{ type: 'statDataPoint' }] }],
      validation: (rule) => rule.max(6).unique(),
    }),
    defineField({
      name: 'howToCite',
      title: 'How to cite',
      type: 'text',
      rows: 4,
      group: 'hub',
      description: 'Shown on the hub and the methodology page. Ask people to credit the original source first and Sos Stays as the compiler.',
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
    defineField({
      name: 'methodology',
      title: 'Methodology',
      type: 'array',
      group: 'methodology',
      description: 'How figures are collected, verified and updated.',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'correctionPolicy',
      title: 'Correction policy',
      type: 'array',
      group: 'methodology',
      description: 'What happens when a figure is wrong or a source revises it, and how to report an error.',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'correctionsEmail',
      title: 'Corrections contact email',
      type: 'string',
      group: 'methodology',
      validation: (rule) => rule.email(),
    }),
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  preview: { prepare: () => ({ title: 'Statistics Hub' }) },
})

import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

// A "something changed at a source, please look" task, created by the
// daily scan (website repo, scripts/stats/scan.mjs). The scan never
// publishes anything: a person opens the link, reads the source and then
// creates or updates a statistic by hand.
export const statReviewTask = defineType({
  name: 'statReviewTask',
  title: 'Statistics Review Task',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'checkmark-circle' }),
  fields: [
    marketField,
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Open', value: 'open' },
          { title: 'Done: stat added or updated', value: 'done' },
          { title: 'Dismissed: nothing to add', value: 'dismissed' },
        ],
        layout: 'radio',
      },
      initialValue: 'open',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'source', title: 'Source', type: 'reference', to: [{ type: 'statSource' }] }),
    defineField({ name: 'url', title: 'Changed page or file', type: 'url', readOnly: true }),
    defineField({
      name: 'changeType',
      title: 'What changed',
      type: 'string',
      readOnly: true,
      options: {
        list: [
          { title: 'New page or file', value: 'new' },
          { title: 'Content changed', value: 'changed' },
          { title: 'Page removed or moved', value: 'gone' },
        ],
      },
    }),
    defineField({ name: 'detectedAt', title: 'Detected', type: 'datetime', readOnly: true }),
    defineField({
      name: 'changedText',
      title: 'New or changed text',
      type: 'text',
      rows: 12,
      readOnly: true,
      description: 'Lines containing figures that are in the new version and were not in the previous one, copied as they appear.',
    }),
    defineField({
      name: 'proposedStats',
      title: 'Draft stats proposed from this change',
      type: 'array',
      readOnly: true,
      description: 'Only filled when the optional AI step is switched on. Each is a draft that still needs checking against the source.',
      of: [{ type: 'reference', to: [{ type: 'statDataPoint' }], weak: true }],
    }),
    defineField({ name: 'notes', title: 'Reviewer notes', type: 'text', rows: 3 }),
  ],
  orderings: [{ title: 'Newest first', name: 'detectedDesc', by: [{ field: 'detectedAt', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', status: 'status', detectedAt: 'detectedAt' },
    prepare: ({ title, status, detectedAt }) => ({
      title,
      subtitle: `${status ?? 'open'} · ${detectedAt ? new Date(detectedAt).toLocaleDateString('en-IE') : ''}`,
    }),
  },
})

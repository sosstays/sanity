import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

// An organisation or publication a statistic comes from (CSO, Fáilte
// Ireland, ISCF, ...). Each data point references one of these, and the
// daily scan (website repo, scripts/stats/scan.mjs) reads `scanEnabled`
// and `watchUrls` to decide which pages to check for changes.
export const statSource = defineType({
  name: 'statSource',
  title: 'Statistics Source',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'bookmark' }),
  groups: [
    { name: 'details', title: 'Details', default: true },
    { name: 'scan', title: 'Daily scan' },
  ],
  fields: [
    { ...marketField, group: 'details' },
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'details',
      description: 'Short name shown on stat pages and in graphics, e.g. "Fáilte Ireland".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publisher',
      title: 'Publisher',
      type: 'string',
      group: 'details',
      description: 'The full legal or formal name of the publishing body, if different from the short name.',
    }),
    defineField({
      name: 'url',
      title: 'Website',
      type: 'url',
      group: 'details',
      validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'licence',
      title: 'Licence / re-use terms',
      type: 'string',
      group: 'details',
      description: 'e.g. "CC BY 4.0", "PSI re-use licence", "Copyright – quoted with attribution".',
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      group: 'details',
      description: 'Internal notes: what this source is good for, known caveats, terms-of-use findings.',
    }),
    defineField({
      name: 'lastChecked',
      title: 'Last checked',
      type: 'datetime',
      group: 'details',
      description: 'When a person or the daily scan last checked this source. Shown on the methodology page.',
    }),
    defineField({
      name: 'checkFrequency',
      title: 'Check frequency',
      type: 'string',
      group: 'details',
      options: {
        list: [
          { title: 'Daily', value: 'daily' },
          { title: 'Weekly', value: 'weekly' },
          { title: 'Monthly', value: 'monthly' },
          { title: 'Quarterly', value: 'quarterly' },
          { title: 'Yearly', value: 'yearly' },
          { title: 'Manual only', value: 'manual' },
        ],
      },
      initialValue: 'monthly',
    }),
    defineField({
      name: 'scanEnabled',
      title: 'Include in the daily scan',
      type: 'boolean',
      group: 'scan',
      description:
        'Only turn on once you have approved this source and confirmed its terms of use allow automated access. Off by default.',
      initialValue: false,
    }),
    defineField({
      name: 'watchUrls',
      title: 'Pages and files to watch',
      type: 'array',
      group: 'scan',
      description:
        'Specific pages, PDFs, feeds or API endpoints the scan checks for changes. One request per URL per run, and only where the site\'s robots.txt allows it.',
      of: [
        {
          type: 'object',
          name: 'watchUrl',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'url' } },
        },
      ],
    }),
  ],
  preview: {
    select: { title: 'name', publisher: 'publisher', scanEnabled: 'scanEnabled' },
    prepare: ({ title, publisher, scanEnabled }) => ({
      title,
      subtitle: [publisher, scanEnabled ? 'scanned daily' : 'not scanned'].filter(Boolean).join(' · '),
    }),
  },
})

import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField, sameMarketReference } from '../../fields/market'
import { seoFields } from '../../shared/seoFields'
import { RESERVED_STAT_SLUGS } from './statCategory'

export const STAT_STATUSES = [
  { title: 'Draft', value: 'draft' },
  { title: 'Needs review', value: 'needs-review' },
  { title: 'Published', value: 'published' },
  { title: 'Superseded', value: 'superseded' },
]

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

type StatDoc = {
  status?: string
  publishedAt?: string
  isOwnCalculation?: boolean
  numericValue?: number
  chartType?: string
  chartSeries?: unknown[]
}

// One published figure with its source, at /statistics/<slug>.
//
// House rules, enforced below where a rule can be checked by machine:
//  - every figure is exactly as the source states it: never invented,
//    estimated or rounded by us
//  - a figure we worked out ourselves is flagged "Sos Stays calculation"
//    and must show its method
//  - a published figure is never edited to a new value. Duplicate it, publish
//    the new one, then mark the old one "Superseded" and point it at its
//    replacement, so the old page still explains what changed
//  - the slug is locked once the stat has a published date
//
// The website only shows a data point when the document is published in
// Sanity AND its status is "Published" (or "Superseded", which keeps its
// page but drops out of the hub, table, CSV and JSON).
export const statDataPoint = defineType({
  name: 'statDataPoint',
  title: 'Statistic (data point)',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'bar-chart' }),
  groups: [
    { name: 'figure', title: 'Figure', default: true },
    { name: 'source', title: 'Source' },
    { name: 'chart', title: 'Infographic' },
    { name: 'workflow', title: 'Status & history' },
    { name: 'seo', title: 'SEO / AEO' },
  ],
  fields: [
    { ...marketField, group: 'figure' },
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'figure',
      description:
        'A plain statement of what is measured, without the number, e.g. "Share of Irish short-let guest nights in June to August".',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'figure',
      description:
        'The permanent address: /statistics/<slug>. Locked once the stat has a published date, because other sites and AI answers link to it.',
      options: { source: 'title', maxLength: 96 },
      readOnly: ({ document }) => Boolean((document as StatDoc | undefined)?.publishedAt),
      validation: (rule) =>
        rule.required().custom(async (slug, context) => {
          if (!slug?.current) return true
          if (RESERVED_STAT_SLUGS.includes(slug.current)) {
            return `"${slug.current}" is reserved by the website. Choose another slug.`
          }
          // Stats and categories share /statistics/<slug>, so a stat can't
          // take a category's slug.
          const client = context.getClient({ apiVersion: '2026-07-25' })
          const clash = await client.fetch<number>(
            'count(*[_type == "statCategory" && slug.current == $slug])',
            { slug: slug.current }
          )
          return clash > 0 ? 'A statistics category already uses this slug.' : true
        }),
    }),
    defineField({
      name: 'value',
      title: 'Value (as displayed)',
      type: 'string',
      group: 'figure',
      description:
        'Exactly as the source states it, e.g. "44.9%", "1.49 million", "€16,648". Do not round or restate.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unit',
      title: 'Unit',
      type: 'string',
      group: 'figure',
      description: 'What the number counts.',
      options: {
        list: [
          { title: 'Per cent', value: 'percent' },
          { title: 'Euro', value: 'eur' },
          { title: 'Guest nights', value: 'guest-nights' },
          { title: 'Nights', value: 'nights' },
          { title: 'Days', value: 'days' },
          { title: 'Properties / listings', value: 'properties' },
          { title: 'People', value: 'people' },
          { title: 'Count (other)', value: 'count' },
          { title: 'Date', value: 'date' },
          { title: 'Other', value: 'other' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unitLabel',
      title: 'Unit label',
      type: 'string',
      group: 'figure',
      description: 'Optional short label printed under the number, e.g. "guest nights", "of overseas bednights".',
    }),
    defineField({
      name: 'numericValue',
      title: 'Numeric value',
      type: 'number',
      group: 'figure',
      description:
        'The same figure as a plain number (44.9, 1490000, 16648) for charts, sorting and the CSV/JSON feeds. Leave empty for dates and ranges.',
    }),
    defineField({
      name: 'statement',
      title: 'Answer sentence',
      type: 'text',
      rows: 2,
      group: 'figure',
      description:
        'One sentence that states the figure and names its source, written so it can be quoted on its own, e.g. "June to August accounted for 44.9% of Ireland\'s platform-booked short-let guest nights in 2025, according to the Irish Self-Catering Federation\'s analysis of Eurostat data." It opens the stat page. It must contain the value exactly as displayed.',
      validation: (rule) =>
        rule.required().max(320).custom((text, context) => {
          const value = (context.document as { value?: string } | undefined)?.value
          return text && value && !text.includes(value) ? `The sentence must include the value exactly as displayed ("${value}").` : true
        }),
    }),
    defineField({
      name: 'explanation',
      title: 'Plain-English explanation',
      type: 'text',
      rows: 2,
      group: 'figure',
      description:
        'One sentence saying what the figure means, in plain words. No income promises and nothing the source does not say.',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'periodLabel',
      title: 'Period it refers to',
      type: 'string',
      group: 'figure',
      description: 'e.g. "June to August 2025", "2025", "From 1 December 2026".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'periodStart',
      title: 'Period start',
      type: 'date',
      group: 'figure',
      description: 'First day the figure covers. Used for the year filter and structured data.',
    }),
    defineField({
      name: 'periodEnd',
      title: 'Period end',
      type: 'date',
      group: 'figure',
      description: 'Last day the figure covers. Leave empty for a single date or an open-ended rule.',
      validation: (rule) => rule.min(rule.valueOfField('periodStart')),
    }),
    defineField({
      name: 'geographyType',
      title: 'Geography',
      type: 'string',
      group: 'figure',
      options: {
        list: [
          { title: 'National', value: 'national' },
          { title: 'Region', value: 'region' },
          { title: 'County', value: 'county' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'national',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'geographyName',
      title: 'Place name',
      type: 'string',
      group: 'figure',
      description: 'e.g. "Ireland", "Dublin", "West and South-West".',
      initialValue: 'Ireland',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      group: 'figure',
      to: [{ type: 'statCategory' }],
      options: sameMarketReference,
      validation: (rule) => rule.required(),
    }),

    // ---- Source ----
    defineField({
      name: 'source',
      title: 'Source',
      type: 'reference',
      group: 'source',
      to: [{ type: 'statSource' }],
      options: sameMarketReference,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceTitle',
      title: 'Source document title',
      type: 'string',
      group: 'source',
      description: 'The title of the report, page or dataset the figure is in.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceDate',
      title: 'Source publication date',
      type: 'date',
      group: 'source',
      description:
        'When the source published the figure. If the page carries no date at all, enter the day you read it and choose "Undated page" below.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceDatePrecision',
      title: 'Publication date precision',
      type: 'string',
      group: 'source',
      description: 'Use "Month" or "Year" when the source gives no exact day (set the date to the 1st).',
      options: {
        list: [
          { title: 'Exact day', value: 'day' },
          { title: 'Month', value: 'month' },
          { title: 'Year', value: 'year' },
          { title: 'Undated page (the date above is when we read it)', value: 'accessed' },
        ],
        layout: 'radio',
      },
      initialValue: 'day',
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Source URL (deep link)',
      type: 'url',
      group: 'source',
      description: 'The exact page or PDF where the figure appears, not the publisher\'s homepage.',
      validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'sourceLocation',
      title: 'Where in the source',
      type: 'string',
      group: 'source',
      description: 'e.g. "p. 14", "Table 3.2", "Key findings".',
    }),
    defineField({
      name: 'sourceQuote',
      title: 'Source quote',
      type: 'string',
      group: 'source',
      description: 'A short exact quote containing the figure. Under 15 words, word for word.',
      validation: (rule) =>
        rule.custom((quote) =>
          quote && wordCount(quote) >= 15 ? `Keep the quote under 15 words (currently ${wordCount(quote)}).` : true
        ),
    }),
    defineField({
      name: 'isOwnCalculation',
      title: 'This is a Sos Stays calculation',
      type: 'boolean',
      group: 'source',
      description:
        'Turn on when we worked the figure out ourselves from source figures. It is then labelled "Sos Stays calculation" everywhere and the method below is required.',
      initialValue: false,
    }),
    defineField({
      name: 'methodNote',
      title: 'Method note',
      type: 'text',
      rows: 4,
      group: 'source',
      description:
        'How the source produced the figure (sample, definitions, caveats) and, for a Sos Stays calculation, the exact sum with the source figures used.',
      validation: (rule) =>
        rule.custom((note, context) =>
          (context.document as StatDoc | undefined)?.isOwnCalculation && !note
            ? 'A Sos Stays calculation must show its method.'
            : true
        ),
    }),
    defineField({
      name: 'lastVerified',
      title: 'Last verified against the source',
      type: 'date',
      group: 'source',
      description: 'The last day a person opened the source and confirmed the figure still reads the same.',
      validation: (rule) =>
        rule.custom((date, context) =>
          (context.document as StatDoc | undefined)?.status === 'published' && !date
            ? 'Confirm the figure against the source and set this date before publishing.'
            : true
        ),
    }),

    // ---- Infographic ----
    defineField({
      name: 'chartType',
      title: 'Infographic type',
      type: 'string',
      group: 'chart',
      description:
        'Donut suits a single percentage. Bar, comparison and trend line need the series below. Big number works for anything.',
      options: {
        list: [
          { title: 'Big number', value: 'big-number' },
          { title: 'Donut (a percentage)', value: 'donut' },
          { title: 'Bar chart', value: 'bar' },
          { title: 'Comparison (two values)', value: 'comparison' },
          { title: 'Trend line', value: 'trend' },
        ],
      },
      initialValue: 'big-number',
      validation: (rule) =>
        rule.required().custom((type, context) => {
          const doc = context.document as StatDoc | undefined
          const points = doc?.chartSeries?.length ?? 0
          if (type === 'donut' && typeof doc?.numericValue !== 'number') return 'A donut needs a numeric value (a percentage).'
          if (type === 'comparison' && points !== 2) return 'A comparison needs exactly two series values.'
          if ((type === 'bar' || type === 'trend') && points < 2) return 'This chart needs at least two series values.'
          return true
        }),
    }),
    defineField({
      name: 'chartSeries',
      title: 'Chart series',
      type: 'array',
      group: 'chart',
      description:
        'The values the chart draws. Every one must come from the same source document as the headline figure. Do not fill gaps with estimates.',
      of: [
        {
          type: 'object',
          name: 'chartPoint',
          fields: [
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'value', title: 'Numeric value', type: 'number', validation: (rule) => rule.required() }),
            defineField({
              name: 'display',
              title: 'Displayed as',
              type: 'string',
              description: 'Exactly as the source states it, e.g. "218,000".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'highlight',
              title: 'Highlight',
              type: 'boolean',
              description: 'Draw this value in the accent colour (usually the headline figure).',
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'display' } },
        },
      ],
    }),

    // ---- Status & history ----
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'workflow',
      description:
        'Only "Published" shows on the hub. "Superseded" keeps the page with a notice pointing to the newer figure. The daily scan only ever creates "Draft" or "Needs review".',
      options: { list: STAT_STATUSES, layout: 'radio' },
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'First published',
      type: 'datetime',
      group: 'workflow',
      description: 'Set when the stat first goes live. Locks the slug.',
      validation: (rule) =>
        rule.custom((date, context) => {
          const status = (context.document as StatDoc | undefined)?.status
          return (status === 'published' || status === 'superseded') && !date
            ? 'Set the first-published date before publishing.'
            : true
        }),
    }),
    defineField({
      name: 'supersededBy',
      title: 'Superseded by',
      type: 'reference',
      group: 'workflow',
      to: [{ type: 'statDataPoint' }],
      options: sameMarketReference,
      description: 'The newer figure that replaces this one.',
      hidden: ({ document }) => (document as StatDoc | undefined)?.status !== 'superseded',
      validation: (rule) =>
        rule.custom((ref, context) =>
          (context.document as StatDoc | undefined)?.status === 'superseded' && !ref
            ? 'Point to the figure that replaces this one.'
            : true
        ),
    }),
    defineField({
      name: 'changeNote',
      title: 'Correction / change note',
      type: 'text',
      rows: 2,
      group: 'workflow',
      description: 'Shown publicly on the stat page when set, e.g. "Source revised its 2025 figure on 3 March 2027."',
    }),
    defineField({
      name: 'reviewNotes',
      title: 'Internal review notes',
      type: 'text',
      rows: 3,
      group: 'workflow',
      description: 'Never shown on the site. The daily scan writes what it found here.',
    }),
    ...seoFields.map((field) => ({ ...field, group: 'seo' })),
  ],
  orderings: [
    { title: 'Recently published', name: 'publishedDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
    { title: 'Title', name: 'titleAsc', by: [{ field: 'title', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'title', value: 'value', status: 'status', source: 'source.name' },
    prepare: ({ title, value, status, source }) => ({
      title: `${value ?? '?'} · ${title ?? 'Untitled'}`,
      subtitle: [STAT_STATUSES.find((s) => s.value === status)?.title ?? 'Draft', source].filter(Boolean).join(' · '),
    }),
  },
})

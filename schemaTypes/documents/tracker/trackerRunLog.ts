import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

// One document per weekly tracker run, with the plain-text digest.
// Written by the website repo's scripts/tracker/weekly.mjs.
export const trackerRunLog = defineType({
  name: 'trackerRunLog',
  title: 'Tracker: Run Log',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'activity' }),
  readOnly: true,
  fields: [
    marketField,
    defineField({ name: 'ranAt', title: 'Ran at', type: 'datetime' }),
    defineField({ name: 'mode', title: 'Mode', type: 'string' }),
    defineField({ name: 'fetched', title: 'Records fetched', type: 'number' }),
    defineField({ name: 'matched', title: 'Matches', type: 'number' }),
    defineField({ name: 'newMatches', title: 'New matches', type: 'number' }),
    defineField({ name: 'changed', title: 'Existing records changed', type: 'number' }),
    defineField({ name: 'legalChanges', title: 'Legal pages changed', type: 'number' }),
    defineField({ name: 'errors', title: 'Errors', type: 'number' }),
    defineField({ name: 'dataAsOf', title: 'Dataset last edited', type: 'datetime' }),
    defineField({ name: 'digest', title: 'Digest', type: 'text', rows: 16 }),
    defineField({ name: 'coverageJson', title: 'Coverage by authority (JSON)', type: 'text', rows: 4 }),
  ],
  orderings: [{ title: 'Newest first', name: 'ranDesc', by: [{ field: 'ranAt', direction: 'desc' }] }],
  preview: {
    select: { ranAt: 'ranAt', newMatches: 'newMatches', changed: 'changed', errors: 'errors' },
    prepare: ({ ranAt, newMatches, changed, errors }) => ({
      title: ranAt ? new Date(ranAt).toLocaleString('en-IE') : 'Run',
      subtitle: `${newMatches ?? 0} new · ${changed ?? 0} changed · ${errors ?? 0} errors`,
    }),
  },
})

// What the weekly job remembers between runs: the dataset's coverage by
// authority (shown on the site as "data current to") and fingerprints of
// the legal pages it watches. One per market, ID `trackerState-<market>`.
export const trackerState = defineType({
  name: 'trackerState',
  title: 'Tracker: State',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'database' }),
  readOnly: true,
  fields: [
    marketField,
    defineField({ name: 'updatedAt', title: 'Updated', type: 'datetime' }),
    defineField({ name: 'dataAsOf', title: 'Dataset last edited', type: 'datetime' }),
    defineField({
      name: 'coverage',
      title: 'Coverage by planning authority',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'coverageRow',
          fields: [
            defineField({ name: 'authority', title: 'Authority', type: 'string' }),
            defineField({ name: 'county', title: 'County', type: 'string' }),
            defineField({ name: 'latestReceived', title: 'Latest application received', type: 'date' }),
            defineField({ name: 'stale', title: 'Not current', type: 'boolean' }),
          ],
          preview: { select: { title: 'authority', subtitle: 'latestReceived' } },
        },
      ],
    }),
    defineField({ name: 'watchJson', title: 'Legal page fingerprints (JSON)', type: 'text', rows: 6 }),
  ],
  preview: { select: { updatedAt: 'updatedAt' }, prepare: ({ updatedAt }) => ({ title: 'Tracker state', subtitle: updatedAt }) },
})

import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

// One document per run of the daily scan: what was checked, what changed,
// and the plain-text digest. Written by the website repo's
// scripts/stats/scan.mjs. Read-only in the Studio.
export const statScanLog = defineType({
  name: 'statScanLog',
  title: 'Statistics Scan Log',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'activity' }),
  readOnly: true,
  fields: [
    marketField,
    defineField({ name: 'ranAt', title: 'Ran at', type: 'datetime' }),
    defineField({ name: 'checked', title: 'URLs checked', type: 'number' }),
    defineField({ name: 'changed', title: 'Changes found', type: 'number' }),
    defineField({ name: 'skipped', title: 'URLs skipped', type: 'number' }),
    defineField({ name: 'errors', title: 'Errors', type: 'number' }),
    defineField({ name: 'aiEnabled', title: 'AI step on for this run', type: 'boolean' }),
    defineField({ name: 'digest', title: 'Digest', type: 'text', rows: 14 }),
    defineField({
      name: 'entries',
      title: 'Entries',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'scanEntry',
          fields: [
            defineField({ name: 'url', title: 'URL', type: 'url' }),
            defineField({ name: 'sourceName', title: 'Source', type: 'string' }),
            defineField({ name: 'result', title: 'Result', type: 'string' }),
            defineField({ name: 'detail', title: 'Detail', type: 'string' }),
          ],
          preview: { select: { title: 'url', subtitle: 'result' } },
        },
      ],
    }),
    defineField({
      name: 'tasks',
      title: 'Review tasks created',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'statReviewTask' }], weak: true }],
    }),
  ],
  orderings: [{ title: 'Newest first', name: 'ranDesc', by: [{ field: 'ranAt', direction: 'desc' }] }],
  preview: {
    select: { ranAt: 'ranAt', changed: 'changed', checked: 'checked', errors: 'errors' },
    prepare: ({ ranAt, changed, checked, errors }) => ({
      title: ranAt ? new Date(ranAt).toLocaleString('en-IE') : 'Scan',
      subtitle: `${changed ?? 0} changed · ${checked ?? 0} checked · ${errors ?? 0} errors`,
    }),
  },
})

// Where the scan remembers what each watched URL looked like last time
// (hash, ETag, Last-Modified and the figure-bearing lines), one document
// per market with the fixed ID `statScanState-<market>`. Machine-written.
export const statScanState = defineType({
  name: 'statScanState',
  title: 'Statistics Scan State',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'database' }),
  readOnly: true,
  fields: [
    marketField,
    defineField({ name: 'updatedAt', title: 'Updated', type: 'datetime' }),
    defineField({
      name: 'json',
      title: 'State (JSON)',
      type: 'text',
      rows: 10,
      description: 'Per-URL fingerprints. Delete this document to make the next scan treat every page as new.',
    }),
  ],
  preview: { select: { updatedAt: 'updatedAt' }, prepare: ({ updatedAt }) => ({ title: 'Scan state', subtitle: updatedAt }) },
})

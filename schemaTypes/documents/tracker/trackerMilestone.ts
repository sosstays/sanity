import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

// One entry on the Short-Term Letting Law Tracker's timeline. Entries are
// written by hand, or created as DRAFTS by the weekly job when it sees a
// watched official page change. Nothing here is ever published by a script.
export const trackerMilestone = defineType({
  name: 'trackerMilestone',
  title: 'Tracker: Legal Milestone',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'calendar' }),
  fields: [
    marketField,
    defineField({ name: 'title', title: 'What happened', type: 'string', description: 'Plain and short, e.g. "Register opens for applications".', validation: (rule) => rule.required().max(140) }),
    defineField({ name: 'date', title: 'Date', type: 'date', validation: (rule) => rule.required() }),
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      options: {
        list: [
          { title: 'Legislation (Act, Bill stage)', value: 'legislation' },
          { title: 'Regulations (statutory instrument)', value: 'regulation' },
          { title: 'Planning policy or guidance', value: 'planning' },
          { title: 'Register', value: 'register' },
          { title: 'Deadline', value: 'deadline' },
          { title: 'Other', value: 'other' },
        ],
      },
      initialValue: 'other',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'summary', title: 'What changed', type: 'text', rows: 3, description: 'One or two factual sentences. No advice.', validation: (rule) => rule.required() }),
    defineField({ name: 'sourceName', title: 'Source', type: 'string', description: 'e.g. "Irish Statute Book", "Department of Enterprise, Tourism and Employment".', validation: (rule) => rule.required() }),
    defineField({ name: 'sourceUrl', title: 'Source link', type: 'url', validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }) }),
    defineField({ name: 'sourceDate', title: 'Source read on', type: 'date', description: 'The day the source was last checked.' }),
    defineField({
      name: 'confirmed',
      title: 'Confirmed by an official source',
      type: 'boolean',
      description: 'Leave off when it is reported but not yet confirmed, or when official sources disagree. The site then labels it "Reported, not confirmed".',
      initialValue: false,
    }),
    defineField({ name: 'unconfirmedNote', title: 'Why it is not confirmed', type: 'string', hidden: ({ document }) => Boolean(document?.confirmed) }),
    defineField({ name: 'reviewNotes', title: 'Review notes (internal)', type: 'text', rows: 4, description: 'The weekly job puts the changed text it saw here.' }),
  ],
  orderings: [{ title: 'Date, newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', date: 'date', confirmed: 'confirmed' },
    prepare: ({ title, date, confirmed }) => ({ title, subtitle: `${date ?? 'no date'}${confirmed ? '' : ' · not confirmed'}` }),
  },
})

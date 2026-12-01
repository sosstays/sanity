import { createElement } from 'react'
import { defineType, defineField } from 'sanity'
import { Icon } from '@sanity/icons'
import { marketField } from '../../fields/market'

export const TRACKER_REVIEW_STATUSES = [
  { title: 'Needs review', value: 'needs-review' },
  { title: 'Auto-published (provisional)', value: 'auto' },
  { title: 'Approved', value: 'approved' },
  { title: 'Excluded', value: 'excluded' },
]

const OUTCOMES = [
  { title: 'Pending', value: 'pending' },
  { title: 'Granted', value: 'granted' },
  { title: 'Refused', value: 'refused' },
  { title: 'Withdrawn', value: 'withdrawn' },
  { title: 'Invalid or incomplete', value: 'invalid' },
  { title: 'Other (split decision or unrecognised wording)', value: 'other' },
]

// One planning application picked up by the Short-Term Letting Law
// Tracker's weekly job (website repo, scripts/tracker/weekly.mjs) from the
// Department of Housing's National Planning Applications dataset.
//
// Who owns which fields:
//  - "From the planning register" is rewritten by the job every week. Edits
//    made there are lost on the next run.
//  - "Review" belongs to you. The job never touches it, so an exclusion or
//    a reclassification survives every later run.
//
// The website shows an application only when this document is published
// AND its review status is "Approved" or "Auto-published". "Excluded"
// keeps the record (so it is not picked up again) but hides it everywhere.
//
// No applicant names or addresses are stored. The job never requests those
// fields, and the area is a town or locality only.
export const trackerApplication = defineType({
  name: 'trackerApplication',
  title: 'Tracker: Planning Application',
  type: 'document',
  icon: () => createElement(Icon, { symbol: 'pin' }),
  groups: [
    { name: 'review', title: 'Review', default: true },
    { name: 'register', title: 'From the planning register' },
  ],
  fields: [
    { ...marketField, group: 'review' },
    defineField({
      name: 'reviewStatus',
      title: 'Review status',
      type: 'string',
      group: 'review',
      description:
        'Approve to count it, Exclude to drop it for good. "Auto-published" is set by the weekly job for unambiguous matches and shows as provisional on the site.',
      options: { list: TRACKER_REVIEW_STATUSES, layout: 'radio' },
      initialValue: 'needs-review',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'What the application is for',
      type: 'string',
      group: 'review',
      description: 'Set by the matching rules. Change it if the rules got it wrong: your choice is kept.',
      options: {
        list: [
          { title: 'Change of use to short-term letting', value: 'change-of-use' },
          { title: 'Retention of short-term letting use', value: 'retention' },
          { title: 'New-build short-term let units', value: 'new-build' },
          { title: 'Change away from short-term letting', value: 'reverse' },
          { title: 'Other / unclear', value: 'other' },
        ],
      },
    }),
    defineField({
      name: 'categoryLocked',
      title: 'Keep my category',
      type: 'boolean',
      group: 'review',
      description: 'Turn on after changing the category by hand, so the weekly job does not set it back.',
      initialValue: false,
    }),
    defineField({
      name: 'area',
      title: 'Area (town or locality only)',
      type: 'string',
      group: 'review',
      description:
        'Shown on the site instead of the address. Guessed by the job from the address the first time; correct it here. Never a street or house name.',
    }),
    defineField({
      name: 'publicDescription',
      title: 'Description shown on the site (override)',
      type: 'text',
      rows: 3,
      group: 'review',
      description:
        'Leave empty to show the register\'s own description. Fill in only to remove a personal name or other personal detail from it.',
    }),
    defineField({ name: 'reviewNotes', title: 'Review notes (internal)', type: 'text', rows: 2, group: 'review' }),

    defineField({ name: 'planningRef', title: 'Planning reference', type: 'string', group: 'register', readOnly: true, validation: (rule) => rule.required() }),
    defineField({ name: 'planningAuthority', title: 'Planning authority', type: 'string', group: 'register', readOnly: true, validation: (rule) => rule.required() }),
    defineField({ name: 'county', title: 'County', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'description', title: 'Development description', type: 'text', rows: 5, group: 'register', readOnly: true }),
    defineField({ name: 'applicationType', title: 'Application type', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'receivedDate', title: 'Received', type: 'date', group: 'register', readOnly: true }),
    defineField({ name: 'outcome', title: 'Outcome (normalised)', type: 'string', group: 'register', readOnly: true, options: { list: OUTCOMES } }),
    defineField({ name: 'decision', title: 'Decision (as recorded)', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'decisionDate', title: 'Decision date', type: 'date', group: 'register', readOnly: true }),
    defineField({ name: 'status', title: 'Status (as recorded)', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'appealRef', title: 'Appeal reference', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'appealDecision', title: 'Appeal decision (as recorded)', type: 'string', group: 'register', readOnly: true }),
    defineField({ name: 'fileUrl', title: 'Official planning file', type: 'url', group: 'register', readOnly: true }),
    defineField({ name: 'matchRule', title: 'Matching rule that caught it', type: 'string', group: 'register', readOnly: true }),
    defineField({
      name: 'confidence',
      title: 'Confidence',
      type: 'string',
      group: 'register',
      readOnly: true,
      options: { list: [{ title: 'Strict', value: 'strict' }, { title: 'Needs review', value: 'needs-review' }] },
    }),
    defineField({ name: 'firstSeen', title: 'First seen by the tracker', type: 'datetime', group: 'register', readOnly: true }),
    defineField({ name: 'lastUpdated', title: 'Last change on the register', type: 'datetime', group: 'register', readOnly: true }),
    defineField({ name: 'lastChecked', title: 'Last checked', type: 'datetime', group: 'register', readOnly: true }),
  ],
  orderings: [{ title: 'Newest received', name: 'receivedDesc', by: [{ field: 'receivedDate', direction: 'desc' }] }],
  preview: {
    select: { ref: 'planningRef', authority: 'planningAuthority', description: 'description', status: 'reviewStatus', confidence: 'confidence', received: 'receivedDate' },
    prepare: ({ ref, authority, description, status, confidence, received }) => ({
      title: `${(authority ?? '').replace(' County Council', '').replace(' Council', '')} ${ref ?? ''} · ${received ?? ''}`,
      subtitle: `[${TRACKER_REVIEW_STATUSES.find((s) => s.value === status)?.title ?? 'Needs review'}${confidence === 'strict' ? ', strict' : ''}] ${(description ?? '').slice(0, 110)}`,
    }),
  },
})

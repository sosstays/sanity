import { createElement } from 'react'
import type { StructureResolver } from 'sanity/structure'
import { Icon } from '@sanity/icons'
import {
  markets,
  marketTypes,
  marketTypeNames,
  singletons,
  singletonTypeNames,
  sharedSingletons,
  sharedSingletonTypeNames,
  statTypes,
  statsHubSingleton,
  trackerTypes,
  trackerHubSingleton,
  resourceTypes,
  resourceHubSingleton,
} from './markets'

// Custom desk structure. Each market (Ireland, India) has its own copy of
// every singleton (Site Settings, Footer, Navigation, ...) plus filtered
// lists of the four market-scoped types. "Shared" holds the types that
// aren't split by market, and the original un-suffixed singletons the live
// site still reads until Phase 2.

type Builder = Parameters<StructureResolver>[0]

const icon = (symbol: string) => () => createElement(Icon, { symbol: symbol as never })

const singletonItem = (
  S: Builder,
  s: { type: string; title: string; icon: string },
  documentId: string,
  title = s.title
) =>
  S.listItem()
    .title(title)
    .icon(icon(s.icon))
    .child(S.document().schemaType(s.type).documentId(documentId).title(title))

// Everything for the /statistics hub, in one place per market. "Stats
// needing review" is the working queue: unpublished drafts plus anything
// whose status is still Draft or Needs review (the daily scan only ever
// creates those), alongside the scan's open review tasks.
const statList = (S: Builder, m: (typeof markets)[number], title: string, type: string, filter: string, params: Record<string, unknown> = {}) =>
  S.listItem()
    .title(title)
    .child(
      S.documentList()
        .title(`${title} – ${m.title}`)
        .schemaType(type)
        .filter(`_type == $type && market == $market${filter ? ` && (${filter})` : ''}`)
        .params({ type, market: m.id, ...params })
        .initialValueTemplates([S.initialValueTemplateItem(`${type}-${m.id}`)])
    )

const statisticsSection = (S: Builder, m: (typeof markets)[number]) =>
  S.listItem()
    .id(`statistics-${m.id}`)
    .title('Statistics')
    .icon(icon('bar-chart'))
    .child(
      S.list()
        .title(`Statistics – ${m.title}`)
        .items([
          S.listItem()
            .id(`stats-needing-review-${m.id}`)
            .title('Stats needing review')
            .icon(icon('warning-outline'))
            .child(
              S.list()
                .title('Stats needing review')
                .items([
                  statList(S, m, 'Draft & needs-review statistics', 'statDataPoint', 'status in ["draft", "needs-review"] || !defined(status) || _id in path("drafts.**")'),
                  statList(S, m, 'Open review tasks from the daily scan', 'statReviewTask', 'status == "open" || !defined(status)'),
                ])
            ),
          S.divider(),
          singletonItem(S, statsHubSingleton, `${statsHubSingleton.type}-${m.id}`),
          statList(S, m, 'Published statistics', 'statDataPoint', 'status == "published"'),
          statList(S, m, 'Superseded statistics (history)', 'statDataPoint', 'status == "superseded"'),
          S.divider(),
          ...statTypes.map((t) => statList(S, m, t.title, t.type, '')),
        ])
    )

// The Short-Term Letting Law Tracker. "Tracker: needs review" is the
// queue: applications the weekly job could not classify with confidence,
// plus milestone drafts it raised from a changed official page.
const trackerSection = (S: Builder, m: (typeof markets)[number]) =>
  S.listItem()
    .id(`tracker-${m.id}`)
    .title('Law tracker')
    .icon(icon('clipboard'))
    .child(
      S.list()
        .title(`Law tracker – ${m.title}`)
        .items([
          S.listItem()
            .id(`tracker-needs-review-${m.id}`)
            .title('Tracker: needs review')
            .icon(icon('warning-outline'))
            .child(
              S.list()
                .title('Tracker: needs review')
                .items([
                  statList(S, m, 'Applications to review', 'trackerApplication', 'reviewStatus == "needs-review" || !defined(reviewStatus)'),
                  statList(S, m, 'Milestone drafts', 'trackerMilestone', '_id in path("drafts.**")'),
                ])
            ),
          S.divider(),
          singletonItem(S, trackerHubSingleton, `${trackerHubSingleton.type}-${m.id}`),
          statList(S, m, 'Counted applications (approved & auto-published)', 'trackerApplication', 'reviewStatus in ["approved", "auto"]'),
          statList(S, m, 'Excluded applications', 'trackerApplication', 'reviewStatus == "excluded"'),
          S.divider(),
          ...trackerTypes.map((t) => statList(S, m, t.title, t.type, '')),
        ])
    )

// Everything for the Host Resource Hub (/resources), in one place per
// market: the hub singleton (stage order, featured items, FAQs), then the
// sections and the items they list.
const resourcesSection = (S: Builder, m: (typeof markets)[number]) =>
  S.listItem()
    .id(`resources-${m.id}`)
    .title('Host Resource Hub')
    .icon(icon('bookmark'))
    .child(
      S.list()
        .title(`Host Resource Hub – ${m.title}`)
        .items([
          singletonItem(S, resourceHubSingleton, `${resourceHubSingleton.type}-${m.id}`),
          S.divider(),
          ...resourceTypes.map((t) =>
            S.listItem()
              .title(t.title)
              .child(
                S.documentList()
                  .title(`${t.title} – ${m.title}`)
                  .schemaType(t.type)
                  .filter('_type == $type && market == $market')
                  .params({ type: t.type, market: m.id })
                  .initialValueTemplates([S.initialValueTemplateItem(`${t.type}-${m.id}`)])
              )
          ),
        ])
    )

const marketSection = (S: Builder, m: (typeof markets)[number]) =>
  S.listItem()
    .id(m.id)
    .title(m.title)
    .icon(() => createElement('span', null, m.flag))
    .child(
      S.list()
        .title(m.title)
        .items([
          ...singletons.map((s) => singletonItem(S, s, `${s.type}-${m.id}`)),
          S.divider(),
          statisticsSection(S, m),
          trackerSection(S, m),
          resourcesSection(S, m),
          S.divider(),
          ...marketTypes.map((t) =>
            S.listItem()
              .title(t.title)
              .child(
                S.documentList()
                  .title(`${t.title} – ${m.title}`)
                  .schemaType(t.type)
                  .filter('_type == $type && market == $market')
                  .params({ type: t.type, market: m.id })
                  .initialValueTemplates([S.initialValueTemplateItem(`${t.type}-${m.id}`)])
              )
          ),
        ])
    )

const sharedSection = (S: Builder) =>
  S.listItem()
    .id('shared')
    .title('Shared')
    .icon(icon('earth-globe'))
    .child(
      S.list()
        .title('Shared')
        .items([
          // Types that aren't split by market (county pricing stats, landing
          // pages, partners, shop products, ...).
          ...sharedSingletons.map((s) => singletonItem(S, s, s.type)),
          ...S.documentTypeListItems().filter((listItem) => {
            const id = listItem.getId() ?? ''
            return (
              !singletonTypeNames.includes(id) &&
              id !== statsHubSingleton.type &&
              id !== trackerHubSingleton.type &&
              id !== resourceHubSingleton.type &&
              !sharedSingletonTypeNames.includes(id) &&
              !marketTypeNames.includes(id)
            )
          }),
          S.divider(),
          // The original un-suffixed singletons. The live site reads these
          // until Phase 2 switches its queries to `<type>-<market>`.
          S.listItem()
            .title('Legacy (read by live site)')
            .icon(icon('archive'))
            .child(
              S.list()
                .title('Legacy (read by live site)')
                .items(singletons.map((s) => singletonItem(S, s, s.type)))
            ),
          // Safety net: market-scoped documents with no market yet (e.g.
          // before the migration runs). Nothing is ever hidden from the Studio.
          S.listItem()
            .title('Unassigned (no market)')
            .icon(icon('warning-outline'))
            .child(
              S.documentList()
                .title('Unassigned (no market)')
                .filter('_type in $types && !defined(market)')
                .params({ types: marketTypeNames })
            ),
        ])
    )

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Sos Stays')
    .items([...markets.map((m) => marketSection(S, m)), S.divider(), sharedSection(S)])

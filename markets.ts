// Single source of truth for the markets the Studio is split into.
// Used by structure.ts (sidebar), sanity.config.ts (new-document templates)
// and the add-market migration.

export const markets = [
  { id: 'ie', title: 'Ireland', flag: '🇮🇪', country: 'IE' },
  { id: 'in', title: 'India', flag: '🇮🇳', country: 'IN' },
] as const

// Document types that belong to exactly one market, via a `market` field.
export const marketTypes = [
  { type: 'propertyPage', title: 'Properties', single: 'Property', hasCountry: true },
  { type: 'areaGuide', title: 'Area Guides', single: 'Area Guide', hasCountry: true },
  { type: 'blogPost', title: 'Blog Posts', single: 'Blog Post', hasCountry: false },
  { type: 'landlordPage', title: 'Landlord Pages', single: 'Landlord Page', hasCountry: false },
  { type: 'partner', title: 'Partners', single: 'Partner', hasCountry: false },
] as const

// The statistics hub's market-scoped types. Kept apart from `marketTypes`
// because the sidebar groups them under one "Statistics" item per market
// (see structure.ts) instead of listing each at the top level.
export const statTypes = [
  { type: 'statDataPoint', title: 'All statistics', single: 'Statistic', hasCountry: false },
  { type: 'statCategory', title: 'Categories', single: 'Statistics Category', hasCountry: false },
  { type: 'statSource', title: 'Sources', single: 'Statistics Source', hasCountry: false },
  { type: 'statReviewTask', title: 'Review tasks', single: 'Statistics Review Task', hasCountry: false },
  { type: 'statScanLog', title: 'Scan log', single: 'Statistics Scan Log', hasCountry: false },
  { type: 'statScanState', title: 'Scan state', single: 'Statistics Scan State', hasCountry: false },
] as const

// One per market (`statsHub-ie`), like the singletons below, but shown
// inside the "Statistics" item and with no legacy un-suffixed copy.
export const statsHubSingleton = { type: 'statsHub', title: 'Statistics Hub (page text & headline stats)', icon: 'chart-upward' } as const

// The Short-Term Letting Law Tracker's market-scoped types, grouped under
// one "Law tracker" item per market like the statistics types above.
export const trackerTypes = [
  { type: 'trackerApplication', title: 'All planning applications', single: 'Tracker: Planning Application', hasCountry: false },
  { type: 'trackerMilestone', title: 'Legal milestones', single: 'Tracker: Legal Milestone', hasCountry: false },
  { type: 'trackerRunLog', title: 'Run log', single: 'Tracker: Run Log', hasCountry: false },
  { type: 'trackerState', title: 'State', single: 'Tracker: State', hasCountry: false },
] as const

export const trackerHubSingleton = { type: 'trackerHub', title: 'Law Tracker Hub (status panel, text & count settings)', icon: 'clipboard' } as const

// The Host Resource Hub's market-scoped types. Kept apart from `marketTypes`
// because the sidebar groups them under one "Host Resource Hub" item per
// market (see structure.ts) instead of listing each at the top level.
export const resourceTypes = [
  { type: 'resourceSection', title: 'Sections', single: 'Resource Section', hasCountry: false },
  { type: 'resourceItem', title: 'All items', single: 'Resource Item', hasCountry: false },
] as const

// One per market (`resourceHub-ie`), like the singletons below, but shown
// inside the "Host Resource Hub" item and with no legacy un-suffixed copy.
export const resourceHubSingleton = { type: 'resourceHub', title: 'Hub page, stages & FAQs', icon: 'bookmark' } as const

export const marketTypeNames: string[] = [...marketTypes, ...statTypes, ...trackerTypes, ...resourceTypes].map((t) => t.type)

// Singletons: one document per market, identified by a fixed ID of the form
// `<type>-<market>` (e.g. `footer-ie`, `footer-in`). The original un-suffixed
// document (`footer`) is left in place under "Shared > Legacy" because the
// live site still reads it until Phase 2 switches its queries.
export const singletons = [
  { type: 'siteSettings', title: 'Site Settings', icon: 'cog' },
  { type: 'footer', title: 'Footer', icon: 'bars-4' },
  { type: 'navigation', title: 'Navigation', icon: 'bars-4' },
  { type: 'heroSection', title: 'Homepage Hero', icon: 'image' },
  { type: 'homePage', title: 'Homepage (Search, Menu & Partner Initiatives)', icon: 'home' },
  { type: 'promoGrid', title: 'Promo Grid', icon: 'th-large' },
  { type: 'hostsModule', title: 'Hosts Module', icon: 'users' },
  { type: 'audienceTabs', title: 'Landlord Audience Tabs', icon: 'users' },
  { type: 'privacyPolicyPage', title: 'Privacy Policy', icon: 'document-text' },
  { type: 'termsPage', title: 'Terms & Conditions', icon: 'document-text' },
  { type: 'corporateStaysPage', title: 'Corporate Stays Page', icon: 'case' },
  { type: 'listYourPropertyPage', title: 'List Your Property Page (Corporate Stays)', icon: 'home' },
  { type: 'bespokeTripPage', title: 'Bespoke Ireland Trip Page', icon: 'heart' },
  { type: 'giftMakerPage', title: 'Gift Maker Page', icon: 'gift' },
  { type: 'aboutPage', title: 'About Page', icon: 'heart' },
  { type: 'shopPage', title: 'Shop Page', icon: 'basket' },
  { type: 'partnersPage', title: 'Partners Page', icon: 'users' },
] as const

// Singletons shared by every market: a single document with the plain type
// name as its ID (e.g. `partnersPage`), shown under "Shared".
export const sharedSingletons = [
  { type: 'countrySwitcher', title: 'Country Switcher', icon: 'earth-globe' },
] as const

export const singletonTypeNames: string[] = singletons.map((s) => s.type)
export const sharedSingletonTypeNames: string[] = sharedSingletons.map((s) => s.type)

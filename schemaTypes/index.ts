import { embedBlock } from './shared/embedBlock'
import { anchorMark } from './shared/anchorMark'
import { blogPost } from './documents/blogPost'
import { propertyPage } from './documents/propertyPage'
import { areaGuide } from './documents/areaGuide'
import { landlordPage } from './documents/landlordPage'
import { siteSettings } from './documents/siteSettings'
import { footer } from './documents/footer'
import { navigation } from './documents/navigation'
import { heroSection } from './documents/heroSection'
import { homePage } from './documents/homePage'
import { hostsModule } from './documents/hostsModule'
import { audienceTabs } from './documents/audienceTabs'
import { privacyPolicyPage } from './documents/privacyPolicyPage'
import { termsPage } from './documents/termsPage'
import { countyPricingStats } from './documents/countyPricingStats'
import { landingPage } from './documents/landingPage'
import { corporateStaysPage } from './documents/corporateStaysPage'
import { listYourPropertyPage } from './documents/listYourPropertyPage'
import { bespokeTripPage } from './documents/bespokeTripPage'
import { giftMakerPage } from './documents/giftMakerPage'
import { aboutPage } from './documents/aboutPage'
import { partnersPage } from './documents/partnersPage'
import { partner } from './documents/partner'
import { shopPage } from './documents/shopPage'
import { shopProduct } from './documents/shopProduct'
import { promoGrid } from './documents/promoGrid'
import { countrySwitcher } from './documents/countrySwitcher'
import { author } from './documents/author'
import { redirect } from './documents/redirect'
import { review } from './documents/review'
import { statSource } from './documents/stats/statSource'
import { statCategory } from './documents/stats/statCategory'
import { statDataPoint } from './documents/stats/statDataPoint'
import { statsHub } from './documents/stats/statsHub'
import { statReviewTask } from './documents/stats/statReviewTask'
import { statScanLog, statScanState } from './documents/stats/statScanLog'
import { trackerApplication } from './documents/tracker/trackerApplication'
import { trackerMilestone } from './documents/tracker/trackerMilestone'
import { trackerHub } from './documents/tracker/trackerHub'
import { trackerRunLog, trackerState } from './documents/tracker/trackerRunLog'
import { resourceHub } from './documents/resources/resourceHub'
import { resourceSection } from './documents/resources/resourceSection'
import { resourceItem } from './documents/resources/resourceItem'

export const schemaTypes = [
  // Shared object types
  embedBlock,
  anchorMark,
  // Documents
  blogPost,
  propertyPage,
  areaGuide,
  landlordPage,
  siteSettings,
  footer,
  navigation,
  heroSection,
  homePage,
  hostsModule,
  audienceTabs,
  privacyPolicyPage,
  termsPage,
  countyPricingStats,
  landingPage,
  corporateStaysPage,
  listYourPropertyPage,
  bespokeTripPage,
  giftMakerPage,
  aboutPage,
  partnersPage,
  partner,
  shopPage,
  shopProduct,
  promoGrid,
  countrySwitcher,
  author,
  redirect,
  review,
  // Statistics hub (/statistics)
  statsHub,
  statCategory,
  statSource,
  statDataPoint,
  statReviewTask,
  statScanLog,
  statScanState,
  // Short-Term Letting Law Tracker (/short-term-letting-law-tracker)
  trackerHub,
  trackerApplication,
  trackerMilestone,
  trackerRunLog,
  trackerState,
  resourceHub,
  resourceSection,
  resourceItem,
]

/**
 * @license
 * Akhanei (এখানেই) — Phase 4 Portal Business Module Types
 */

export type DealAvailabilityStatus = 'in_stock' | 'limited_stock' | 'out_of_stock' | 'expired';

export interface PortalDealMerchant {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  logoUrl: string;
  websiteUrl: string;
  descriptionBn: string;
  descriptionEn: string;
  isVerified: boolean;
  isAffiliatePartner: boolean;
  disclosureNoteBn: string;
  disclosureNoteEn: string;
  activeDealsCount?: number;
}

export interface PortalDeal {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  imageUrl: string;
  category: string;
  originalPricePaisa: number;
  currentPricePaisa: number;
  discountPercent: number;
  couponCode: string | null;
  merchantId: string;
  merchantName: string;
  officialUrl: string;
  affiliateUrl: string | null;
  isAffiliate: boolean;
  isSponsored: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  availabilityStatus: DealAvailabilityStatus;
  isExpired: boolean;
  lastVerifiedAt: string;
  expiresAt: string | null;
  compareSpecs: Record<string, string>;
  marketplaceProductId: string | null;
  isPublished: boolean;
  createdAt: string;
}

export type AiToolPricingModel = 'free' | 'freemium' | 'paid' | 'open_source';
export type AiToolBanglaSupport = 'full' | 'partial' | 'english_only';

export interface PortalAiTool {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  taglineBn: string;
  taglineEn: string;
  descriptionBn: string;
  descriptionEn: string;
  category: string;
  pricingModel: AiToolPricingModel;
  pricingNoteBn: string;
  pricingNoteEn: string;
  logoUrl: string;
  officialUrl: string;
  affiliateUrl: string | null;
  isAffiliate: boolean;
  isSponsored: boolean;
  isFeatured: boolean;
  banglaSupport: AiToolBanglaSupport;
  platforms: string[];
  keyFeaturesBn: string[];
  keyFeaturesEn: string[];
  useCasesBn: string[];
  useCasesEn: string[];
  prosBn: string[];
  prosEn: string[];
  limitationsBn: string[];
  limitationsEn: string[];
  lastVerifiedAt: string;
  isPublished: boolean;
  createdAt: string;
}

export type BdServiceCategory =
  | 'citizen_identity'
  | 'passport_travel'
  | 'tax_land_business'
  | 'transport_license'
  | 'mfs_banking'
  | 'education_jobs';

export interface BdServiceFaqItem {
  q: string;
  a: string;
}

export interface PortalBdService {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  descriptionBn: string;
  descriptionEn: string;
  category: BdServiceCategory | string;
  authorityNameBn: string;
  authorityNameEn: string;
  officialPortalUrl: string;
  officialPortalDomain: string;
  imageUrl: string;
  isFeatured: boolean;
  feeSummaryBn: string;
  feeSummaryEn: string;
  processingTimeBn: string;
  processingTimeEn: string;
  helpline: string;
  requiredDocsBn: string[];
  requiredDocsEn: string[];
  stepsBn: string[];
  stepsEn: string[];
  tipsBn: string[];
  tipsEn: string[];
  faqsBn: BdServiceFaqItem[];
  faqsEn: BdServiceFaqItem[];
  lastVerifiedAt: string;
  isPublished: boolean;
  createdAt: string;
}

export type GuideCategory =
  | 'freelancing_income'
  | 'digital_safety'
  | 'online_business'
  | 'tax_finance'
  | 'tech_tutorials'
  | 'bd_citizen_howtos';

export interface GuideSectionItem {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface GuideFaqItem {
  q: string;
  a: string;
}

export interface PortalGuide {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  excerptBn: string;
  excerptEn: string;
  category: GuideCategory | string;
  authorNameBn: string;
  authorNameEn: string;
  coverImage: string;
  readMinutes: number;
  isFeatured: boolean;
  isEvergreen: boolean;
  tagsBn: string[];
  tagsEn: string[];
  keyTakeawaysBn: string[];
  keyTakeawaysEn: string[];
  sectionsBn: GuideSectionItem[];
  sectionsEn: GuideSectionItem[];
  faqsBn: GuideFaqItem[];
  faqsEn: GuideFaqItem[];
  relatedToolSlugs: string[];
  lastUpdatedAt: string;
  isPublished: boolean;
  createdAt: string;
}

export interface PortalSmartToolConfig {
  slug: string;
  isEnabled: boolean;
  isFeatured: boolean;
  sortOrder: number;
  seoTitleBnOverride: string | null;
  seoTitleEnOverride: string | null;
  seoDescBnOverride: string | null;
  seoDescEnOverride: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export type PortalAnalyticsEventType =
  | 'affiliate_click'
  | 'deal_outbound'
  | 'ai_tool_outbound'
  | 'bd_service_outbound'
  | 'tool_usage'
  | 'page_view';

export interface PortalAnalyticsEvent {
  id: string;
  eventType: PortalAnalyticsEventType | string;
  module: string;
  itemId: string;
  itemSlug: string;
  itemTitle: string;
  targetUrl: string;
  referrerPath: string;
  createdAt: string;
}

export interface PortalAdminAnalyticsSummary {
  counts: {
    dealsTotal: number;
    dealsPublished: number;
    dealsSponsored: number;
    dealsExpired: number;
    merchantsTotal: number;
    aiToolsTotal: number;
    aiToolsPublished: number;
    bdServicesTotal: number;
    bdServicesPublished: number;
    guidesTotal: number;
    guidesPublished: number;
    smartToolsTotal: number;
    smartToolsDisabled: number;
    usersTotal: number;
    usersSuspended: number;
    affiliateClicksTotal: number;
    sponsoredClicksTotal: number;
  };
  moduleDistribution: {
    module: string;
    labelBn: string;
    labelEn: string;
    publishedCount: number;
    totalCount: number;
    outboundClicks: number;
  }[];
  topClickedItems: {
    itemSlug: string;
    itemTitle: string;
    module: string;
    clicks: number;
    lastClickedAt: string;
  }[];
  recentEvents: PortalAnalyticsEvent[];
}


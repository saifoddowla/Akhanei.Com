/**
 * @license
 * Akhanei (এখানেই) — PostgreSQL Database Schema (Drizzle ORM)
 */

import { sql } from 'drizzle-orm';
import {
  pgTable,
  serial,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  doublePrecision,
  uniqueIndex
} from 'drizzle-orm/pg-core';

// 1. Users & Role-Based Access Control
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  role: text('role').notNull().default('customer'),
  roles: jsonb('roles').$type<string[]>().notNull().default(['customer']),
  avatarUrl: text('avatar_url'),
  walletBalancePaisa: bigint('wallet_balance_paisa', { mode: 'number' }).notNull().default(0),
  isKycVerified: boolean('is_kyc_verified').notNull().default(false),
  vendorStatus: text('vendor_status'),
  advertiserKycStatus: text('advertiser_kyc_status'),
  referralCode: text('referral_code').notNull().default('AKHANEI'),
  referredBy: text('referred_by'),
  accountStatus: text('account_status').notNull().default('active'), // active | suspended | deactivated
  lastActiveAt: timestamp('last_active_at'),
  adminNotes: text('admin_notes'),
  phonePinHash: text('phone_pin_hash'),
  lastDivision: text('last_division'),
  lastDistrict: text('last_district'),
  lastArea: text('last_area'),
  lastIpRegion: text('last_ip_region'),
  lastLocationSource: text('last_location_source'),
  locationConsentGranted: boolean('location_consent_granted').notNull().default(false),
  lastLocationUpdatedAt: timestamp('last_location_updated_at'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 2. Dynamic Unified Category Hierarchy (New, Used, Rental, Lost & Found, Digital)
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  parentSlug: text('parent_slug'),
  listingType: text('listing_type').notNull(), // NEW_PRODUCT | USED_PRODUCT | RENTAL | LOST_FOUND | DIGITAL
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  iconName: text('icon_name').notNull().default('Sparkles'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  customFields: jsonb('custom_fields').$type<string[]>().notNull().default([]),
  pricingMethods: jsonb('pricing_methods').$type<string[]>().notNull().default([]),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 3. Digital Products, New Store Goods & Dropshipping
export const digitalProducts = pgTable('digital_products', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  vendorId: text('vendor_id').notNull(),
  vendorName: text('vendor_name').notNull(),
  isPlatformOwned: boolean('is_platform_owned').notNull().default(false),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  version: text('version').notNull().default('1.0.0'),
  coverImage: text('cover_image').notNull(),
  previewImages: jsonb('preview_images').$type<string[]>().notNull().default([]),
  livePreviewUrl: text('live_preview_url'),
  pricePaisa: bigint('price_paisa', { mode: 'number' }).notNull(),
  discountPricePaisa: bigint('discount_price_paisa', { mode: 'number' }),
  licenseTiers: jsonb('license_tiers').$type<unknown[]>().notNull().default([]),
  fileSizeMb: doublePrecision('file_size_mb').notNull().default(0),
  fileFormat: text('file_format').notNull().default('ZIP'),
  status: text('status').notNull().default('approved'),
  salesCount: integer('sales_count').notNull().default(0),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewsCount: integer('reviews_count').notNull().default(0),
  commissionOverridePercent: doublePrecision('commission_override_percent'),
  resellAllowed: boolean('resell_allowed').notNull().default(true),
  dropshipAllowed: boolean('dropship_allowed').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 4. Unified Classifieds (NEW_PRODUCT & USED_PRODUCT)
export const classifiedListings = pgTable('classified_listings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  listingType: text('listing_type').notNull().default('USED_PRODUCT'), // NEW_PRODUCT | USED_PRODUCT
  userId: text('user_id').notNull(),
  sellerName: text('seller_name').notNull(),
  sellerPhone: text('seller_phone').notNull(),
  sellerWhatsApp: text('seller_whatsapp').notNull(),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  brand: text('brand'),
  model: text('model'),
  purchaseYear: text('purchase_year'),
  usageDuration: text('usage_duration'),
  defects: text('defects'),
  videoUrl: text('video_url'),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  pricePaisa: bigint('price_paisa', { mode: 'number' }).notNull(),
  isNegotiable: boolean('is_negotiable').notNull().default(true),
  condition: text('condition').notNull().default('used'),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('approved'),
  isFeatured: boolean('is_featured').notNull().default(false),
  isTopAd: boolean('is_top_ad').notNull().default(false),
  isUrgent: boolean('is_urgent').notNull().default(false),
  isPublished: boolean('is_published').notNull().default(true),
  isSold: boolean('is_sold').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  viewCount: integer('view_count').notNull().default(0),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  expiresAt: text('expires_at').notNull()
});

// 5. Rental Marketplace (RENTAL — 23 Master Categories & Flexible Pricing)
export const rentalListings = pgTable('rental_listings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  listingType: text('listing_type').notNull().default('RENTAL'),
  userId: text('user_id').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerPhone: text('owner_phone').notNull(),
  ownerWhatsApp: text('owner_whatsapp').notNull(),
  ownerEmail: text('owner_email'),
  ownerAddress: text('owner_address'),
  ownerNidLast4: text('owner_nid_last4'),
  title: text('title').notNull(),
  slug: text('slug').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  subTypeLabel: text('sub_type_label').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  rentAmountPaisa: bigint('rent_amount_paisa', { mode: 'number' }).notNull().default(0),
  rentBasis: text('rent_basis').notNull().default('monthly'),
  pricingTerm: text('pricing_term').notNull().default('negotiable'),
  advanceType: text('advance_type').notNull().default('negotiable'),
  advanceAmountPaisa: bigint('advance_amount_paisa', { mode: 'number' }),
  securityDepositPaisa: bigint('security_deposit_paisa', { mode: 'number' }),
  isDepositRefundable: boolean('is_deposit_refundable').notNull().default(true),
  minDurationLabel: text('min_duration_label'),
  deliveryChargePaisa: bigint('delivery_charge_paisa', { mode: 'number' }),
  installationChargePaisa: bigint('installation_charge_paisa', { mode: 'number' }),
  damagePolicy: text('damage_policy'),
  lateReturnPolicy: text('late_return_policy'),
  rentalAgreement: text('rental_agreement'),
  advanceNote: text('advance_note').notNull().default('আলোচনা সাপেক্ষে'),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  isPublished: boolean('is_published').notNull().default(true),
  isDemo: boolean('is_demo').notNull().default(false),
  status: text('status').notNull().default('approved'),
  isFeatured: boolean('is_featured').notNull().default(false),
  viewCount: integer('view_count').notNull().default(0),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  videoUrl: text('video_url'),
  customSpecs: jsonb('custom_specs').$type<Record<string, string>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 6. Lost & Found Community Announcements (Mandatory Login + Mandatory Admin Approval + Recovery Status)
export const lostFoundAnnouncements = pgTable('lost_found_announcements', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull(),
  userId: text('user_id').notNull(),
  publisherName: text('publisher_name').notNull(),
  publisherPhone: text('publisher_phone').notNull(),
  showPhonePublicly: boolean('show_phone_publicly').notNull().default(true),
  alternativeContact: text('alternative_contact'),
  reportType: text('report_type').notNull(), // 'lost' | 'found'
  title: text('title').notNull(),
  category: text('category').notNull(),
  subcategory: text('subcategory'),
  division: text('division').notNull().default('Rajshahi'),
  district: text('district').notNull().default('Bogura'),
  upazila: text('upazila').notNull().default('Bogura Sadar'),
  areaLandmark: text('area_landmark').notNull(),
  incidentDate: text('incident_date'),
  isDateUnknown: boolean('is_date_unknown').notNull().default(false),
  description: text('description').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  blurSensitiveImages: boolean('blur_sensitive_images').notNull().default(false),
  status: text('status').notNull().default('pending'), // draft | pending | approved | rejected | published | recovery_completed | returned_to_owner | closed | expired
  isFeatured: boolean('is_featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  approvedBy: text('approved_by'),
  approvedAt: text('approved_at'),
  recoveredAt: text('recovered_at'),
  recoveryNote: text('recovery_note'),
  approvalHistory: jsonb('approval_history').$type<unknown[]>().notNull().default([]),
  reportsCount: integer('reports_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 7. Persistent Media Assets (Centralized Image Storage)
export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uploaderUid: text('uploader_uid').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  isPrivate: boolean('is_private').notNull().default(false),
  isBlurred: boolean('is_blurred').notNull().default(false),
  entityType: text('entity_type'),
  entityId: text('entity_id'),
  url: text('url').notNull(),
  dataBase64: text('data_base64'),
  isBroken: boolean('is_broken').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 8. Inquiries & Saved Listings
export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  inquiryType: text('inquiry_type').notNull(), // classified | rental | lost_found
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  ownerId: text('owner_id').notNull(),
  ownerName: text('owner_name').notNull(),
  ownerPhone: text('owner_phone').notNull(),
  senderName: text('sender_name').notNull(),
  senderPhone: text('sender_phone').notNull(),
  senderEmail: text('sender_email'),
  senderDistrict: text('sender_district'),
  proposedRentPaisa: bigint('proposed_rent_paisa', { mode: 'number' }),
  advanceAgreement: text('advance_agreement'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const savedListings = pgTable('saved_listings', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  listingType: text('listing_type').notNull(),
  listingId: text('listing_id').notNull(),
  listingTitle: text('listing_title').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 9. Orders, Financial Ledger, Commission & Withdrawals
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  orderNumber: text('order_number').notNull(),
  customerId: text('customer_id').notNull(),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  items: jsonb('items').$type<unknown[]>().notNull().default([]),
  totalAmountPaisa: bigint('total_amount_paisa', { mode: 'number' }).notNull(),
  commissionPaisa: bigint('commission_paisa', { mode: 'number' }).notNull().default(0),
  vendorEarningPaisa: bigint('vendor_earning_paisa', { mode: 'number' }).notNull().default(0),
  paymentMethod: text('payment_method').notNull(),
  paymentStatus: text('payment_status').notNull().default('pending_manual_verification'),
  transactionReference: text('transaction_reference').notNull(),
  verifiedBy: text('verified_by'),
  verifiedAt: text('verified_at'),
  downloadTokens: jsonb('download_tokens').$type<unknown[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const financialLedger = pgTable('financial_ledger', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  entryType: text('entry_type').notNull(),
  debitAccount: text('debit_account').notNull(),
  creditAccount: text('credit_account').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  referenceId: text('reference_id').notNull(),
  notes: text('notes').notNull(),
  isAudited: boolean('is_audited').notNull().default(false),
  timestamp: timestamp('timestamp').defaultNow().notNull()
});

export const commissionRules = pgTable('commission_rules', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  scope: text('scope').notNull(),
  targetId: text('target_id'),
  targetName: text('target_name').notNull(),
  ratePercent: doublePrecision('rate_percent').notNull(),
  effectiveFrom: text('effective_from').notNull(),
  notes: text('notes').notNull(),
  isActive: boolean('is_active').notNull().default(true)
});

export const withdrawalRequests = pgTable('withdrawal_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userRole: text('user_role').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  paymentMethod: text('payment_method').notNull(),
  accountDetails: text('account_details').notNull(),
  status: text('status').notNull().default('pending'),
  rejectionReason: text('rejection_reason'),
  transactionReference: text('transaction_reference'),
  requestedAt: timestamp('requested_at').defaultNow().notNull(),
  processedAt: timestamp('processed_at')
});

// 10. Advertising, KYC, Business Directory & Blood Donors
export const adBookings = pgTable('ad_bookings', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  bookingCode: text('booking_code').notNull(),
  advertiserId: text('advertiser_id').notNull(),
  advertiserName: text('advertiser_name').notNull(),
  organizationName: text('organization_name'),
  contactPhone: text('contact_phone'),
  placementId: text('placement_id').notNull(),
  placementName: text('placement_name').notNull(),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  totalDays: integer('total_days').notNull(),
  totalPricePaisa: bigint('total_price_paisa', { mode: 'number' }).notNull(),
  bannerImageUrl: text('banner_image_url').notNull(),
  targetUrl: text('target_url').notNull(),
  status: text('status').notNull().default('awaiting_creative_review'),
  rejectionReason: text('rejection_reason'),
  impressions: integer('impressions').notNull().default(0),
  clicks: integer('clicks').notNull().default(0),
  paymentMethod: text('payment_method').notNull(),
  transactionReference: text('transaction_reference').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const advertiserKyc = pgTable('advertiser_kyc', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  advertiserId: text('advertiser_id').notNull(),
  advertiserName: text('advertiser_name').notNull(),
  companyName: text('company_name'),
  idType: text('id_type').notNull(),
  documentNumber: text('document_number').notNull(),
  documentFileUrl: text('document_file_url').notNull(),
  status: text('status').notNull().default('pending'),
  reviewedBy: text('reviewed_by'),
  rejectionReason: text('rejection_reason'),
  submissionDate: timestamp('submission_date').defaultNow().notNull(),
  reviewedAt: text('reviewed_at')
});

export const businessDirectory = pgTable('business_directory', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  ownerUid: text('owner_uid'),
  businessName: text('business_name').notNull(),
  category: text('category').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp').notNull(),
  email: text('email').notNull(),
  website: text('website'),
  description: text('description').notNull(),
  logoUrl: text('logo_url'),
  isVerified: boolean('is_verified').notNull().default(false),
  isPremium: boolean('is_premium').notNull().default(false),
  establishedYear: integer('established_year').notNull().default(2015),
  rating: doublePrecision('rating').notNull().default(4.8),
  reviewsCount: integer('reviews_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const bloodDonors = pgTable('blood_donors', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  userId: text('user_id'),
  name: text('name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  phone: text('phone').notNull(),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  lastDonationDate: text('last_donation_date').notNull(),
  isAvailable: boolean('is_available').notNull().default(true),
  totalDonations: integer('total_donations').notNull().default(0)
});

// 11. Search History (Master Super Admin Only), SEO Metadata, System Settings & Backup Snapshots
export const searchHistoryRecords = pgTable('search_history_records', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  dateKey: text('date_key').notNull(),
  seekerName: text('seeker_name').notNull(),
  seekerPhone: text('seeker_phone').notNull(),
  seekerDistrict: text('seeker_district').notNull(),
  section: text('section').notNull(),
  query: text('query').notNull(),
  combinedQueries: jsonb('combined_queries').$type<string[]>().notNull().default([]),
  matchedCount: integer('matched_count').notNull().default(0),
  combinedResultIds: jsonb('combined_result_ids').$type<string[]>().notNull().default([]),
  combinedResultTitles: jsonb('combined_result_titles').$type<string[]>().notNull().default([]),
  timestamp: timestamp('timestamp').defaultNow().notNull()
});

export const seoConfigs = pgTable('seo_configs', {
  id: serial('id').primaryKey(),
  pageKey: text('page_key').notNull().unique(), // global, home, marketplace, classifieds, used_products, rentals, lost_found, directory, blood_donors
  seoTitle: text('seo_title').notNull(),
  metaDescription: text('meta_description').notNull(),
  focusKeyword: text('focus_keyword').notNull().default(''),
  canonicalUrl: text('canonical_url').notNull(),
  ogImage: text('og_image').notNull(),
  robotsDirective: text('robots_directive').notNull().default('index, follow'),
  socialShareText: text('social_share_text'),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const systemSettingsTable = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  configKey: text('config_key').notNull().unique(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const backupSnapshots = pgTable('backup_snapshots', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  filename: text('filename').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  itemCounts: jsonb('item_counts').$type<Record<string, number>>().notNull(),
  checksumSha256: text('checksum_sha256').notNull(),
  manifestData: jsonb('manifest_data').$type<Record<string, unknown>>().notNull(),
  createdBy: text('created_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 12. Role Capabilities, Payment Verification, Refunds, Audit Logs, Guardian Consents, CMS & Ad Placements
export const userRoleAssignments = pgTable('user_role_assignments', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uid: text('uid').notNull(),
  role: text('role').notNull(),
  sectionScope: text('section_scope').notNull().default('global'),
  status: text('status').notNull().default('pending'), // pending | approved | revoked
  requestedNote: text('requested_note'),
  grantedBy: text('granted_by'),
  note: text('note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const paymentTransactions = pgTable('payment_transactions', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  moduleType: text('module_type').notNull(), // order | ad_booking | classified_promo | rental_featured
  referenceId: text('reference_id').notNull(),
  payerUid: text('payer_uid').notNull(),
  gateway: text('gateway').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  feePaisa: bigint('fee_paisa', { mode: 'number' }).notNull().default(0),
  netPaisa: bigint('net_paisa', { mode: 'number' }).notNull(),
  status: text('status').notNull().default('pending_manual_verification'), // initiated | pending_manual_verification | verified | rejected | refunded
  txRef: text('tx_ref').notNull(),
  merchantTarget: text('merchant_target').notNull().default(''),
  verifiedBy: text('verified_by'),
  verifiedAt: text('verified_at'),
  rejectionReason: text('rejection_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const refundRequests = pgTable('refund_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  referenceType: text('reference_type').notNull(), // order | ad_booking
  referenceId: text('reference_id').notNull(),
  requesterUid: text('requester_uid').notNull(),
  amountPaisa: bigint('amount_paisa', { mode: 'number' }).notNull(),
  reason: text('reason').notNull(),
  status: text('status').notNull().default('pending'), // pending | approved | rejected
  reviewedBy: text('reviewed_by'),
  reviewedAt: text('reviewed_at'),
  ledgerReversalId: text('ledger_reversal_id'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  actorUid: text('actor_uid').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetTable: text('target_table').notNull(),
  targetId: text('target_id').notNull(),
  beforeJson: jsonb('before_json').$type<Record<string, unknown> | null>(),
  afterJson: jsonb('after_json').$type<Record<string, unknown> | null>(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const guardianConsents = pgTable('guardian_consents', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  targetType: text('target_type').notNull(), // lost_found
  targetId: text('target_id').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull(),
  consentVerified: boolean('consent_verified').notNull().default(false),
  verifiedBy: text('verified_by'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const homepageSectionsTable = pgTable('homepage_sections', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  sectionKey: text('section_key').notNull().unique(),
  title: text('title').notNull(),
  isEnabled: boolean('is_enabled').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  description: text('description').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const adPlacementsTable = pgTable('ad_placements', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  locationDescription: text('location_description').notNull(),
  widthPx: integer('width_px').notNull(),
  heightPx: integer('height_px').notNull(),
  pricePerDayPaisa: bigint('price_per_day_paisa', { mode: 'number' }).notNull(),
  maxConcurrentAds: integer('max_concurrent_ads').notNull().default(1),
  isActive: boolean('is_active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const bloodDonationRequests = pgTable('blood_donation_requests', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  requesterUid: text('requester_uid'),
  patientName: text('patient_name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  hospital: text('hospital').notNull(),
  division: text('division').notNull().default('Dhaka'),
  district: text('district').notNull().default('Dhaka'),
  contactPhone: text('contact_phone').notNull(),
  unitsNeeded: integer('units_needed').notNull().default(1),
  urgencyNote: text('urgency_note'),
  status: text('status').notNull().default('open'), // open | fulfilled | closed
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 13. TutorConnect (টিউটর দিচ্ছি / টিউটর নিচ্ছি) — Standalone Marketplace Tables (Class 1–11 Only)
export const tutorProfiles = pgTable('tutor_profiles', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  uid: text('uid').notNull().unique(),
  fullName: text('full_name').notNull(),
  headline: text('headline').notNull(),
  bio: text('bio').notNull(),
  gender: text('gender').notNull().default('male'), // male | female
  avatarUrl: text('avatar_url'),
  phone: text('phone').notNull().default(''),
  email: text('email').notNull().default(''),
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  localArea: text('local_area').notNull().default(''),
  curricula: jsonb('curricula').$type<string[]>().notNull().default([]),
  classes: jsonb('classes').$type<string[]>().notNull().default([]), // Strictly Class 1 to Class 11
  subjects: jsonb('subjects').$type<string[]>().notNull().default([]),
  tuitionModes: jsonb('tuition_modes').$type<string[]>().notNull().default(['Home']), // Home | Online | Both
  expectedSalaryBdt: integer('expected_salary_bdt').notNull().default(4000),
  experienceYears: integer('experience_years').notNull().default(1),
  educationQualification: text('education_qualification').notNull().default(''),
  institution: text('institution').notNull().default(''),
  availabilityDays: jsonb('availability_days').$type<string[]>().notNull().default([]),
  isVerified: boolean('is_verified').notNull().default(false),
  verificationStatus: text('verification_status').notNull().default('unverified'), // unverified | pending | approved | rejected
  isPublished: boolean('is_published').notNull().default(true),
  ratingAvg: doublePrecision('rating_avg').notNull().default(5.0),
  reviewsCount: integer('reviews_count').notNull().default(0),
  isDemo: boolean('is_demo').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tuitionPosts = pgTable('tuition_posts', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  guardianUid: text('guardian_uid').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull().default(''), // Strictly redacted on public APIs
  studentLabel: text('student_label').notNull().default('শিক্ষার্থী (অভিভাবক তত্ত্বাবধানে)'),
  isMinorStudent: boolean('is_minor_student').notNull().default(true),
  consentRecordId: text('consent_record_id').notNull(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  classes: jsonb('classes').$type<string[]>().notNull().default([]), // Strictly Class 1 to Class 11
  curriculum: text('curriculum').notNull().default('বাংলা মাধ্যম'),
  preferredTutorGender: text('preferred_tutor_gender').notNull().default('any'), // any | male | female
  daysPerWeek: integer('days_per_week').notNull().default(4),
  tuitionMode: text('tuition_mode').notNull().default('Home'), // Home | Online | Both
  division: text('division').notNull(),
  district: text('district').notNull(),
  upazila: text('upazila').notNull(),
  localArea: text('local_area').notNull().default(''),
  salaryMinBdt: integer('salary_min_bdt').notNull().default(3000),
  salaryMaxBdt: integer('salary_max_bdt').notNull().default(5000),
  requiredQualifications: text('required_qualifications').notNull().default(''),
  instructions: text('instructions').notNull().default(''),
  status: text('status').notNull().default('active'), // active | paused | filled | pending_moderation | rejected | closed
  isFeatured: boolean('is_featured').notNull().default(false),
  isDemo: boolean('is_demo').notNull().default(false),
  applicantsCount: integer('applicants_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tuitionApplications = pgTable('tuition_applications', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  postId: text('post_id').notNull(),
  tutorProfileId: text('tutor_profile_id').notNull(),
  tutorUid: text('tutor_uid').notNull(),
  tutorName: text('tutor_name').notNull(),
  expectedSalaryBdt: integer('expected_salary_bdt').notNull(),
  availabilityNote: text('availability_note').notNull().default(''),
  coverMessage: text('cover_message').notNull().default(''),
  status: text('status').notNull().default('applied'), // applied | shortlisted | demo_scheduled | hired | rejected | withdrawn
  demoAt: text('demo_at'),
  demoMode: text('demo_mode'),
  demoNote: text('demo_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tutorVerificationDocs = pgTable('tutor_verification_docs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  tutorUid: text('tutor_uid').notNull(),
  tutorName: text('tutor_name').notNull(),
  docType: text('doc_type').notNull(), // nid | student_id | academic_certificate
  originalFileName: text('original_file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  vaultFileKey: text('vault_file_key').notNull(),
  encryptionIv: text('encryption_iv').notNull(),
  encryptionAuthTag: text('encryption_auth_tag').notNull(),
  status: text('status').notNull().default('pending'), // pending | approved | rejected | deleted
  reviewedBy: text('reviewed_by'),
  rejectionReason: text('rejection_reason'),
  retentionUntil: text('retention_until').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const tutorGuardianConsents = pgTable('tutor_guardian_consents', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  postId: text('post_id').notNull(),
  guardianUid: text('guardian_uid').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianPhone: text('guardian_phone').notNull(),
  studentClass: text('student_class').notNull(),
  relationship: text('relationship').notNull().default('guardian'),
  consentAccepted: boolean('consent_accepted').notNull().default(true),
  emergencyPolicyAccepted: boolean('emergency_policy_accepted').notNull().default(true),
  status: text('status').notNull().default('verified'), // verified | revoked
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorReviews = pgTable('tutor_reviews', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  tutorUid: text('tutor_uid').notNull(),
  tutorProfileId: text('tutor_profile_id').notNull(),
  reviewerUid: text('reviewer_uid').notNull(),
  reviewerName: text('reviewer_name').notNull(),
  postId: text('post_id'),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorNotifications = pgTable('tutor_notifications', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  recipientUid: text('recipient_uid').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('info'),
  linkPath: text('link_path').notNull().default('/tutorconnect/dashboard'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const tutorPaymentSubmissions = pgTable('tutor_payment_submissions', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  payerUid: text('payer_uid').notNull(),
  payerName: text('payer_name').notNull(),
  purpose: text('purpose').notNull(), // verification_fee | featured_post | platform_commission
  referenceId: text('reference_id').notNull().default(''),
  amountBdt: integer('amount_bdt').notNull().default(0),
  gateway: text('gateway').notNull(), // bkash | nagad | rocket | sslcommerz
  trxId: text('trx_id').notNull(),
  status: text('status').notNull().default('pending_manual_verification'), // pending_manual_verification | verified | rejected | refunded
  reviewedBy: text('reviewed_by'),
  reviewNote: text('review_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 14. Phase 4 Group 1 — Deals, Merchants & Verified Price Comparison Tables
export const portalDealMerchants = pgTable('portal_deal_merchants', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  logoUrl: text('logo_url').notNull(),
  websiteUrl: text('website_url').notNull(),
  descriptionBn: text('description_bn').notNull(),
  descriptionEn: text('description_en').notNull(),
  isVerified: boolean('is_verified').notNull().default(true),
  isAffiliatePartner: boolean('is_affiliate_partner').notNull().default(false),
  disclosureNoteBn: text('disclosure_note_bn').notNull().default(''),
  disclosureNoteEn: text('disclosure_note_en').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const portalDeals = pgTable('portal_deals', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  titleBn: text('title_bn').notNull(),
  titleEn: text('title_en').notNull(),
  descriptionBn: text('description_bn').notNull(),
  descriptionEn: text('description_en').notNull(),
  imageUrl: text('image_url').notNull(),
  category: text('category').notNull(),
  originalPricePaisa: bigint('original_price_paisa', { mode: 'number' }).notNull(),
  currentPricePaisa: bigint('current_price_paisa', { mode: 'number' }).notNull(),
  discountPercent: integer('discount_percent').notNull().default(0),
  couponCode: text('coupon_code'),
  merchantId: text('merchant_id').notNull(),
  merchantName: text('merchant_name').notNull(),
  officialUrl: text('official_url').notNull(),
  affiliateUrl: text('affiliate_url'),
  isAffiliate: boolean('is_affiliate').notNull().default(false),
  isSponsored: boolean('is_sponsored').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  isTrending: boolean('is_trending').notNull().default(false),
  availabilityStatus: text('availability_status').notNull().default('in_stock'), // in_stock | limited_stock | out_of_stock | expired
  lastVerifiedAt: text('last_verified_at').notNull(),
  expiresAt: text('expires_at'),
  compareSpecs: jsonb('compare_specs').$type<Record<string, string>>().notNull().default({}),
  marketplaceProductId: text('marketplace_product_id'),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 15. Phase 4 Group 2 — AI Tools & Productivity Directory
export const portalAiTools = pgTable('portal_ai_tools', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  nameBn: text('name_bn').notNull(),
  nameEn: text('name_en').notNull(),
  taglineBn: text('tagline_bn').notNull(),
  taglineEn: text('tagline_en').notNull(),
  descriptionBn: text('description_bn').notNull(),
  descriptionEn: text('description_en').notNull(),
  category: text('category').notNull(),
  pricingModel: text('pricing_model').notNull().default('freemium'), // free | freemium | paid | open_source
  pricingNoteBn: text('pricing_note_bn').notNull().default(''),
  pricingNoteEn: text('pricing_note_en').notNull().default(''),
  logoUrl: text('logo_url').notNull(),
  officialUrl: text('official_url').notNull(),
  affiliateUrl: text('affiliate_url'),
  isAffiliate: boolean('is_affiliate').notNull().default(false),
  isSponsored: boolean('is_sponsored').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  banglaSupport: text('bangla_support').notNull().default('partial'), // full | partial | english_only
  platforms: jsonb('platforms').$type<string[]>().notNull().default([]),
  keyFeaturesBn: jsonb('key_features_bn').$type<string[]>().notNull().default([]),
  keyFeaturesEn: jsonb('key_features_en').$type<string[]>().notNull().default([]),
  useCasesBn: jsonb('use_cases_bn').$type<string[]>().notNull().default([]),
  useCasesEn: jsonb('use_cases_en').$type<string[]>().notNull().default([]),
  prosBn: jsonb('pros_bn').$type<string[]>().notNull().default([]),
  prosEn: jsonb('pros_en').$type<string[]>().notNull().default([]),
  limitationsBn: jsonb('limitations_bn').$type<string[]>().notNull().default([]),
  limitationsEn: jsonb('limitations_en').$type<string[]>().notNull().default([]),
  lastVerifiedAt: text('last_verified_at').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 16. Phase 4 Group 3 — Bangladesh Digital Services Directory
export const portalBdServices = pgTable('portal_bd_services', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  titleBn: text('title_bn').notNull(),
  titleEn: text('title_en').notNull(),
  summaryBn: text('summary_bn').notNull(),
  summaryEn: text('summary_en').notNull(),
  descriptionBn: text('description_bn').notNull(),
  descriptionEn: text('description_en').notNull(),
  category: text('category').notNull(),
  authorityNameBn: text('authority_name_bn').notNull(),
  authorityNameEn: text('authority_name_en').notNull(),
  officialPortalUrl: text('official_portal_url').notNull(),
  officialPortalDomain: text('official_portal_domain').notNull(),
  imageUrl: text('image_url').notNull(),
  isFeatured: boolean('is_featured').notNull().default(false),
  feeSummaryBn: text('fee_summary_bn').notNull().default(''),
  feeSummaryEn: text('fee_summary_en').notNull().default(''),
  processingTimeBn: text('processing_time_bn').notNull().default(''),
  processingTimeEn: text('processing_time_en').notNull().default(''),
  helpline: text('helpline').notNull().default(''),
  requiredDocsBn: jsonb('required_docs_bn').$type<string[]>().notNull().default([]),
  requiredDocsEn: jsonb('required_docs_en').$type<string[]>().notNull().default([]),
  stepsBn: jsonb('steps_bn').$type<string[]>().notNull().default([]),
  stepsEn: jsonb('steps_en').$type<string[]>().notNull().default([]),
  tipsBn: jsonb('tips_bn').$type<string[]>().notNull().default([]),
  tipsEn: jsonb('tips_en').$type<string[]>().notNull().default([]),
  faqsBn: jsonb('faqs_bn').$type<{ q: string; a: string }[]>().notNull().default([]),
  faqsEn: jsonb('faqs_en').$type<{ q: string; a: string }[]>().notNull().default([]),
  lastVerifiedAt: text('last_verified_at').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 17. Phase 4 Group 4 — Knowledge & Evergreen Guides Platform
export const portalGuides = pgTable('portal_guides', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  titleBn: text('title_bn').notNull(),
  titleEn: text('title_en').notNull(),
  excerptBn: text('excerpt_bn').notNull(),
  excerptEn: text('excerpt_en').notNull(),
  category: text('category').notNull(),
  authorNameBn: text('author_name_bn').notNull().default('এখানেই এডিটোরিয়াল ডেস্ক'),
  authorNameEn: text('author_name_en').notNull().default('Akhanei.Com Editorial Desk'),
  coverImage: text('cover_image').notNull(),
  readMinutes: integer('read_minutes').notNull().default(5),
  isFeatured: boolean('is_featured').notNull().default(false),
  isEvergreen: boolean('is_evergreen').notNull().default(true),
  tagsBn: jsonb('tags_bn').$type<string[]>().notNull().default([]),
  tagsEn: jsonb('tags_en').$type<string[]>().notNull().default([]),
  keyTakeawaysBn: jsonb('key_takeaways_bn').$type<string[]>().notNull().default([]),
  keyTakeawaysEn: jsonb('key_takeaways_en').$type<string[]>().notNull().default([]),
  sectionsBn: jsonb('sections_bn').$type<{ heading: string; body: string; bullets?: string[] }[]>().notNull().default([]),
  sectionsEn: jsonb('sections_en').$type<{ heading: string; body: string; bullets?: string[] }[]>().notNull().default([]),
  faqsBn: jsonb('faqs_bn').$type<{ q: string; a: string }[]>().notNull().default([]),
  faqsEn: jsonb('faqs_en').$type<{ q: string; a: string }[]>().notNull().default([]),
  relatedToolSlugs: jsonb('related_tool_slugs').$type<string[]>().notNull().default([]),
  lastUpdatedAt: text('last_updated_at').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 18. Phase 5 — Smart Tool Configs & Verified Outbound/Affiliate Click Telemetry
export const portalSmartToolConfigs = pgTable('portal_smart_tool_configs', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  isEnabled: boolean('is_enabled').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  seoTitleBnOverride: text('seo_title_bn_override'),
  seoTitleEnOverride: text('seo_title_en_override'),
  seoDescBnOverride: text('seo_desc_bn_override'),
  seoDescEnOverride: text('seo_desc_en_override'),
  updatedBy: text('updated_by'),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const portalAnalyticsEvents = pgTable('portal_analytics_events', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  eventType: text('event_type').notNull(), // affiliate_click | deal_outbound | ai_tool_outbound | bd_service_outbound | tool_usage
  module: text('module').notNull(), // deals | ai_tools | bd_services | guides | tools | calculators
  itemId: text('item_id').notNull().default(''),
  itemSlug: text('item_slug').notNull().default(''),
  itemTitle: text('item_title').notNull().default(''),
  targetUrl: text('target_url').notNull().default(''),
  referrerPath: text('referrer_path').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 19. Weekly Education News & Education Job Circulars (Automated Friday 6:00 AM BDT)
export const educationJobPosts = pgTable('education_job_posts', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  postType: text('post_type').notNull(), // 'education_news' | 'job_circular'
  weekKey: text('week_key').notNull(), // e.g. '2026-W50'
  titleBn: text('title_bn').notNull(),
  titleEn: text('title_en').notNull(),
  summaryBn: text('summary_bn').notNull(),
  summaryEn: text('summary_en').notNull(),
  detailsBn: text('details_bn').notNull(),
  detailsEn: text('details_en').notNull(),
  organizationBn: text('organization_bn').notNull(),
  organizationEn: text('organization_en').notNull(),
  category: text('category').notNull(),
  district: text('district').notNull().default('সারা বাংলাদেশ'),
  deadline: text('deadline'),
  vacancyCount: text('vacancy_count'),
  salaryScale: text('salary_scale'),
  eligibilityBn: text('eligibility_bn'),
  eligibilityEn: text('eligibility_en'),
  applyUrl: text('apply_url'),
  sourceUrl: text('source_url'),
  imageUrl: text('image_url').notNull(),
  isFeatured: boolean('is_featured').notNull().default(false),
  isAutoGenerated: boolean('is_auto_generated').notNull().default(true),
  isPublished: boolean('is_published').notNull().default(true),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const scheduledJobRuns = pgTable('scheduled_job_runs', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  jobName: text('job_name').notNull(), // 'weekly_education_jobs_friday_6am'
  weekKey: text('week_key').notNull(),
  triggerSource: text('trigger_source').notNull().default('scheduler'), // 'scheduler' | 'startup_seed' | 'admin_manual'
  status: text('status').notNull().default('completed'), // 'completed' | 'skipped' | 'failed'
  newsCreated: integer('news_created').notNull().default(0),
  jobsCreated: integer('jobs_created').notNull().default(0),
  notes: text('notes'),
  ranAt: timestamp('ran_at').defaultNow().notNull()
}, (table) => [
  uniqueIndex('idx_scheduled_job_runs_unique_completed')
    .on(table.jobName, table.weekKey)
    .where(sql`${table.status} = 'completed'`)
]);

// 20. Authentic Site Visitor, Service Receiver & Download Counter
export const siteVisitorEvents = pgTable('site_visitor_events', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  visitorKey: text('visitor_key').notNull(),
  userUid: text('user_uid'),
  userPhone: text('user_phone'),
  eventType: text('event_type').notNull().default('page_visit'), // page_visit | register | login | free_order | download | location_share
  path: text('path').notNull().default('/'),
  viewName: text('view_name').notNull().default('home'),
  ipHash: text('ip_hash').notNull().default(''),
  ipRegion: text('ip_region'),
  division: text('division'),
  district: text('district'),
  deviceType: text('device_type').notNull().default('desktop'), // mobile | desktop | tablet
  userAgent: text('user_agent').notNull().default(''),
  referrer: text('referrer').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 21. Privacy-Safe User Feedback & Product Improvement Inbox
export const userFeedback = pgTable('user_feedback', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  category: text('category').notNull().default('general'),
  rating: text('rating').notNull().default('helpful'),
  message: text('message').notNull(),
  pagePath: text('page_path').notNull().default('/'),
  viewName: text('view_name').notNull().default('home'),
  userUidHash: text('user_uid_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});


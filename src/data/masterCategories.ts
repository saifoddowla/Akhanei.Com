/**
 * @license
 * Akhanei (এখানেই) — Master Dynamic Categories (New, Used, Rental A-W & Lost & Found)
 */

import type {
  DynamicCategory,
  ListingType,
  ClassifiedCondition,
  LostFoundCategory
} from '../types/index.ts';

export interface MasterSubcategory {
  slug: string;
  nameBn: string;
  nameEn: string;
}

export interface MasterCategoryDef {
  id: string;
  code?: string;
  slug: string;
  listingType: ListingType;
  nameBn: string;
  nameEn: string;
  iconName: string;
  defaultImage: string;
  subcategories: MasterSubcategory[];
}

export interface UsedConditionOption {
  value: ClassifiedCondition;
  labelBn: string;
  labelEn: string;
}

export interface LostFoundCategoryDef {
  id: LostFoundCategory;
  code: string;
  nameBn: string;
  nameEn: string;
  defaultImage: string;
  subcategories: MasterSubcategory[];
}

export const NEW_PRODUCT_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'new_fashion',
    slug: 'fashion-clothing',
    listingType: 'NEW_PRODUCT',
    nameBn: 'ফ্যাশন ও পোশাক',
    nameEn: 'Fashion & Clothing',
    iconName: 'Tag',
    defaultImage: '/assets/images/jamdani_panjabi_combo_1794989747630.jpg',
    subcategories: [
      { slug: 'mens-fashion', nameBn: 'পুরুষদের পোশাক', nameEn: "Men's Clothing" },
      { slug: 'womens-fashion', nameBn: 'নারীদের পোশাক', nameEn: "Women's Fashion" },
      { slug: 'traditional-wear', nameBn: 'পাঞ্জাবি ও শাড়ি', nameEn: 'Traditional Wear' }
    ]
  },
  {
    id: 'new_cosmetics',
    slug: 'cosmetics-beauty',
    listingType: 'NEW_PRODUCT',
    nameBn: 'কসমেটিকস ও বিউটি',
    nameEn: 'Cosmetics & Beauty',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/eid_social_canva_pack_1794989790404.jpg',
    subcategories: [
      { slug: 'skincare', nameBn: 'স্কিনকেয়ার', nameEn: 'Skincare' },
      { slug: 'makeup', nameBn: 'মেকআপ সামগ্রী', nameEn: 'Makeup' }
    ]
  },
  {
    id: 'new_gadgets',
    slug: 'gadgets-accessories',
    listingType: 'NEW_PRODUCT',
    nameBn: 'গ্যাজেটস ও এক্সেসরিজ',
    nameEn: 'Gadgets & Accessories',
    iconName: 'Smartphone',
    defaultImage: '/assets/images/pixel_pro_smartwatch_box_1794989913919.jpg',
    subcategories: [
      { slug: 'smartwatches', nameBn: 'স্মার্টওয়াচ', nameEn: 'Smartwatches' },
      { slug: 'powerbanks', nameBn: 'পাওয়ার ব্যাংক ও চার্জার', nameEn: 'Powerbanks & Chargers' }
    ]
  },
  {
    id: 'new_electronics',
    slug: 'electronics',
    listingType: 'NEW_PRODUCT',
    nameBn: 'ইলেকট্রনিক্স ও মোবাইল',
    nameEn: 'Electronics',
    iconName: 'Laptop',
    defaultImage: '/assets/images/asus_vivobook_new_laptop_1794989915029.jpg',
    subcategories: [
      { slug: 'new-smartphones', nameBn: 'নতুন স্মার্টফোন', nameEn: 'New Smartphones' },
      { slug: 'new-laptops', nameBn: 'নতুন ল্যাপটপ', nameEn: 'New Laptops' }
    ]
  },
  {
    id: 'new_home_kitchen',
    slug: 'home-kitchen',
    listingType: 'NEW_PRODUCT',
    nameBn: 'হোম ও কিচেন',
    nameEn: 'Home & Kitchen',
    iconName: 'Home',
    defaultImage: '/assets/images/walton_inverter_fridge_1794989914464.jpg',
    subcategories: [
      { slug: 'kitchen-appliances', nameBn: 'কিচেন অ্যাপ্লায়েন্স', nameEn: 'Kitchen Appliances' },
      { slug: 'home-appliances', nameBn: 'হোম অ্যাপ্লায়েন্স', nameEn: 'Home Appliances' }
    ]
  },
  {
    id: 'new_furniture',
    slug: 'furniture-new',
    listingType: 'NEW_PRODUCT',
    nameBn: 'নতুন ফার্নিচার',
    nameEn: 'Furniture',
    iconName: 'Sofa',
    defaultImage: '/assets/images/classified_modern_sofa_set_1794560620441.jpg',
    subcategories: [
      { slug: 'living-room', nameBn: 'লিভিং রুম ফার্নিচার', nameEn: 'Living Room Furniture' },
      { slug: 'office-furniture', nameBn: 'অফিস ফার্নিচার', nameEn: 'Office Furniture' }
    ]
  },
  {
    id: 'new_bags_shoes',
    slug: 'bags-shoes',
    listingType: 'NEW_PRODUCT',
    nameBn: 'ব্যাগ ও জুতা',
    nameEn: 'Bags & Shoes',
    iconName: 'Briefcase',
    defaultImage: '/assets/images/dropshipping_warehouse_boxes_1794510853385.jpg',
    subcategories: [
      { slug: 'bags', nameBn: 'ব্যাগ ও ব্যাকপ্যাক', nameEn: 'Bags & Backpacks' },
      { slug: 'shoes', nameBn: 'জুতা ও স্যান্ডেল', nameEn: 'Shoes & Footwear' }
    ]
  },
  {
    id: 'new_lifestyle',
    slug: 'lifestyle',
    listingType: 'NEW_PRODUCT',
    nameBn: 'লাইফস্টাইল ও ঘড়ি',
    nameEn: 'Lifestyle',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/luxury_watch_sunglass_lot_1794989791425.jpg',
    subcategories: [
      { slug: 'watches', nameBn: 'হাতঘড়ি', nameEn: 'Watches' },
      { slug: 'sunglasses', nameBn: 'সানগ্লাস ও এক্সেসরিজ', nameEn: 'Sunglasses & Accessories' }
    ]
  },
  {
    id: 'new_baby_kids',
    slug: 'baby-kids',
    listingType: 'NEW_PRODUCT',
    nameBn: 'বেবি ও কিডস পণ্য',
    nameEn: 'Baby & Kids',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/baby_stroller_chair_1794989748439.jpg',
    subcategories: [
      { slug: 'baby-care', nameBn: 'বেবি কেয়ার ও স্ট্রলার', nameEn: 'Baby Care & Strollers' },
      { slug: 'kids-toys', nameBn: 'বাচ্চাদের খেলনা', nameEn: 'Kids Toys' }
    ]
  },
  {
    id: 'new_sports',
    slug: 'sports-fitness',
    listingType: 'NEW_PRODUCT',
    nameBn: 'খেলাধুলা ও ফিটনেস',
    nameEn: 'Sports & Fitness',
    iconName: 'Flame',
    defaultImage: '/assets/images/cricket_kit_bag_1794989747694.jpg',
    subcategories: [
      { slug: 'sports-gear', nameBn: 'ক্রিকেট ও ফুটবল সামগ্রী', nameEn: 'Cricket & Football Gear' },
      { slug: 'fitness-equipment', nameBn: 'ফিটনেস ও জিম সরঞ্জাম', nameEn: 'Fitness Equipment' }
    ]
  },
  {
    id: 'new_agriculture',
    slug: 'agriculture-new',
    listingType: 'NEW_PRODUCT',
    nameBn: 'কৃষি পণ্য ও উপকরণ',
    nameEn: 'Agriculture',
    iconName: 'Wrench',
    defaultImage: '/assets/images/rooftop_seeds_compost_1794989747826.jpg',
    subcategories: [
      { slug: 'agri-seeds', nameBn: 'বীজ ও সার', nameEn: 'Seeds & Fertilizers' },
      { slug: 'garden-tools', nameBn: 'বাগান ও কৃষি সরঞ্জাম', nameEn: 'Garden & Farm Tools' }
    ]
  },
  {
    id: 'new_tools',
    slug: 'tools-machinery',
    listingType: 'NEW_PRODUCT',
    nameBn: 'টুলস ও মেশিনারি',
    nameEn: 'Tools & Machinery',
    iconName: 'Wrench',
    defaultImage: '/assets/images/cordless_drill_toolkit_1794989749770.jpg',
    subcategories: [
      { slug: 'power-tools', nameBn: 'পাওয়ার টুলস', nameEn: 'Power Tools' },
      { slug: 'industrial-tools', nameBn: 'শিল্প ও ওয়ার্কশপ টুলস', nameEn: 'Industrial Tools' }
    ]
  },
  {
    id: 'new_automotive',
    slug: 'automotive-new',
    listingType: 'NEW_PRODUCT',
    nameBn: 'অটোমোটিভ ও যন্ত্রাংশ',
    nameEn: 'Automotive',
    iconName: 'Car',
    defaultImage: '/assets/images/verified_sedan_dhaka_1794510852874.jpg',
    subcategories: [
      { slug: 'car-accessories', nameBn: 'গাড়ির এক্সেসরিজ', nameEn: 'Car Accessories' },
      { slug: 'bike-parts', nameBn: 'বাইক হেলমেট ও পার্টস', nameEn: 'Bike Helmets & Parts' }
    ]
  },
  {
    id: 'new_other',
    slug: 'other-new-products',
    listingType: 'NEW_PRODUCT',
    nameBn: 'অন্যান্য নতুন পণ্য',
    nameEn: 'Other Products',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/wholesale_gadget_stock_lot_1794989913134.jpg',
    subcategories: [
      { slug: 'office-supplies', nameBn: 'অফিস ও স্টেশনারি', nameEn: 'Office Supplies' },
      { slug: 'gift-items', nameBn: 'উপহার সামগ্রী', nameEn: 'Gift Items' }
    ]
  }
];

export const USED_PRODUCT_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'used_electronics',
    slug: 'used-electronics-technology',
    listingType: 'USED_PRODUCT',
    nameBn: 'ইলেকট্রনিক্স ও প্রযুক্তি',
    nameEn: 'Electronics & Technology',
    iconName: 'Laptop',
    defaultImage: '/assets/images/used_laptop_smartphone_1794510852197.jpg',
    subcategories: [
      { slug: 'used-laptops', nameBn: 'পুরাতন ল্যাপটপ ও ডেস্কটপ', nameEn: 'Used Laptops & PCs' },
      { slug: 'used-mobiles', nameBn: 'পুরাতন স্মার্টফোন ও ট্যাব', nameEn: 'Used Phones & Tablets' },
      { slug: 'used-cameras', nameBn: 'পুরাতন ক্যামেরা ও লেন্স', nameEn: 'Used Cameras & Lenses' },
      { slug: 'used-fridges', nameBn: 'পুরাতন ফ্রিজ ও ডিপ ফ্রিজ', nameEn: 'Used Refrigerators' },
      { slug: 'used-ac', nameBn: 'পুরাতন এসি ও এয়ার কুলার', nameEn: 'Used Air Conditioners' }
    ]
  },
  {
    id: 'used_vehicles',
    slug: 'used-vehicles',
    listingType: 'USED_PRODUCT',
    nameBn: 'পুরাতন গাড়ি ও যানবাহন',
    nameEn: 'Vehicles',
    iconName: 'Car',
    defaultImage: '/assets/images/classified_suv_honda_vezel_1794560618333.jpg',
    subcategories: [
      { slug: 'used-cars', nameBn: 'পুরাতন প্রাইভেট কার ও এসইউভি', nameEn: 'Used Cars & SUVs' },
      { slug: 'used-motorcycles', nameBn: 'পুরাতন মোটরসাইকেল', nameEn: 'Used Motorcycles' },
      { slug: 'used-bicycles', nameBn: 'পুরাতন বাইসাইকেল', nameEn: 'Used Bicycles' },
      { slug: 'used-agri-vehicles', nameBn: 'পুরাতন ট্রাক্টর ও কৃষি যানবাহন', nameEn: 'Used Tractors & Agri Vehicles' }
    ]
  },
  {
    id: 'used_furniture',
    slug: 'used-furniture-home',
    listingType: 'USED_PRODUCT',
    nameBn: 'পুরাতন ফার্নিচার ও ঘর',
    nameEn: 'Furniture & Home',
    iconName: 'Sofa',
    defaultImage: '/assets/images/teak_furniture_dhaka_1794512638614.jpg',
    subcategories: [
      { slug: 'used-sofas', nameBn: 'পুরাতন সোফা ও ডাইনিং টেবিল', nameEn: 'Used Sofas & Dining' },
      { slug: 'used-beds', nameBn: 'পুরাতন খাট, আলমারি ও ওয়ার্ডরোব', nameEn: 'Used Beds & Wardrobes' },
      { slug: 'used-office-desks', nameBn: 'পুরাতন অফিস ডেস্ক ও চেয়ার', nameEn: 'Used Office Desks' }
    ]
  },
  {
    id: 'used_fashion',
    slug: 'used-fashion-lifestyle',
    listingType: 'USED_PRODUCT',
    nameBn: 'ব্যবহৃত পোশাক ও লাইফস্টাইল',
    nameEn: 'Fashion & Lifestyle',
    iconName: 'Tag',
    defaultImage: '/assets/images/bridal_lehenga_sherwani_suit_1794989943220.jpg',
    subcategories: [
      { slug: 'used-wedding-clothes', nameBn: 'ব্যবহৃত বিয়ের পোশাক ও লেহেঙ্গা', nameEn: 'Used Wedding Attire' },
      { slug: 'used-watches', nameBn: 'ব্যবহৃত ঘড়ি ও ব্যাগ', nameEn: 'Used Watches & Bags' }
    ]
  },
  {
    id: 'used_agriculture',
    slug: 'used-agriculture-machinery',
    listingType: 'USED_PRODUCT',
    nameBn: 'পুরাতন কৃষি ও শিল্প যন্ত্রপাতি',
    nameEn: 'Agriculture & Machinery',
    iconName: 'Wrench',
    defaultImage: '/assets/images/sonalika_tractor_rotavator_1794989915078.jpg',
    subcategories: [
      { slug: 'used-pumps', nameBn: 'পুরাতন সেচ পাম্প ও জেনারেটর', nameEn: 'Used Pumps & Generators' },
      { slug: 'used-harvesters', nameBn: 'পুরাতন হার্ভেস্টার ও থ্রেশার', nameEn: 'Used Harvesters & Threshers' }
    ]
  },
  {
    id: 'used_education_other',
    slug: 'used-education-other',
    listingType: 'USED_PRODUCT',
    nameBn: 'শিক্ষা সামগ্রী ও অন্যান্য',
    nameEn: 'Education & Other',
    iconName: 'BookOpen',
    defaultImage: '/assets/images/bcs_books_stack_1794989749869.jpg',
    subcategories: [
      { slug: 'used-books', nameBn: 'পুরাতন বই ও একাডেমিক সেট', nameEn: 'Used Books & Guides' },
      { slug: 'used-musical-instruments', nameBn: 'পুরাতন বাদ্যযন্ত্র (গিটার/কিবোর্ড)', nameEn: 'Used Musical Instruments' }
    ]
  }
];

export const USED_CONDITION_OPTIONS: UsedConditionOption[] = [
  { value: 'new', labelBn: 'একদম নতুন', labelEn: 'Brand New' },
  { value: 'like_new', labelBn: 'নতুনের মতো', labelEn: 'Like New' },
  { value: 'excellent', labelBn: 'খুব ভালো', labelEn: 'Excellent' },
  { value: 'good', labelBn: 'ভালো', labelEn: 'Good' },
  { value: 'fair', labelBn: 'মোটামুটি', labelEn: 'Fair' },
  { value: 'needs_repair', labelBn: 'মেরামত প্রয়োজন', labelEn: 'Needs Repair' },
  { value: 'reconditioned', labelBn: 'রিকন্ডিশন্ড', labelEn: 'Reconditioned' },
  { value: 'used', labelBn: 'পুরাতন / ব্যবহৃত', labelEn: 'Used' },
  { value: 'for_parts', labelBn: 'খুচরা যন্ত্রাংশের জন্য', labelEn: 'For Parts' },
  { value: 'na', labelBn: 'প্রপার্টি / সেবা', labelEn: 'Property / Service' }
];

export const MASTER_RENTAL_CATEGORIES: MasterCategoryDef[] = [
  {
    id: 'house_accommodation',
    code: 'A',
    slug: 'rental-housing-accommodation',
    listingType: 'RENTAL',
    nameBn: 'A. বাড়ি, বাসা ও আবাসন',
    nameEn: 'Housing & Accommodation',
    iconName: 'Building2',
    defaultImage: '/assets/images/rental_furnished_room_bd_1794560616248.jpg',
    subcategories: [
      { slug: 'family-flat', nameBn: 'ফ্যামিলি ফ্ল্যাট / বাসা', nameEn: 'Family Flat' },
      { slug: 'bachelor-seat', nameBn: 'ব্যাচেলর রুম / সিট / মেস', nameEn: 'Bachelor Room / Mess' },
      { slug: 'sublet-room', nameBn: 'সাবলেট / ফার্নিশড রুম', nameEn: 'Sublet / Furnished Room' },
      { slug: 'hostel-pg', nameBn: 'হোস্টেল ও স্টুডেন্ট আবাসন', nameEn: 'Hostel & Student Stay' }
    ]
  },
  {
    id: 'land_space_structures',
    code: 'B',
    slug: 'rental-land-space-structures',
    listingType: 'RENTAL',
    nameBn: 'B. জমি, জায়গা ও স্থাপনা',
    nameEn: 'Land, Space & Structures',
    iconName: 'MapPin',
    defaultImage: '/assets/images/purbachal_commercial_land_plot_1794989916699.jpg',
    subcategories: [
      { slug: 'commercial-land', nameBn: 'বাণিজ্যিক জমি', nameEn: 'Commercial Land' },
      { slug: 'pond-rent', nameBn: 'পুকুর', nameEn: 'Pond' },
      { slug: 'fish-enclosure', nameBn: 'মাছের ঘের', nameEn: 'Fish Farm / Gher' },
      { slug: 'garden', nameBn: 'বাগান', nameEn: 'Garden' },
      { slug: 'orchard', nameBn: 'ফলের বাগান', nameEn: 'Fruit Orchard' },
      { slug: 'open-space', nameBn: 'খোলা জায়গা', nameEn: 'Open Space' },
      { slug: 'rooftop', nameBn: 'বাড়ির ছাদ', nameEn: 'Rooftop' },
      { slug: 'rooftop-garden', nameBn: 'ছাদ বাগান', nameEn: 'Rooftop Garden' },
      { slug: 'balcony', nameBn: 'বারান্দা', nameEn: 'Balcony' },
      { slug: 'garage', nameBn: 'গ্যারেজ', nameEn: 'Garage' },
      { slug: 'parking-space', nameBn: 'পার্কিং স্পেস', nameEn: 'Parking Space' },
      { slug: 'event-venue', nameBn: 'অনুষ্ঠান আয়োজনের জায়গা', nameEn: 'Event Space' },
      { slug: 'shooting-location', nameBn: 'শুটিং লোকেশন', nameEn: 'Shooting Location' },
      { slug: 'billboard-space', nameBn: 'বিলবোর্ডের জায়গা', nameEn: 'Billboard Space' },
      { slug: 'exhibition-space', nameBn: 'প্রদর্শনীর স্থান', nameEn: 'Exhibition Space' }
    ]
  },
  {
    id: 'shop_commercial_business',
    code: 'C',
    slug: 'rental-shops-commercial',
    listingType: 'RENTAL',
    nameBn: 'C. দোকান ও ব্যবসায়িক প্রতিষ্ঠান',
    nameEn: 'Shops, Offices & Business',
    iconName: 'Store',
    defaultImage: '/assets/images/rental_retail_shop_market_1794560617103.jpg',
    subcategories: [
      { slug: 'shop-rent', nameBn: 'দোকান', nameEn: 'Shop' },
      { slug: 'showroom', nameBn: 'শোরুম', nameEn: 'Showroom' },
      { slug: 'market-space', nameBn: 'মার্কেট স্পেস', nameEn: 'Market Space' },
      { slug: 'office', nameBn: 'অফিস', nameEn: 'Office' },
      { slug: 'office-room', nameBn: 'অফিস রুম', nameEn: 'Office Room' },
      { slug: 'coworking', nameBn: 'কো-ওয়ার্কিং স্পেস', nameEn: 'Co-working Space' },
      { slug: 'warehouse', nameBn: 'গুদাম / গোডাউন', nameEn: 'Warehouse / Godown' },
      { slug: 'factory', nameBn: 'কারখানা', nameEn: 'Factory' },
      { slug: 'restaurant', nameBn: 'রেস্টুরেন্ট', nameEn: 'Restaurant' },
      { slug: 'hotel', nameBn: 'হোটেল ও রিসোর্ট', nameEn: 'Hotel & Resort' },
      { slug: 'running-business', nameBn: 'চলমান ব্যবসা', nameEn: 'Running Business' },
      { slug: 'community-center', nameBn: 'কমিউনিটি সেন্টার', nameEn: 'Community Center' },
      { slug: 'auditorium', nameBn: 'অডিটোরিয়াম', nameEn: 'Auditorium' },
      { slug: 'conference-hall', nameBn: 'কনফারেন্স হল', nameEn: 'Conference Hall' }
    ]
  },
  {
    id: 'vehicles_transport',
    code: 'D',
    slug: 'rental-vehicles-transport',
    listingType: 'RENTAL',
    nameBn: 'D. গাড়ি ও যানবাহন',
    nameEn: 'Cars & Vehicles',
    iconName: 'Car',
    defaultImage: '/assets/images/rental_bike_microbus_fleet_1794989917093.jpg',
    subcategories: [
      { slug: 'private-car', nameBn: 'প্রাইভেট কার', nameEn: 'Private Car' },
      { slug: 'microbus', nameBn: 'মাইক্রোবাস', nameEn: 'Microbus' },
      { slug: 'bus', nameBn: 'বাস', nameEn: 'Bus' },
      { slug: 'truck', nameBn: 'ট্রাক', nameEn: 'Truck' },
      { slug: 'pickup', nameBn: 'পিকআপ', nameEn: 'Pickup' },
      { slug: 'motorcycle', nameBn: 'মোটরসাইকেল', nameEn: 'Motorcycle' },
      { slug: 'bicycle', nameBn: 'বাইসাইকেল', nameEn: 'Bicycle' },
      { slug: 'cng', nameBn: 'সিএনজি ও অটোরিকশা', nameEn: 'CNG & Auto Rickshaw' },
      { slug: 'boat-trawler-speedboat', nameBn: 'নৌকা, ট্রলার ও স্পিডবোট', nameEn: 'Boat, Trawler & Speedboat' },
      { slug: 'agri-construction-vehicles', nameBn: 'কৃষি ও নির্মাণ যানবাহন', nameEn: 'Agri & Construction Vehicles' }
    ]
  },
  {
    id: 'digital_assets_services',
    code: 'E',
    slug: 'rental-digital-assets',
    listingType: 'RENTAL',
    nameBn: 'E. ডিজিটাল সম্পদ ও অনলাইন সার্ভিস',
    nameEn: 'Digital Assets & Services',
    iconName: 'Globe',
    defaultImage: '/assets/images/rental_website_domain_saas_1794560618557.jpg',
    subcategories: [
      { slug: 'software', nameBn: 'বৈধ সফটওয়্যার ও পিওএস', nameEn: 'Licensed Software' },
      { slug: 'website', nameBn: 'ওয়েবসাইট ও ল্যান্ডিং পেইজ', nameEn: 'Website & Landing Page' },
      { slug: 'domain', nameBn: 'ডোমেইন ভাড়া', nameEn: 'Domain Rental' },
      { slug: 'ecommerce-store', nameBn: 'ই-কমার্স ও অনলাইন স্টোর', nameEn: 'E-Commerce Store' },
      { slug: 'server-hosting', nameBn: 'সার্ভার ও হোস্টিং', nameEn: 'Server & Hosting' },
      { slug: 'digital-tools', nameBn: 'বৈধ ডিজিটাল টুলস ও সাবস্ক্রিপশন', nameEn: 'Licensed Digital Tools' }
    ]
  },
  {
    id: 'livestock_pets_animals',
    code: 'F',
    slug: 'rental-livestock-animals',
    listingType: 'RENTAL',
    nameBn: 'F. পশু-পাখি ও গবাদিপশু',
    nameEn: 'Livestock & Animals',
    iconName: 'PawPrint',
    defaultImage: '/assets/images/rental_livestock_farm_birds_1794560619165.jpg',
    subcategories: [
      { slug: 'cow-buffalo', nameBn: 'গরু ও মহিষ', nameEn: 'Cow & Buffalo' },
      { slug: 'goat-sheep', nameBn: 'ছাগল ও ভেড়া', nameEn: 'Goat & Sheep' },
      { slug: 'horse', nameBn: 'ঘোড়া (টমটম/ইভেন্ট)', nameEn: 'Horse' },
      { slug: 'duck-chicken-pigeon', nameBn: 'হাঁস, মুরগি, কবুতর ও পাখি', nameEn: 'Birds & Poultry' },
      { slug: 'farm-animals', nameBn: 'কৃষিকাজের বৈধ প্রাণী', nameEn: 'Agricultural Working Animals' }
    ]
  },
  {
    id: 'flowers_plants_garden',
    code: 'G',
    slug: 'rental-flowers-plants-garden',
    listingType: 'RENTAL',
    nameBn: 'G. ফুল, গাছপালা ও বাগান সামগ্রী',
    nameEn: 'Flowers, Plants & Garden',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/ceramic_flower_pots_gate_1794989919073.jpg',
    subcategories: [
      { slug: 'flower-fruit-plants', nameBn: 'ফুল, ফল ও ইনডোর প্ল্যান্ট', nameEn: 'Flower, Fruit & Indoor Plants' },
      { slug: 'flower-pots', nameBn: 'ফুলের টব (সিরামিক/প্লাস্টিক/শোপিস)', nameEn: 'Flower Pots' },
      { slug: 'artificial-plants', nameBn: 'কৃত্রিম ফুল ও গাছ', nameEn: 'Artificial Flowers & Trees' },
      { slug: 'garden-fountain-furniture', nameBn: 'বাগানের ফোয়ারা, স্ট্যান্ড ও গার্ডেন ফার্নিচার', nameEn: 'Fountains & Garden Furniture' },
      { slug: 'carpet-grass-nursery', nameBn: 'কার্পেট গ্রাস, নার্সারি ও বাগান যন্ত্রপাতি', nameEn: 'Carpet Grass & Nursery Gear' }
    ]
  },
  {
    id: 'shamiana_pandal_events',
    code: 'H',
    slug: 'rental-shamiana-pandal-events',
    listingType: 'RENTAL',
    nameBn: 'H. সামিয়ানা, প্যান্ডেল ও অনুষ্ঠান',
    nameEn: 'Shamiana, Pandal & Events',
    iconName: 'Home',
    defaultImage: '/assets/images/wedding_pandal_shamiana_stage_1794989917054.jpg',
    subcategories: [
      { slug: 'shamiana-tarpaulin', nameBn: 'সামিয়ানা, ত্রিপল ও প্যান্ডেল', nameEn: 'Shamiana, Tarpaulin & Pandal' },
      { slug: 'stage-backdrop', nameBn: 'মঞ্চ, স্টেজ ও স্টেজ ব্যাকড্রপ', nameEn: 'Stage & Backdrop' },
      { slug: 'chairs-tables-sofa', nameBn: 'চেয়ার, টেবিল, সোফা, ডাইনিং ও বুফে টেবিল', nameEn: 'Chairs, Tables & Sofas' },
      { slug: 'red-carpet-rugs', nameBn: 'লাল গালিচা, কার্পেট, মাদুর, শতরঞ্জি ও জায়নামাজ', nameEn: 'Red Carpet, Carpets & Mats' },
      { slug: 'wedding-birthday-stage', nameBn: 'বিয়ের স্টেজ, জন্মদিন, কনফারেন্স ও মেলা সামগ্রী', nameEn: 'Wedding, Conference & Fair Gear' }
    ]
  },
  {
    id: 'decorator_inauguration',
    code: 'I',
    slug: 'rental-decorator-inauguration',
    listingType: 'RENTAL',
    nameBn: 'I. ডেকোরেটর ও উদ্বোধনী সামগ্রী',
    nameEn: 'Decorator & Inauguration',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/rental_hotel_resort_room_1794560617826.jpg',
    subcategories: [
      { slug: 'flower-arch-gate', nameBn: 'ফুলের গেট, ফিতা কাটা ও উদ্বোধনী সাজসজ্জা', nameEn: 'Flower Arch & Inauguration Gate' },
      { slug: 'lighting-chandeliers', nameBn: 'ঝাড়বাতি ও আলোকসজ্জা', nameEn: 'Lighting & Chandeliers' }
    ]
  },
  {
    id: 'camera_photography',
    code: 'J',
    slug: 'rental-camera-photography',
    listingType: 'RENTAL',
    nameBn: 'J. ক্যামেরা ও ফটোগ্রাফি সরঞ্জাম',
    nameEn: 'Camera & Photography',
    iconName: 'Camera',
    defaultImage: '/assets/images/cinema_camera_gimbal_rent_1794989944093.jpg',
    subcategories: [
      { slug: 'dslr-mirrorless', nameBn: 'ডিএসএলআর, মিররলেস ও সিনেমা ক্যামেরা', nameEn: 'DSLR & Mirrorless Cameras' },
      { slug: 'gimbal-tripod-lights', nameBn: 'জিম্বাল, ট্রাইপড ও স্টুডিও লাইট', nameEn: 'Gimbals, Tripods & Studio Lights' }
    ]
  },
  {
    id: 'home_electronics_appliances',
    code: 'K',
    slug: 'rental-home-electronics',
    listingType: 'RENTAL',
    nameBn: 'K. ঘরোয়া ইলেকট্রনিক্স ও গৃহস্থালি',
    nameEn: 'Home Electronics & Appliances',
    iconName: 'Laptop',
    defaultImage: '/assets/images/home_appliances_fridge_washer_1794989943842.jpg',
    subcategories: [
      { slug: 'fridge-deep-freezer', nameBn: 'ফ্রিজ, ডিপ ফ্রিজ ও ওয়াশিং মেশিন', nameEn: 'Fridge, Deep Freezer & Washer' },
      { slug: 'ac-cooler-tv', nameBn: 'এসি, এয়ার কুলার ও স্মার্ট টিভি', nameEn: 'AC, Cooler & Smart TV' }
    ]
  },
  {
    id: 'clothing_winter_fashion',
    code: 'L',
    slug: 'rental-clothing-fashion',
    listingType: 'RENTAL',
    nameBn: 'L. পোশাক, শীতবস্ত্র ও ফ্যাশন',
    nameEn: 'Clothing, Winterwear & Fashion',
    iconName: 'Tag',
    defaultImage: '/assets/images/wedding_hybrid_sedan_rental_1794989917301.jpg',
    subcategories: [
      { slug: 'wedding-wear', nameBn: 'বিয়ের লেহেঙ্গা, শেরওয়ানি ও ব্লেজার', nameEn: 'Wedding Lehenga & Sherwani' },
      { slug: 'winter-jackets', nameBn: 'ট্যুরিস্ট শীতের জ্যাকেট ও ওভারকোট', nameEn: 'Winter Jackets & Overcoats' }
    ]
  },
  {
    id: 'carpets_interior_decor',
    code: 'M',
    slug: 'rental-carpets-interior',
    listingType: 'RENTAL',
    nameBn: 'M. কার্পেট ও অভ্যন্তরীণ সাজসজ্জা',
    nameEn: 'Carpets & Interior Decor',
    iconName: 'Sofa',
    defaultImage: '/assets/images/classified_flat_living_dhanmondi_1794560621662.jpg',
    subcategories: [
      { slug: 'red-persian-carpet', nameBn: 'লাল গালিচা ও পার্সিয়ান কার্পেট', nameEn: 'Red Carpet & Persian Rugs' },
      { slug: 'interior-props', nameBn: 'ইনডোর সাজসজ্জা ও পর্দা', nameEn: 'Interior Decor & Curtains' }
    ]
  },
  {
    id: 'education_meetings_conferences',
    code: 'N',
    slug: 'rental-education-conferences',
    listingType: 'RENTAL',
    nameBn: 'N. শিক্ষা, সভা ও সম্মেলন',
    nameEn: 'Education & Conferences',
    iconName: 'BookOpen',
    defaultImage: '/assets/images/projector_seminar_setup_1794989750579.jpg',
    subcategories: [
      { slug: 'projector-screen', nameBn: 'প্রজেক্টর ও কনফারেন্স স্ক্রিন', nameEn: 'Projectors & Screens' },
      { slug: 'classroom-furniture', nameBn: 'সেমিনার চেয়ার, হোয়াইটবোর্ড ও পোডিয়াম', nameEn: 'Seminar Chairs & Podium' }
    ]
  },
  {
    id: 'sound_light_entertainment',
    code: 'O',
    slug: 'rental-sound-lights',
    listingType: 'RENTAL',
    nameBn: 'O. সাউন্ড, লাইট ও বিনোদন',
    nameEn: 'Sound, Light & Entertainment',
    iconName: 'Flame',
    defaultImage: '/assets/images/jbl_sound_generator_rent_1794989944537.jpg',
    subcategories: [
      { slug: 'pa-sound-system', nameBn: 'সাউন্ড সিস্টেম ও জেনারেটর', nameEn: 'PA Sound System & Generator' },
      { slug: 'dj-stage-lights', nameBn: 'ডিজে ও স্টেজ লাইটিং', nameEn: 'DJ & Stage Lighting' }
    ]
  },
  {
    id: 'drama_cinema_cultural',
    code: 'P',
    slug: 'rental-drama-cinema',
    listingType: 'RENTAL',
    nameBn: 'P. নাটক, সিনেমা ও সাংস্কৃতিক আয়োজন',
    nameEn: 'Drama, Cinema & Cultural',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/youtube_thumbnail_psd_pack_1794989912652.jpg',
    subcategories: [
      { slug: 'theater-stage-studio', nameBn: 'নাটকের মঞ্চ, লাইট ও প্রপস', nameEn: 'Theater Stage, Lights & Props' },
      { slug: 'cultural-costumes', nameBn: 'নাচ, গান ও সাংস্কৃতিক পোশাক', nameEn: 'Cultural Costumes' }
    ]
  },
  {
    id: 'building_special_parts',
    code: 'Q',
    slug: 'rental-building-parts',
    listingType: 'RENTAL',
    nameBn: 'Q. বাড়ি ও ভবনের বিশেষ অংশ',
    nameEn: 'Special Parts of Buildings',
    iconName: 'Building2',
    defaultImage: '/assets/images/rooftop_pool_fishpond_rent_1794989945001.jpg',
    subcategories: [
      { slug: 'rooftop-lawn-pool', nameBn: 'সুইমিং-পুল, লন ও রুফটপ', nameEn: 'Rooftop, Lawn & Pool' },
      { slug: 'basement-storage', nameBn: 'বেসমেন্ট ও আন্ডারগ্রাউন্ড স্টোরেজ', nameEn: 'Basement Storage' }
    ]
  },
  {
    id: 'agri_farm_rural',
    code: 'R',
    slug: 'rental-agriculture-farm',
    listingType: 'RENTAL',
    nameBn: 'R. কৃষি, খামার ও গ্রামীণ সরঞ্জাম',
    nameEn: 'Agriculture & Farm Equipment',
    iconName: 'Wrench',
    defaultImage: '/assets/images/power_tiller_farm_1794989749943.jpg',
    subcategories: [
      { slug: 'tractor-power-tiller', nameBn: 'ট্রাক্টর ও পাওয়ার টিলার', nameEn: 'Tractor & Power Tiller' },
      { slug: 'irrigation-pump-harvester', nameBn: 'সেচ পাম্প ও ধান কাটার মেশিন', nameEn: 'Irrigation Pump & Harvester' }
    ]
  },
  {
    id: 'construction_industrial',
    code: 'S',
    slug: 'rental-construction-industrial',
    listingType: 'RENTAL',
    nameBn: 'S. নির্মাণ ও শিল্পকারখানার সরঞ্জাম',
    nameEn: 'Construction & Industrial',
    iconName: 'Wrench',
    defaultImage: '/assets/images/concrete_mixer_site_1794989750265.jpg',
    subcategories: [
      { slug: 'mixer-vibrator-drill', nameBn: 'মিক্সার মেশিন, ভাইব্রেটর ও হ্যামার ড্রিল', nameEn: 'Concrete Mixer & Drills' },
      { slug: 'scaffolding-generator', nameBn: 'স্ক্যাফোল্ডিং ও ইন্ডাস্ট্রিয়াল জেনারেটর', nameEn: 'Scaffolding & Generators' }
    ]
  },
  {
    id: 'sports_leisure',
    code: 'T',
    slug: 'rental-sports-leisure',
    listingType: 'RENTAL',
    nameBn: 'T. খেলাধুলা, বিনোদন ও অবসর',
    nameEn: 'Sports & Leisure',
    iconName: 'Flame',
    defaultImage: '/assets/images/treadmill_home_gym_1794989752832.jpg',
    subcategories: [
      { slug: 'gym-treadmill', nameBn: 'ট্রেডমিল ও হোম জিম সামগ্রী', nameEn: 'Treadmill & Home Gym' },
      { slug: 'camping-turf-gear', nameBn: 'ক্যাম্পিং তাঁবু ও খেলাধুলার সরঞ্জাম', nameEn: 'Camping Tents & Sports Gear' }
    ]
  },
  {
    id: 'travel_temporary_medical',
    code: 'U',
    slug: 'rental-travel-temporary',
    listingType: 'RENTAL',
    nameBn: 'U. ভ্রমণ ও অস্থায়ী ব্যবহার',
    nameEn: 'Travel & Temporary Support',
    iconName: 'Briefcase',
    defaultImage: '/assets/images/oxygen_concentrator_medical_1794989751993.jpg',
    subcategories: [
      { slug: 'wheelchair-oxygen-medical', nameBn: 'অক্সিজেন কনসেনট্রেটর ও হুইলচেয়ার', nameEn: 'Oxygen Concentrator & Wheelchair' },
      { slug: 'luggage-travel-gear', nameBn: 'ট্রাভেল ব্যাগ ও লাগেজ', nameEn: 'Travel Bags & Luggage' }
    ]
  },
  {
    id: 'exhibitions_art_galleries',
    code: 'V',
    slug: 'rental-exhibitions-art',
    listingType: 'RENTAL',
    nameBn: 'V. প্রদর্শনী, শিল্পকর্ম ও সংগ্রহশালা',
    nameEn: 'Exhibitions, Art & Collectibles',
    iconName: 'Palette',
    defaultImage: '/assets/images/art_gallery_paintings_studio_1794989945168.jpg',
    subcategories: [
      { slug: 'paintings-sculptures', nameBn: 'পেইন্টিংস, ভাস্কর্য ও আর্ট স্টল', nameEn: 'Paintings & Art Gallery Stalls' },
      { slug: 'antique-display', nameBn: 'অ্যান্টিক ফার্নিচার ও পণ্য প্রদর্শন স্ট্যান্ড', nameEn: 'Antiques & Display Stands' }
    ]
  },
  {
    id: 'other_legal_rentals',
    code: 'W',
    slug: 'rental-other-items',
    listingType: 'RENTAL',
    nameBn: 'W. অন্যান্য ভাড়াযোগ্য সামগ্রী',
    nameEn: 'Other Rentable Items',
    iconName: 'Sparkles',
    defaultImage: '/assets/images/rental_warehouse_storage_bd_1794560616530.jpg',
    subcategories: [
      { slug: 'catering-cooking', nameBn: 'বড় হাঁড়ি, ক্যাটারিং ও খাবার পরিবেশন সামগ্রী', nameEn: 'Catering & Cooking Gear' },
      { slug: 'mobile-toilet-cabin', nameBn: 'অস্থায়ী টয়লেট, পোর্টেবল কেবিন ও পানির ট্যাংক', nameEn: 'Portable Cabins & Tanks' },
      { slug: 'security-safety-gear', nameBn: 'নিরাপত্তা গেট, মেটাল ডিটেক্টর, ব্যারিকেড ও জরুরি লাইট', nameEn: 'Security & Fire Safety Gear' },
      { slug: 'umbrella-ladder-misc', nameBn: 'ছাতা, রেইনকোট, মই ও অন্যান্য বৈধ সামগ্রী', nameEn: 'Umbrella, Ladder & Misc' }
    ]
  }
];

export const LOST_FOUND_CATEGORIES: LostFoundCategoryDef[] = [
  {
    id: 'documents',
    code: 'A',
    nameBn: 'গুরুত্বপূর্ণ কাগজপত্র',
    nameEn: 'Important Documents',
    defaultImage: '/assets/images/bangladesh_green_passport_1794989945891.jpg',
    subcategories: [
      { slug: 'nid', nameBn: 'জাতীয় পরিচয়পত্র (NID)', nameEn: 'National ID' },
      { slug: 'birth-cert', nameBn: 'জন্ম নিবন্ধন', nameEn: 'Birth Certificate' },
      { slug: 'passport', nameBn: 'পাসপোর্ট', nameEn: 'Passport' },
      { slug: 'driving-license', nameBn: 'ড্রাইভিং লাইসেন্স', nameEn: 'Driving License' },
      { slug: 'edu-certificate', nameBn: 'শিক্ষাগত সনদ, মার্কশিট ও প্রবেশপত্র', nameEn: 'Educational Certificates' },
      { slug: 'office-id', nameBn: 'অফিস আইডি কার্ড ও অন্যান্য কাগজপত্র', nameEn: 'Office ID & Other Papers' }
    ]
  },
  {
    id: 'valuables',
    code: 'B',
    nameBn: 'টাকা ও মূল্যবান সামগ্রী',
    nameEn: 'Money & Valuables',
    defaultImage: '/assets/images/black_wallet_bank_cards_1794989946142.jpg',
    subcategories: [
      { slug: 'cash-wallet', nameBn: 'নগদ টাকা, মানিব্যাগ, পার্স ও ব্যাগ', nameEn: 'Cash, Wallet, Purse & Bag' },
      { slug: 'gold-silver', nameBn: 'স্বর্ণালংকার ও রুপার অলংকার', nameEn: 'Gold & Silver Jewelry' },
      { slug: 'watch-keys', nameBn: 'ঘড়ি, চাবি ও অন্যান্য মূল্যবান সামগ্রী', nameEn: 'Watch, Keys & Valuables' }
    ]
  },
  {
    id: 'electronics',
    code: 'C',
    nameBn: 'ইলেকট্রনিক্স',
    nameEn: 'Electronics',
    defaultImage: '/assets/images/lost_navy_android_phone_1794989950207.jpg',
    subcategories: [
      { slug: 'mobile-smartphone', nameBn: 'মোবাইল ফোন / স্মার্টফোন', nameEn: 'Mobile / Smartphone' },
      { slug: 'laptop-tab', nameBn: 'ল্যাপটপ ও ট্যাব', nameEn: 'Laptop & Tablet' },
      { slug: 'camera-headphone', nameBn: 'ক্যামেরা, হেডফোন ও অন্যান্য', nameEn: 'Camera & Headphones' }
    ]
  },
  {
    id: 'vehicles',
    code: 'D',
    nameBn: 'যানবাহন ও যাতায়াত',
    nameEn: 'Vehicles & Transport',
    defaultImage: '/assets/images/motorcycle_key_black_ring_1794989949015.jpg',
    subcategories: [
      { slug: 'bicycle-motorcycle', nameBn: 'সাইকেল ও মোটরসাইকেল', nameEn: 'Bicycle & Motorcycle' },
      { slug: 'vehicle-docs-keys', nameBn: 'গাড়ির/বাইকের কাগজপত্র ও চাবি', nameEn: 'Vehicle Documents & Keys' }
    ]
  },
  {
    id: 'pets',
    code: 'E',
    nameBn: 'পোষা প্রাণী ও জীবজন্তু',
    nameEn: 'Pets & Animals',
    defaultImage: '/assets/images/white_persian_cat_collar_1794989947758.jpg',
    subcategories: [
      { slug: 'cat-dog', nameBn: 'কুকুর ও বিড়াল', nameEn: 'Dog & Cat' },
      { slug: 'bird-pigeon', nameBn: 'পাখি ও কবুতর', nameEn: 'Birds & Pigeons' },
      { slug: 'cow-goat', nameBn: 'গরু, ছাগল ও অন্যান্য প্রাণী', nameEn: 'Cow, Goat & Others' }
    ]
  },
  {
    id: 'personal',
    code: 'F',
    nameBn: 'ব্যক্তিগত সামগ্রী',
    nameEn: 'Personal Items',
    defaultImage: '/assets/images/grey_laptop_backpack_charger_1794989948344.jpg',
    subcategories: [
      { slug: 'clothes-shoes-glasses', nameBn: 'পোশাক, জুতা, চশমা ও ছাতা', nameEn: 'Clothes, Shoes, Glasses & Umbrella' },
      { slug: 'books-sports', nameBn: 'বই, ব্যাগ ও খেলাধুলার সামগ্রী', nameEn: 'Books, Bags & Sports Items' }
    ]
  },
  {
    id: 'other',
    code: 'G',
    nameBn: 'অন্যান্য হারানো/প্রাপ্তি',
    nameEn: 'Other Items',
    defaultImage: '/assets/images/brown_deed_envelope_file_1794989948772.jpg',
    subcategories: [
      { slug: 'deeds-office-religious', nameBn: 'গুরুত্বপূর্ণ দলিল, অফিস, শিক্ষা ও ধর্মীয় সামগ্রী', nameEn: 'Deeds, Office, Edu & Religious Items' }
    ]
  }
];

export function buildInitialDynamicCategories(): DynamicCategory[] {
  return [...NEW_PRODUCT_CATEGORIES, ...USED_PRODUCT_CATEGORIES, ...MASTER_RENTAL_CATEGORIES].map((c, idx) => ({
    id: `cat_${c.id}`,
    slug: c.slug,
    parentSlug: null,
    listingType: c.listingType,
    nameBn: c.nameBn,
    nameEn: c.nameEn,
    iconName: c.iconName,
    imageUrl: c.defaultImage,
    sortOrder: idx + 1,
    isActive: true,
    customFields: [],
    pricingMethods:
      c.listingType === 'RENTAL'
        ? ['fixed', 'negotiable', 'expected_price', 'contact_for_price', 'free']
        : ['fixed', 'negotiable'],
    subcategories: c.subcategories
  }));
}

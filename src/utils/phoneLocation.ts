/**
 * @license
 * Akhanei.Com — Bangladesh Mobile Number Normalization, MNO Prefix Intelligence & Consent Location Matcher
 * Truthful, lawful lookup: carrier prefix lookup + optional browser/user-consent district & IP-header region.
 */

import crypto from 'crypto';
import type { Request } from 'express';

export interface CarrierPrefixInfo {
  operator: string;
  prefix: string;
  mnpCaveat: string;
}

export interface BdDistrictCoord {
  division: string;
  district: string;
  lat: number;
  lng: number;
}

// Representative headquarters coordinates of Bangladesh's 64 districts for optional consent-based matching
export const BD_DISTRICT_COORDS: BdDistrictCoord[] = [
  { division: 'Dhaka', district: 'Dhaka', lat: 23.8103, lng: 90.4125 },
  { division: 'Dhaka', district: 'Gazipur', lat: 23.9999, lng: 90.4203 },
  { division: 'Dhaka', district: 'Narayanganj', lat: 23.6238, lng: 90.5 },
  { division: 'Dhaka', district: 'Narsingdi', lat: 23.9322, lng: 90.7154 },
  { division: 'Dhaka', district: 'Tangail', lat: 24.2513, lng: 89.9167 },
  { division: 'Dhaka', district: 'Kishoreganj', lat: 24.4449, lng: 90.7766 },
  { division: 'Dhaka', district: 'Manikganj', lat: 23.8644, lng: 90.0047 },
  { division: 'Dhaka', district: 'Munshiganj', lat: 23.5422, lng: 90.5305 },
  { division: 'Dhaka', district: 'Faridpur', lat: 23.6071, lng: 89.8429 },
  { division: 'Dhaka', district: 'Gopalganj', lat: 23.0051, lng: 89.8266 },
  { division: 'Dhaka', district: 'Madaripur', lat: 23.1641, lng: 90.1897 },
  { division: 'Dhaka', district: 'Rajbari', lat: 23.7574, lng: 89.6445 },
  { division: 'Dhaka', district: 'Shariatpur', lat: 23.2423, lng: 90.4348 },
  { division: 'Chattogram', district: 'Chattogram', lat: 22.3569, lng: 91.7832 },
  { division: 'Chattogram', district: "Cox's Bazar", lat: 21.4272, lng: 92.0058 },
  { division: 'Chattogram', district: 'Cumilla', lat: 23.4607, lng: 91.1809 },
  { division: 'Chattogram', district: 'Brahmanbaria', lat: 23.9571, lng: 91.1119 },
  { division: 'Chattogram', district: 'Chandpur', lat: 23.2333, lng: 90.6713 },
  { division: 'Chattogram', district: 'Feni', lat: 23.0159, lng: 91.3976 },
  { division: 'Chattogram', district: 'Lakshmipur', lat: 22.9425, lng: 90.8412 },
  { division: 'Chattogram', district: 'Noakhali', lat: 22.8696, lng: 91.0994 },
  { division: 'Chattogram', district: 'Rangamati', lat: 22.7324, lng: 92.2985 },
  { division: 'Chattogram', district: 'Khagrachhari', lat: 23.1193, lng: 91.9847 },
  { division: 'Chattogram', district: 'Bandarban', lat: 22.1953, lng: 92.2184 },
  { division: 'Rajshahi', district: 'Rajshahi', lat: 24.3745, lng: 88.6042 },
  { division: 'Rajshahi', district: 'Bogura', lat: 24.8465, lng: 89.3773 },
  { division: 'Rajshahi', district: 'Pabna', lat: 24.0063, lng: 89.2372 },
  { division: 'Rajshahi', district: 'Sirajganj', lat: 24.4534, lng: 89.7007 },
  { division: 'Rajshahi', district: 'Naogaon', lat: 24.7936, lng: 88.9318 },
  { division: 'Rajshahi', district: 'Natore', lat: 24.4206, lng: 89.0003 },
  { division: 'Rajshahi', district: 'Chapainawabganj', lat: 24.5965, lng: 88.2775 },
  { division: 'Rajshahi', district: 'Joypurhat', lat: 25.0968, lng: 89.0227 },
  { division: 'Khulna', district: 'Khulna', lat: 22.8456, lng: 89.5403 },
  { division: 'Khulna', district: 'Jashore', lat: 23.1664, lng: 89.2081 },
  { division: 'Khulna', district: 'Satkhira', lat: 22.7185, lng: 89.0705 },
  { division: 'Khulna', district: 'Bagerhat', lat: 22.6516, lng: 89.7859 },
  { division: 'Khulna', district: 'Kushtia', lat: 23.9013, lng: 89.1205 },
  { division: 'Khulna', district: 'Jhenaidah', lat: 23.5448, lng: 89.1539 },
  { division: 'Khulna', district: 'Chuadanga', lat: 23.6402, lng: 88.8418 },
  { division: 'Khulna', district: 'Magura', lat: 23.4873, lng: 89.4199 },
  { division: 'Khulna', district: 'Meherpur', lat: 23.7622, lng: 88.6318 },
  { division: 'Khulna', district: 'Narail', lat: 23.1725, lng: 89.5127 },
  { division: 'Barishal', district: 'Barishal', lat: 22.701, lng: 90.3535 },
  { division: 'Barishal', district: 'Patuakhali', lat: 22.3596, lng: 90.3299 },
  { division: 'Barishal', district: 'Bhola', lat: 22.6859, lng: 90.6482 },
  { division: 'Barishal', district: 'Pirojpur', lat: 22.5841, lng: 89.972 },
  { division: 'Barishal', district: 'Jhalokathi', lat: 22.6406, lng: 90.1987 },
  { division: 'Barishal', district: 'Barguna', lat: 22.1592, lng: 90.112 },
  { division: 'Sylhet', district: 'Sylhet', lat: 24.8949, lng: 91.8687 },
  { division: 'Sylhet', district: 'Moulvibazar', lat: 24.4829, lng: 91.7774 },
  { division: 'Sylhet', district: 'Habiganj', lat: 24.3749, lng: 91.4155 },
  { division: 'Sylhet', district: 'Sunamganj', lat: 25.0658, lng: 91.395 },
  { division: 'Rangpur', district: 'Rangpur', lat: 25.7439, lng: 89.2752 },
  { division: 'Rangpur', district: 'Dinajpur', lat: 25.6279, lng: 88.6332 },
  { division: 'Rangpur', district: 'Gaibandha', lat: 25.3288, lng: 89.5281 },
  { division: 'Rangpur', district: 'Kurigram', lat: 25.8054, lng: 89.6362 },
  { division: 'Rangpur', district: 'Lalmonirhat', lat: 25.9923, lng: 89.2847 },
  { division: 'Rangpur', district: 'Nilphamari', lat: 25.9318, lng: 88.856 },
  { division: 'Rangpur', district: 'Panchagarh', lat: 26.3411, lng: 88.5542 },
  { division: 'Rangpur', district: 'Thakurgaon', lat: 26.0337, lng: 88.4617 },
  { division: 'Mymensingh', district: 'Mymensingh', lat: 24.7471, lng: 90.4203 },
  { division: 'Mymensingh', district: 'Jamalpur', lat: 24.9375, lng: 89.9378 },
  { division: 'Mymensingh', district: 'Netrokona', lat: 24.8709, lng: 90.7279 },
  { division: 'Mymensingh', district: 'Sherpur', lat: 25.0205, lng: 90.0153 }
];

export function normalizeBdPhone(raw: string): string {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (digits.startsWith('880') && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith('00880') && digits.length === 15) {
    return `0${digits.slice(5)}`;
  }
  if (digits.length === 10 && digits.startsWith('1')) {
    return `0${digits}`;
  }
  return digits;
}

export function isValidBdMobile(phone: string): boolean {
  const norm = normalizeBdPhone(phone);
  return /^01[3-9]\d{8}$/.test(norm);
}

export function identifyBdCarrier(rawPhone: string): CarrierPrefixInfo {
  const norm = normalizeBdPhone(rawPhone);
  const prefix = norm.slice(0, 3);
  const caveat = 'বাংলাদেশে MNP (Mobile Number Portability) চালু থাকায় মূল সিম অপারেটর পরিবর্তিত হতে পারে।';
  switch (prefix) {
    case '017':
    case '013':
      return { operator: 'Grameenphone (GP)', prefix, mnpCaveat: caveat };
    case '018':
      return { operator: 'Robi Axiata', prefix, mnpCaveat: caveat };
    case '016':
      return { operator: 'Airtel (Robi Network)', prefix, mnpCaveat: caveat };
    case '019':
    case '014':
      return { operator: 'Banglalink', prefix, mnpCaveat: caveat };
    case '015':
      return { operator: 'Teletalk Bangladesh', prefix, mnpCaveat: caveat };
    default:
      return { operator: 'অজানা / আন্তর্জাতিক নম্বর', prefix: prefix || 'N/A', mnpCaveat: caveat };
  }
}

export function matchClosestBdDistrict(lat: number, lng: number): BdDistrictCoord {
  let best = BD_DISTRICT_COORDS[0];
  let bestDistSq = Infinity;
  for (const item of BD_DISTRICT_COORDS) {
    const dLat = lat - item.lat;
    const dLng = lng - item.lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = item;
    }
  }
  return best;
}

export function extractClientIpAndRegion(req: Request): {
  ipHash: string;
  ipRegion: string | null;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  userAgent: string;
} {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0]?.trim();
  const rawIp = forwarded || req.ip || req.socket?.remoteAddress || 'unknown';
  const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 16);

  const cityHeader =
    String(req.headers['x-appengine-city'] || req.headers['cf-ipcity'] || req.headers['x-vercel-ip-city'] || '').trim();
  const regionHeader =
    String(req.headers['x-appengine-region'] || req.headers['x-vercel-ip-country-region'] || '').trim();
  const countryHeader =
    String(req.headers['x-appengine-country'] || req.headers['cf-ipcountry'] || req.headers['x-vercel-ip-country'] || '').trim();

  const parts = [cityHeader, regionHeader, countryHeader].filter(Boolean);
  const ipRegion = parts.length > 0 ? parts.join(', ') : null;

  const ua = String(req.headers['user-agent'] || '');
  const lowerUa = ua.toLowerCase();
  const deviceType: 'mobile' | 'tablet' | 'desktop' =
    lowerUa.includes('ipad') || lowerUa.includes('tablet')
      ? 'tablet'
      : lowerUa.includes('mobile') || lowerUa.includes('android') || lowerUa.includes('iphone')
      ? 'mobile'
      : 'desktop';

  return { ipHash, ipRegion, deviceType, userAgent: ua.slice(0, 300) };
}

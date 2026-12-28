import crypto from 'node:crypto';
import type { AppStore, ModelSpecs } from '../shared/types.js';

export function hashPassword(password: string, existingSalt?: string) {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function emptySpecs(colours = ''): ModelSpecs {
  return {
    batteryType: '',
    batteryCapacity: '',
    rangeKm: '',
    chargingTimeHours: '',
    motorPowerW: '',
    seats: '',
    payloadKg: '',
    maxSpeedKmh: '',
    colours,
    warranty: '',
  };
}

export function createSeedStore(): AppStore {
  const now = new Date().toISOString();
  const adminEmail = process.env.CLAUSE_ADMIN_EMAIL || 'admin@clausemotors.local';
  const adminPassword = process.env.CLAUSE_ADMIN_PASSWORD || 'ClauseAdmin@2026';
  const { hash, salt } = hashPassword(adminPassword);

  return {
    version: 2,
    admin: {
      email: adminEmail,
      name: 'Tayab Ali Laskar (Dealer Admin)',
      passwordHash: hash,
      passwordSalt: salt,
    },
    settings: {
      companyName: 'CLAUSE Electric Rickshaw',
      shortName: 'CLAUSE',
      tagline: 'Electric Rickshaws · Kulpi, West Bengal',
      heroHeadline: 'The Future of Urban Ride',
      heroSupportingLine: 'CLAUSE Electric Rickshaw',
      heroDescription:
        'Explore the six-model CLAUSE electric rickshaw range with transparent showroom price ranges and clear vehicle photography. Call or message our Kulpi showroom directly when you are ready to visit.',
      featuredModelId: 'mdl_asi016',
      aboutHeading: 'Built for everyday routes. Sold with direct local support.',
      aboutBody:
        'CLAUSE Electric Rickshaw serves drivers, families, and fleet buyers across Kulpi and South 24 Parganas, West Bengal. Compare models side by side online, review confirmed specifications, and speak straight to our showroom team to check current stock and complete your purchase.',
      aboutHighlights: [
        'Six distinct e-rickshaw models priced transparently across entry to cabin tiers.',
        'Direct guidance on availability, colours, and technical details before you visit.',
        'Offline dealership purchase in Kulpi with one direct line for calls and WhatsApp.',
      ],
      phoneDisplay: '+91 70472 89488',
      phoneHref: '+917047289488',
      whatsappDigits: '917047289488',
      email: '',
      addressLine: 'Kulpi, South 24 Parganas',
      areaLabel: 'Kulpi, West Bengal 743351',
      workingHours: '',
      directionsVerified: true,
      directionsUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3697.1719712272647!2d88.24352977604612!3d22.081248450797773!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a025903df0bb435%3A0x985d8d390c68fcf!2sMedPlus%20Kulpi%20South%2024%20Parganas!5e0!3m2!1sen!2sin!4v1798447757406!5m2!1sen!2sin',
      mapNote:
        'Showroom area: Kulpi, West Bengal 743351. Call or WhatsApp before travelling to confirm the exact entrance.',
      updatedAt: now,
    },
    models: [
      {
        id: 'mdl_asi016',
        code: 'ASI016',
        name: 'CLAUSE ASI016',
        category: 'E-Rickshaw',
        finish: 'Mint and white',
        status: 'published',
        sortOrder: 1,
        priceMin: 145000,
        priceMax: 155000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'Mint and white finish with roof rack and rear spare wheel cover.',
        description:
          'Finished in mint and white with overhead roof rack, protective canopy, and spare wheel cover. Inspect side, front three-quarter, and rear angles below, then speak with our Kulpi showroom for current stock and technical specifications.',
        images: [
          {
            id: 'img_asi016_card',
            url: '/images/models/asi016/card.webp',
            alt: 'Side profile of CLAUSE ASI016 mint and white electric rickshaw',
            viewLabel: 'Side profile',
          },
          {
            id: 'img_asi016_front',
            url: '/images/models/asi016/cover.webp',
            alt: 'Front three-quarter view of CLAUSE ASI016 mint and white electric rickshaw',
            viewLabel: 'Front 3/4',
          },
          {
            id: 'img_asi016_rear',
            url: '/images/models/asi016/rear.webp',
            alt: 'Rear view of CLAUSE ASI016 mint and white electric rickshaw showing spare wheel cover',
            viewLabel: 'Rear view',
          },
        ],
        specs: emptySpecs('Mint and white'),
        internalNotes: 'Asset Group A. Confirm exact model code and technical sheet.',
        updatedAt: now,
      },
      {
        id: 'mdl_tai989',
        code: 'TAI989',
        name: 'CLAUSE TAI989',
        category: 'E-Rickshaw',
        finish: 'Cream cabin',
        status: 'published',
        sortOrder: 2,
        priceMin: 190000,
        priceMax: 204000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'Enclosed cream cabin design for daily passenger comfort.',
        description:
          'Top-tier enclosed cream cabin model in the CLAUSE range featuring contoured driver seating and weather-shielded side frame. Call or WhatsApp our showroom team for additional angles and confirmed technical details.',
        images: [
          {
            id: 'img_tai989_1',
            url: '/images/models/tai989/card.webp',
            alt: 'Side view of CLAUSE TAI989 cream cabin electric rickshaw',
            viewLabel: 'Side profile',
          },
        ],
        specs: emptySpecs('Cream cabin'),
        internalNotes: 'Cover image cropped from supplied catalogue sheet; replace with standalone high-res photos when supplied.',
        updatedAt: now,
      },
      {
        id: 'mdl_aml991',
        code: 'AML991',
        name: 'CLAUSE AML991',
        category: 'E-Rickshaw',
        finish: 'White with graphics',
        status: 'published',
        sortOrder: 3,
        priceMin: 170000,
        priceMax: 190000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'White enclosed body with blue roof trim and side graphics.',
        description:
          'Distinctive white body styled with side graphics, full front windscreen, and blue roof accent. Contact our Kulpi showroom directly for availability, colour options, and detailed specifications.',
        images: [
          {
            id: 'img_aml991_1',
            url: '/images/models/aml991/card.webp',
            alt: 'Front three-quarter view of CLAUSE AML991 white electric rickshaw with graphics',
            viewLabel: 'Front 3/4',
          },
        ],
        specs: emptySpecs('White with graphics'),
        internalNotes: 'Cover image cropped from supplied catalogue sheet; replace with standalone high-res photos when supplied.',
        updatedAt: now,
      },
      {
        id: 'mdl_tou009',
        code: 'TOU009',
        name: 'CLAUSE TOU009',
        category: 'E-Rickshaw',
        finish: 'Dark blue',
        status: 'published',
        sortOrder: 4,
        priceMin: 125000,
        priceMax: 133000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'Dark blue body with silver side frame and overhead luggage rail.',
        description:
          'Dark blue passenger e-rickshaw featuring a sturdy metallic frame, top carrier rail, and wide entry step. Browse front three-quarter, rear, and street views below, or message us for current stock.',
        images: [
          {
            id: 'img_tou009_1',
            url: '/images/models/tou009/card.webp',
            alt: 'Front three-quarter view of CLAUSE TOU009 dark blue electric rickshaw',
            viewLabel: 'Front 3/4',
          },
          {
            id: 'img_tou009_2',
            url: '/images/models/tou009/rear.webp',
            alt: 'Rear three-quarter view of CLAUSE TOU009 dark blue electric rickshaw',
            viewLabel: 'Rear 3/4',
          },
          {
            id: 'img_tou009_3',
            url: '/images/models/tou009/street-alt.webp',
            alt: 'Street angle of CLAUSE TOU009 dark blue electric rickshaw',
            viewLabel: 'Street view',
          },
        ],
        specs: emptySpecs('Dark blue'),
        internalNotes: 'Asset Group B. Confirm exact code and technical sheet.',
        updatedAt: now,
      },
      {
        id: 'mdl_tan012',
        code: 'TAN012',
        name: 'CLAUSE TAN012',
        category: 'E-Rickshaw',
        finish: 'Deep red',
        status: 'published',
        sortOrder: 5,
        priceMin: 135000,
        priceMax: 145000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'Deep red passenger e-rickshaw with full canopy and alloy wheels.',
        description:
          'Finished in deep red with protective canopy, cushioned dual seating, and balanced open-frame visibility. View side, front, and rear photographs below, then reach our Kulpi team for specifications.',
        images: [
          {
            id: 'img_tan012_1',
            url: '/images/models/tan012/card.webp',
            alt: 'Side profile of CLAUSE TAN012 deep red electric rickshaw',
            viewLabel: 'Side profile',
          },
          {
            id: 'img_tan012_2',
            url: '/images/models/tan012/front.webp',
            alt: 'Front view of CLAUSE TAN012 deep red electric rickshaw',
            viewLabel: 'Front view',
          },
          {
            id: 'img_tan012_3',
            url: '/images/models/tan012/rear.webp',
            alt: 'Rear three-quarter view of CLAUSE TAN012 deep red electric rickshaw',
            viewLabel: 'Rear 3/4',
          },
        ],
        specs: emptySpecs('Deep red'),
        internalNotes: 'Asset Group C. Confirm exact code and technical sheet.',
        updatedAt: now,
      },
      {
        id: 'mdl_tsk009',
        code: 'TSK009',
        name: 'CLAUSE TSK009',
        category: 'E-Rickshaw',
        finish: 'Bright blue',
        status: 'published',
        sortOrder: 6,
        priceMin: 112000,
        priceMax: 125000,
        priceNote: 'Showroom price range. Contact dealer to confirm current price and inclusions.',
        shortDescription: 'Bright blue everyday model with full spare wheel mount.',
        description:
          'Accessible entry model in the CLAUSE range finished in bright blue with rear-mounted spare wheel and clean open cabin. Contact our showroom for battery options, delivery timing, and final quotes.',
        images: [
          {
            id: 'img_tsk009_1',
            url: '/images/models/tsk009/card.webp',
            alt: 'Front three-quarter view of CLAUSE TSK009 bright blue electric rickshaw',
            viewLabel: 'Front 3/4',
          },
          {
            id: 'img_tsk009_2',
            url: '/images/models/tsk009/side.webp',
            alt: 'Side profile of CLAUSE TSK009 bright blue electric rickshaw',
            viewLabel: 'Side profile',
          },
          {
            id: 'img_tsk009_3',
            url: '/images/models/tsk009/rear.webp',
            alt: 'Rear three-quarter view of CLAUSE TSK009 bright blue electric rickshaw',
            viewLabel: 'Rear 3/4',
          },
        ],
        specs: emptySpecs('Bright blue'),
        internalNotes: 'Asset Group D. Confirm exact code and technical sheet.',
        updatedAt: now,
      },
      {
        id: 'mdl_bl642_yaari',
        code: 'BL 642 YAARI',
        name: 'CLAUSE BL 642 YAARI',
        category: 'E-Rickshaw',
        finish: 'Slate blue and white',
        status: 'hold',
        sortOrder: 7,
        priceMin: null,
        priceMax: null,
        priceNote: 'Held for dealer identification and pricing confirmation.',
        shortDescription: 'Modern enclosed concept model (5 photos) held outside the public range.',
        description:
          'Asset Group E labelled "Clause BL 642 YAARI". Kept in Hold status until pricing and publication approval are confirmed by the dealer.',
        images: [
          {
            id: 'img_yaari_1',
            url: '/media/hold/hold-bl642-yaari/front.webp',
            alt: 'Front view of CLAUSE BL 642 YAARI electric three-wheeler',
            viewLabel: 'Front view',
          },
          {
            id: 'img_yaari_2',
            url: '/media/hold/hold-bl642-yaari/side-left.webp',
            alt: 'Left side profile of CLAUSE BL 642 YAARI',
            viewLabel: 'Left profile',
          },
          {
            id: 'img_yaari_3',
            url: '/media/hold/hold-bl642-yaari/side-right.webp',
            alt: 'Right side profile of CLAUSE BL 642 YAARI',
            viewLabel: 'Right profile',
          },
          {
            id: 'img_yaari_4',
            url: '/media/hold/hold-bl642-yaari/rear.webp',
            alt: 'Rear three-quarter view of CLAUSE BL 642 YAARI',
            viewLabel: 'Rear 3/4',
          },
          {
            id: 'img_yaari_5',
            url: '/media/hold/hold-bl642-yaari/labelled.webp',
            alt: 'Labelled reference view of CLAUSE BL 642 YAARI',
            viewLabel: 'Labelled ref',
          },
        ],
        specs: emptySpecs('Slate blue and white'),
        internalNotes: 'Asset Group E (HOLD). Absent from the 6-model launch catalogue.',
        updatedAt: now,
      },
    ],
    activity: [
      {
        id: 'act_seed',
        at: now,
        actor: 'System',
        action: 'Updated showroom catalogue',
        target: 'All 6 launch models',
        detail: 'Attached clean full-bleed photography to all six launch models including TAI989 and AML991.',
      },
    ],
  };
}

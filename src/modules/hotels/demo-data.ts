import type { CurrencyCode } from "@/lib/currency/config";
import type { LocalizedText } from "@/types/domain.types";

export interface DemoRoom {
  id: string;
  name: LocalizedText;
  bedType: LocalizedText;
  maxAdults: number;
  maxChildren: number;
  sizeSqm: number;
  breakfastIncluded: boolean;
  nightlyRate: number;
  currency: CurrencyCode;
  availableCount: number;
}

export interface DemoProperty {
  id: string;
  slug: string;
  providerId: string;
  name: LocalizedText;
  location: LocalizedText;
  destinationSlug: string;
  category:
    | "hotel"
    | "luxury_resort"
    | "boutique_hotel"
    | "villa"
    | "chalet"
    | "suite";
  starRating: number;
  description: LocalizedText;
  amenities: Array<LocalizedText>;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: LocalizedText;
  startingRateUsd: number;
  imageUrl: string;
  gallery: string[];
  rooms: DemoRoom[];
  isDemoData: true;
}

export const DEMO_PROPERTIES: readonly DemoProperty[] = [
  {
    id: "prop-alula-mirage",
    slug: "desert-mirage-resort",
    providerId: "prov-demo-alula",
    name: {
      ar: "منتجع ميراج الصحراوي",
      en: "Desert Mirage Sanctuary",
    },
    location: {
      ar: "العلا، المملكة العربية السعودية",
      en: "AlUla, Saudi Arabia",
    },
    destinationSlug: "alula",
    category: "luxury_resort",
    starRating: 5,
    description: {
      ar: "ملاذ صحراوي هادئ منحوت بين التكوينات الصخرية التاريخية في العلا، يجمع بين الخصوصية الكاملة والضيافة المعاصرة.",
      en: "A serene architectural sanctuary nestled among ancient sandstone canyons in AlUla, pairing total privacy with modern hospitality.",
    },
    amenities: [
      { ar: "مسبح خاص", en: "Private Pool" },
      { ar: "سبا صحراوي", en: "Desert Spa" },
      { ar: "تأمل النجوم", en: "Stargazing Deck" },
      { ar: "مطعم فاخر", en: "Fine Dining" },
    ],
    checkInTime: "15:00",
    checkOutTime: "12:00",
    cancellationPolicy: {
      ar: "إلغاء مجاني حتى 72 ساعة قبل موعد الوصول.",
      en: "Free cancellation up to 72 hours before check-in.",
    },
    startingRateUsd: 680,
    imageUrl:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?auto=format&fit=crop&w=1200&q=80",
    ],
    rooms: [
      {
        id: "room-canyon-villa",
        name: { ar: "فيلا الوادي بمسبح خاص", en: "Canyon Pool Villa" },
        bedType: { ar: "سرير كينج واحد", en: "1 King Bed" },
        maxAdults: 2,
        maxChildren: 1,
        sizeSqm: 110,
        breakfastIncluded: true,
        nightlyRate: 680,
        currency: "USD",
        availableCount: 3,
      },
      {
        id: "room-royal-desert",
        name: { ar: "جناح الصحراء الملكي", en: "Royal Horizon Suite" },
        bedType: { ar: "غرفتا نوم كينج", en: "2 King Bedrooms" },
        maxAdults: 4,
        maxChildren: 2,
        sizeSqm: 185,
        breakfastIncluded: true,
        nightlyRate: 1150,
        currency: "USD",
        availableCount: 1,
      },
    ],
    isDemoData: true,
  },
  {
    id: "prop-amalfi-azure",
    slug: "azure-cliff-villa",
    providerId: "prov-demo-amalfi",
    name: {
      ar: "فيلا أزور كليف",
      en: "Villa Azure Cliff",
    },
    location: {
      ar: "ساحل أمالفي، إيطاليا",
      en: "Amalfi Coast, Italy",
    },
    destinationSlug: "amalfi",
    category: "villa",
    starRating: 5,
    description: {
      ar: "فيلا بوتيك مطلة مباشرة على البحر المتوسط مع تراس بانورامي وتجربة طهي إيطالية أصيلة.",
      en: "A cliffside boutique villa overlooking the Tyrrhenian Sea with panoramic terraces and curated Italian dining.",
    },
    amenities: [
      { ar: "إطلالة بحرية", en: "Sea View" },
      { ar: "مرسى قوارب قريب", en: "Boat Access" },
      { ar: "واي فاي سريع", en: "High-Speed Wi-Fi" },
      { ar: "كونسيرج 24/7", en: "24/7 Concierge" },
    ],
    checkInTime: "15:00",
    checkOutTime: "11:00",
    cancellationPolicy: {
      ar: "إلغاء مجاني حتى 7 أيام قبل موعد الوصول.",
      en: "Free cancellation up to 7 days before check-in.",
    },
    startingRateUsd: 920,
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
    ],
    rooms: [
      {
        id: "room-terrace-suite",
        name: { ar: "جناح التراس البحري", en: "Panoramic Sea Suite" },
        bedType: { ar: "سرير كينج واحد", en: "1 King Bed" },
        maxAdults: 2,
        maxChildren: 0,
        sizeSqm: 78,
        breakfastIncluded: true,
        nightlyRate: 920,
        currency: "USD",
        availableCount: 2,
      },
    ],
    isDemoData: true,
  },
  {
    id: "prop-red-sea-pavilion",
    slug: "red-sea-pavilion",
    providerId: "prov-demo-egypt",
    name: {
      ar: "بافيليون البحر الأحمر",
      en: "Red Sea Pavilion Suites",
    },
    location: {
      ar: "شرم الشيخ، مصر",
      en: "Sharm El Sheikh, Egypt",
    },
    destinationSlug: "sharm",
    category: "suite",
    starRating: 5,
    description: {
      ar: "أجنحة شاطئية هادئة بمياه فيروزية صافية، خيار مثالي للباحثين عن الراحة والأناقة بقيمة متوازنة.",
      en: "Tranquil beachfront suites steps from crystal waters, crafted for travelers seeking refined comfort at balanced value.",
    },
    amenities: [
      { ar: "شاطئ خاص", en: "Private Beach" },
      { ar: "مركز غوص", en: "Diving Center" },
      { ar: "إفطار مشمول", en: "Breakfast Included" },
      { ar: "نقل من المطار", en: "Airport Transfer" },
    ],
    checkInTime: "14:00",
    checkOutTime: "12:00",
    cancellationPolicy: {
      ar: "إلغاء مجاني حتى 48 ساعة قبل موعد الوصول.",
      en: "Free cancellation up to 48 hours before check-in.",
    },
    startingRateUsd: 390,
    imageUrl:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    ],
    rooms: [
      {
        id: "room-lagoon-suite",
        name: { ar: "جناح اللاجون الشاطئي", en: "Lagoon Front Suite" },
        bedType: { ar: "سرير كينج واحد", en: "1 King Bed" },
        maxAdults: 2,
        maxChildren: 2,
        sizeSqm: 68,
        breakfastIncluded: true,
        nightlyRate: 390,
        currency: "USD",
        availableCount: 5,
      },
    ],
    isDemoData: true,
  },
];

export function findDemoPropertyBySlug(slug: string): DemoProperty | undefined {
  return DEMO_PROPERTIES.find((item) => item.slug === slug);
}
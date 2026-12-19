import type { Locale } from "@/lib/i18n/config";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
  };
  nav: {
    destinations: string;
    hotels: string;
    flights: string;
    cars: string;
    experiences: string;
    packages: string;
    tripBuilder: string;
    myTrips: string;
    partnerPortal: string;
    signIn: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    demoNotice: string;
  };
  search: {
    tabs: {
      hotels: string;
      flights: string;
      cars: string;
      experiences: string;
    };
    destinationLabel: string;
    destinationPlaceholder: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    origin: string;
    pickupLocation: string;
    activityCategory: string;
    searchButton: string;
  };
  footer: {
    description: string;
    exploreTitle: string;
    partnersTitle: string;
    legalTitle: string;
    becomePartner: string;
    providerLogin: string;
    concierge: string;
    terms: string;
    privacy: string;
    cancellation: string;
    copyright: string;
  };
}

const AR_DICTIONARY: Dictionary = {
  brand: {
    name: "MERIDIA",
    tagline: "منصة السفر والضيافة العالمية",
  },
  nav: {
    destinations: "الوجهات",
    hotels: "الفنادق والإقامات",
    flights: "الطيران",
    cars: "تأجير السيارات",
    experiences: "الرحلات والتجارب",
    packages: "الباقات",
    tripBuilder: "صمّم رحلتك",
    myTrips: "رحلاتي",
    partnerPortal: "بوابة المزودين",
    signIn: "تسجيل الدخول",
  },
  hero: {
    eyebrow: "سفر تحريري فاخر بتجربة موحدة",
    title: "العالم بين يديك، مصمم على مقاس رحلتك.",
    subtitle:
      "ابحث وقارن واحجز الإقامات الفاخرة، الرحلات الجوية، السيارات الخاصة، والتجارب المختارة عبر شبكة مزودين موثوقين في حساب واحد.",
    demoNotice: "بيئة عرض وتطوير — بيانات العرض مميزة بوضوح",
  },
  search: {
    tabs: {
      hotels: "الفنادق والإقامات",
      flights: "الطيران",
      cars: "تأجير السيارات",
      experiences: "الرحلات والتجارب",
    },
    destinationLabel: "الوجهة",
    destinationPlaceholder: "دبي، العلا، أمالفي، زيرمات...",
    checkIn: "تاريخ الوصول",
    checkOut: "تاريخ المغادرة",
    guests: "النزلاء والغرف",
    origin: "مدينة المغادرة",
    pickupLocation: "موقع الاستلام",
    activityCategory: "نوع التجربة",
    searchButton: "استكشف الخيارات المتاحة",
  },
  footer: {
    description:
      "منصة عالمية تجمع المسافرين ومقدمي خدمات الضيافة والنقل والتجارب السياحية في منظومة حجز موحدة.",
    exploreTitle: "اكتشف",
    partnersTitle: "الشركاء والمزودون",
    legalTitle: "السياسات والثقة",
    becomePartner: "انضم كمزود خدمة",
    providerLogin: "لوحة تحكم المزود",
    concierge: "خدمة الكونسيرج",
    terms: "الشروط والأحكام",
    privacy: "سياسة الخصوصية",
    cancellation: "سياسات الإلغاء والاسترداد",
    copyright: "© 2026 MERIDIA. جميع الحقوق محفوظة.",
  },
};

const EN_DICTIONARY: Dictionary = {
  brand: {
    name: "MERIDIA",
    tagline: "Global Travel Marketplace",
  },
  nav: {
    destinations: "Destinations",
    hotels: "Hotels & Stays",
    flights: "Flights",
    cars: "Car Rentals",
    experiences: "Experiences",
    packages: "Packages",
    tripBuilder: "Trip Builder",
    myTrips: "My Trips",
    partnerPortal: "Partner Portal",
    signIn: "Sign In",
  },
  hero: {
    eyebrow: "Luxury Editorial Travel",
    title: "The world, curated in one seamless journey.",
    subtitle:
      "Search, compare, and book luxury stays, flights, private vehicles, and curated experiences across verified global providers from a single account.",
    demoNotice: "Development & Demo Mode — Sample listings are clearly labeled",
  },
  search: {
    tabs: {
      hotels: "Hotels & Stays",
      flights: "Flights",
      cars: "Car Rentals",
      experiences: "Tours & Experiences",
    },
    destinationLabel: "Destination",
    destinationPlaceholder: "Dubai, AlUla, Amalfi, Zermatt...",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests & Rooms",
    origin: "Origin",
    pickupLocation: "Pickup Location",
    activityCategory: "Experience Type",
    searchButton: "Explore Availability",
  },
  footer: {
    description:
      "A global multi-vendor marketplace uniting travelers with verified hotels, airlines, car fleets, and bespoke tour operators.",
    exploreTitle: "Explore",
    partnersTitle: "Partners",
    legalTitle: "Trust & Legal",
    becomePartner: "Become a Provider",
    providerLogin: "Provider Portal",
    concierge: "Concierge Desk",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    cancellation: "Cancellation & Refunds",
    copyright: "© 2026 MERIDIA. All rights reserved.",
  },
};

const DICTIONARIES: Record<Locale, Dictionary> = {
  ar: AR_DICTIONARY,
  en: EN_DICTIONARY,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
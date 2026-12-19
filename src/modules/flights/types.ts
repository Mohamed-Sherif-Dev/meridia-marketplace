import type { CurrencyCode } from "@/lib/currency/config";

export type FlightTripType = "one_way" | "round_trip" | "multi_city";
export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export interface FlightSearchQuery {
  tripType: FlightTripType;
  originIata: string;
  destinationIata: string;
  departureDate: string;
  returnDate?: string;
  passengersCount: number;
  cabinClass: CabinClass;
  currency: CurrencyCode;
}

export interface NormalizedFlightSegment {
  segmentOrder: number;
  originIata: string;
  destinationIata: string;
  flightNumber: string;
  carrierCode: string;
  departureAt: string;
  arrivalAt: string;
  cabinClass: CabinClass;
}

export interface NormalizedFlightOffer {
  supplierCode: string;
  externalOfferId: string;
  airlineCode: string;
  airlineName: string;
  stopsCount: number;
  durationMinutes: number;
  totalPrice: number;
  currency: CurrencyCode;
  baggageAllowance: {
    cabinBags: number;
    checkedBags: number;
    weightKg?: number;
  };
  segments: NormalizedFlightSegment[];
  isDemoData: boolean;
}

export interface FlightBookingRequest {
  externalOfferId: string;
  passengers: Array<{
    fullName: string;
    dateOfBirth: string;
    nationality: string;
  }>;
  contactEmail: string;
  idempotencyKey: string;
}

export interface FlightBookingResponse {
  supplierCode: string;
  pnrCode: string | null;
  status: "confirmed" | "pending_ticketing" | "failed";
  isDemoTicket: boolean;
  failureReason?: string;
}

export interface FlightProviderAdapter {
  readonly supplierCode: string;
  readonly isLive: boolean;

  searchOffers(query: FlightSearchQuery): Promise<NormalizedFlightOffer[]>;
  revalidateOffer(externalOfferId: string): Promise<NormalizedFlightOffer | null>;
  createBooking(request: FlightBookingRequest): Promise<FlightBookingResponse>;
}
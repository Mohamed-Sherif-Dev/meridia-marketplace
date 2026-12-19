import type {
  BookingStatus,
  ConfirmationStrategy,
} from "@/types/domain.types";

const ALLOWED_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  draft: ["pending_availability", "cancelled"],
  pending_availability: [
    "pending_provider_confirmation",
    "awaiting_payment",
    "failed",
    "expired",
  ],
  pending_provider_confirmation: [
    "awaiting_payment",
    "rejected",
    "cancelled",
    "expired",
  ],
  awaiting_payment: ["payment_processing", "cancelled", "expired", "failed"],
  payment_processing: ["confirmed", "failed", "awaiting_payment"],
  confirmed: ["cancellation_requested", "cancelled"],
  rejected: [],
  cancellation_requested: ["cancelled", "confirmed"],
  cancelled: ["refund_pending"],
  refund_pending: ["partially_refunded", "refunded", "failed"],
  partially_refunded: ["refunded"],
  refunded: [],
  expired: [],
  failed: ["awaiting_payment"],
};

export function canTransitionBookingStatus(
  from: BookingStatus,
  to: BookingStatus
): boolean {
  const allowed = ALLOWED_TRANSITIONS[from];
  return allowed.includes(to);
}

export function assertValidBookingTransition(
  from: BookingStatus,
  to: BookingStatus
): void {
  if (!canTransitionBookingStatus(from, to)) {
    throw new Error(
      `Invalid booking status transition: cannot move from "${from}" to "${to}".`
    );
  }
}

export function getNextStatusAfterAvailability(
  strategy: ConfirmationStrategy
): BookingStatus {
  return strategy === "instant"
    ? "awaiting_payment"
    : "pending_provider_confirmation";
}

export function isTerminalBookingStatus(status: BookingStatus): boolean {
  return ALLOWED_TRANSITIONS[status].length === 0;
}

export function requiresInventoryHold(status: BookingStatus): boolean {
  return (
    status === "pending_provider_confirmation" ||
    status === "awaiting_payment" ||
    status === "payment_processing"
  );
}
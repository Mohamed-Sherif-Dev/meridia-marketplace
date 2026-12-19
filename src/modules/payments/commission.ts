import type {
  CommissionRuleScope,
  CommissionType,
  ServiceCategory,
} from "@/types/domain.types";

export interface CommissionRule {
  id: string;
  name: string;
  scope: CommissionRuleScope;
  providerId: string | null;
  serviceCategory: ServiceCategory | null;
  minBookingAmount: number | null;
  maxBookingAmount: number | null;
  commissionType: CommissionType;
  commissionValue: number;
  priority: number;
  isActive: boolean;
}

export interface CommissionCalculationInput {
  grossAmount: number;
  paymentProcessingFee: number;
  providerId: string;
  serviceCategory: ServiceCategory;
  rules: readonly CommissionRule[];
}

export interface CommissionCalculationResult {
  appliedRuleId: string;
  appliedRuleName: string;
  grossAmount: number;
  platformCommission: number;
  paymentProcessingFee: number;
  providerNetAmount: number;
}

const SCOPE_PRECEDENCE: Record<CommissionRuleScope, number> = {
  provider_agreement: 1,
  service_category: 2,
  booking_value_tier: 3,
  platform_default: 4,
};

function matchesRule(
  rule: CommissionRule,
  input: CommissionCalculationInput
): boolean {
  if (!rule.isActive) return false;

  switch (rule.scope) {
    case "provider_agreement":
      if (rule.providerId !== input.providerId) return false;
      if (
        rule.serviceCategory !== null &&
        rule.serviceCategory !== input.serviceCategory
      ) {
        return false;
      }
      return true;

    case "service_category":
      return rule.serviceCategory === input.serviceCategory;

    case "booking_value_tier": {
      const aboveMin =
        rule.minBookingAmount === null ||
        input.grossAmount >= rule.minBookingAmount;
      const belowMax =
        rule.maxBookingAmount === null ||
        input.grossAmount <= rule.maxBookingAmount;
      return aboveMin && belowMax;
    }

    case "platform_default":
      return true;
  }
}

export function resolveCommissionRule(
  input: CommissionCalculationInput
): CommissionRule {
  const matching = input.rules.filter((rule) => matchesRule(rule, input));

  if (matching.length === 0) {
    throw new Error(
      "No active commission rule configured in the database for this booking."
    );
  }

  const sorted = [...matching].sort((a, b) => {
    const scopeDiff = SCOPE_PRECEDENCE[a.scope] - SCOPE_PRECEDENCE[b.scope];
    if (scopeDiff !== 0) return scopeDiff;
    return a.priority - b.priority;
  });

  const selected = sorted[0];
  if (!selected) {
    throw new Error("Failed to resolve commission rule.");
  }

  return selected;
}

function roundMoney(amount: number): number {
  return Number(amount.toFixed(4));
}

export function calculateCommissionSplit(
  input: CommissionCalculationInput
): CommissionCalculationResult {
  if (input.grossAmount < 0) {
    throw new Error("Gross booking amount cannot be negative.");
  }
  if (input.paymentProcessingFee < 0) {
    throw new Error("Payment processing fee cannot be negative.");
  }

  const rule = resolveCommissionRule(input);

  const rawCommission =
    rule.commissionType === "percentage"
      ? (input.grossAmount * rule.commissionValue) / 100
      : rule.commissionValue;

  const platformCommission = roundMoney(
    Math.min(rawCommission, input.grossAmount)
  );
  const paymentProcessingFee = roundMoney(input.paymentProcessingFee);
  const providerNetAmount = roundMoney(
    Math.max(0, input.grossAmount - platformCommission - paymentProcessingFee)
  );

  return {
    appliedRuleId: rule.id,
    appliedRuleName: rule.name,
    grossAmount: roundMoney(input.grossAmount),
    platformCommission,
    paymentProcessingFee,
    providerNetAmount,
  };
}
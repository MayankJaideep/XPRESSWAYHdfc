export const ANNUAL_INTEREST_RATE = 10.5;

export function calculateMonthlyEmi(
  principal: number,
  tenureMonths: number,
  annualRate: number = ANNUAL_INTEREST_RATE
): number {
  if (!Number.isFinite(principal) || !Number.isFinite(tenureMonths) || principal <= 0 || tenureMonths <= 0) {
    return 0;
  }
  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  return Math.round(emi * 100) / 100;
}

export function formatINR(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return "₹0";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

export function formatCompactINR(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  return formatINR(amount);
}

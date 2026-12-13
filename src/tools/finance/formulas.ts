/**
 * @license
 * Akhanei (এখানেই) — Transparent Bangladesh Financial Calculator Formulas
 * Educational planning formulas with explicit assumptions and finite-input validation.
 */

export function sanitizeFiniteNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

export function formatBdt(amount: number, lang: 'bn' | 'en' = 'en', fractionDigits = 2): string {
  const safe = sanitizeFiniteNumber(amount, 0);
  const formatted = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(safe);
  return `৳${formatted}`;
}

export function formatPlainNumber(amount: number, lang: 'bn' | 'en' = 'en', fractionDigits = 2): string {
  const safe = sanitizeFiniteNumber(amount, 0);
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(safe);
}

// ==========================================
// 1. VAT Calculator
// ==========================================
export type VatMode = 'exclusive' | 'inclusive';

export interface VatInput {
  amount: number;
  vatRatePercent: number;
  mode: VatMode;
}

export interface VatResult {
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  vatSharePercent: number;
}

export function calculateVat(input: VatInput): VatResult {
  const amount = Math.max(0, sanitizeFiniteNumber(input.amount, 0));
  const rate = Math.max(0, sanitizeFiniteNumber(input.vatRatePercent, 0));

  if (input.mode === 'exclusive') {
    const netAmount = amount;
    const vatAmount = netAmount * (rate / 100);
    const grossAmount = netAmount + vatAmount;
    const vatSharePercent = grossAmount > 0 ? (vatAmount / grossAmount) * 100 : 0;
    return { netAmount, vatAmount, grossAmount, vatSharePercent };
  }

  const grossAmount = amount;
  const netAmount = rate > 0 ? grossAmount / (1 + rate / 100) : grossAmount;
  const vatAmount = grossAmount - netAmount;
  const vatSharePercent = grossAmount > 0 ? (vatAmount / grossAmount) * 100 : 0;
  return { netAmount, vatAmount, grossAmount, vatSharePercent };
}

// ==========================================
// 2. Bangladesh Income Tax Estimator
// ==========================================
export type TaxCategory = 'general' | 'female_senior' | 'disabled' | 'freedom_fighter';
export type MinimumTaxTier = 'none' | 'dhaka_ctg' | 'other_city' | 'outside_city';

export const TAX_EXEMPTION_MAP: Record<TaxCategory, number> = {
  general: 350000,
  female_senior: 400000,
  disabled: 475000,
  freedom_fighter: 500000
};

export const MINIMUM_TAX_MAP: Record<MinimumTaxTier, number> = {
  none: 0,
  dhaka_ctg: 5000,
  other_city: 4000,
  outside_city: 3000
};

export interface TaxSlabRow {
  labelEn: string;
  labelBn: string;
  ratePercent: number;
  taxableSlice: number;
  taxAmount: number;
}

export interface BdTaxInput {
  annualTaxableIncome: number;
  category: TaxCategory;
  eligibleInvestment: number;
  minimumTaxTier: MinimumTaxTier;
  customExemption?: number;
}

export interface BdTaxResult {
  exemptionThreshold: number;
  grossTax: number;
  maxAllowedRebate: number;
  investmentRebate: number;
  taxAfterRebate: number;
  minimumTaxApplied: number;
  netTaxPayable: number;
  monthlyTaxEquivalent: number;
  effectiveRatePercent: number;
  slabs: TaxSlabRow[];
}

export function calculateBdTax(input: BdTaxInput): BdTaxResult {
  const income = Math.max(0, sanitizeFiniteNumber(input.annualTaxableIncome, 0));
  const exemption =
    input.customExemption !== undefined && Number.isFinite(input.customExemption) && input.customExemption >= 0
      ? input.customExemption
      : TAX_EXEMPTION_MAP[input.category];
  const eligibleInvestment = Math.max(0, sanitizeFiniteNumber(input.eligibleInvestment, 0));

  const bracketDefs: Array<{ width: number | null; rate: number; labelEn: string; labelBn: string }> = [
    { width: exemption, rate: 0, labelEn: `First ৳${exemption.toLocaleString('en-US')} (Tax-Free)`, labelBn: `প্রথম ৳${exemption.toLocaleString('en-US')} (করমুক্ত)` },
    { width: 100000, rate: 5, labelEn: 'Next ৳1,00,000', labelBn: 'পরবর্তী ৳১,০০,০০০' },
    { width: 400000, rate: 10, labelEn: 'Next ৳4,00,000', labelBn: 'পরবর্তী ৳৪,০০,০০০' },
    { width: 500000, rate: 15, labelEn: 'Next ৳5,00,000', labelBn: 'পরবর্তী ৳৫,০০,০০০' },
    { width: 500000, rate: 20, labelEn: 'Next ৳5,00,000', labelBn: 'পরবর্তী ৳৫,০০,০০০' },
    { width: null, rate: 25, labelEn: 'Remaining Balance', labelBn: 'অবশিষ্ট করযোগ্য আয়' }
  ];

  let remaining = income;
  let grossTax = 0;
  const slabs: TaxSlabRow[] = [];

  for (const bracket of bracketDefs) {
    if (remaining <= 0) break;
    const slice = bracket.width === null ? remaining : Math.min(remaining, bracket.width);
    const taxAmount = slice * (bracket.rate / 100);
    grossTax += taxAmount;
    remaining -= slice;
    slabs.push({
      labelEn: bracket.labelEn,
      labelBn: bracket.labelBn,
      ratePercent: bracket.rate,
      taxableSlice: slice,
      taxAmount
    });
  }

  // Standard transparent rebate cap: lowest of (15% of investment, 3% of taxable income, 1,000,000) and cannot exceed gross tax
  const maxAllowedRebate =
    eligibleInvestment > 0
      ? Math.min(eligibleInvestment * 0.15, income * 0.03, 1000000)
      : 0;
  const investmentRebate = Math.min(grossTax, maxAllowedRebate);
  const taxAfterRebate = Math.max(0, grossTax - investmentRebate);

  const minTaxFloor = income > exemption ? MINIMUM_TAX_MAP[input.minimumTaxTier] : 0;
  const minimumTaxApplied = income > exemption && taxAfterRebate < minTaxFloor ? minTaxFloor : 0;
  const netTaxPayable = Math.max(taxAfterRebate, minimumTaxApplied);

  return {
    exemptionThreshold: exemption,
    grossTax,
    maxAllowedRebate,
    investmentRebate,
    taxAfterRebate,
    minimumTaxApplied,
    netTaxPayable,
    monthlyTaxEquivalent: netTaxPayable / 12,
    effectiveRatePercent: income > 0 ? (netTaxPayable / income) * 100 : 0,
    slabs
  };
}

// ==========================================
// 3. Remittance & 2.5% Incentive Calculator
// ==========================================
export interface RemittanceInput {
  foreignAmount: number;
  exchangeRate: number;
  incentivePercent: number;
  foreignFee: number;
  bdtFee: number;
}

export interface RemittanceResult {
  netForeignConverted: number;
  baseBdtAmount: number;
  incentiveAmountBdt: number;
  netBdtReceived: number;
  effectiveRateBdt: number;
}

export function calculateRemittance(input: RemittanceInput): RemittanceResult {
  const foreignAmount = Math.max(0, sanitizeFiniteNumber(input.foreignAmount, 0));
  const exchangeRate = Math.max(0, sanitizeFiniteNumber(input.exchangeRate, 0));
  const incentivePercent = Math.max(0, sanitizeFiniteNumber(input.incentivePercent, 0));
  const foreignFee = Math.max(0, sanitizeFiniteNumber(input.foreignFee, 0));
  const bdtFee = Math.max(0, sanitizeFiniteNumber(input.bdtFee, 0));

  const netForeignConverted = Math.max(0, foreignAmount - foreignFee);
  const baseBdtAmount = netForeignConverted * exchangeRate;
  const incentiveAmountBdt = baseBdtAmount * (incentivePercent / 100);
  const netBdtReceived = Math.max(0, baseBdtAmount + incentiveAmountBdt - bdtFee);
  const effectiveRateBdt = foreignAmount > 0 ? netBdtReceived / foreignAmount : 0;

  return {
    netForeignConverted,
    baseBdtAmount,
    incentiveAmountBdt,
    netBdtReceived,
    effectiveRateBdt
  };
}

// ==========================================
// 4. Freelancer Net Income Calculator
// ==========================================
export interface FreelancerInput {
  grossForeign: number;
  platformFeePercent: number;
  gatewayFeePercent: number;
  flatWithdrawalFeeForeign: number;
  exchangeRate: number;
  incentivePercent: number;
  monthlyExpensesBdt: number;
}

export interface FreelancerResult {
  platformFeeForeign: number;
  gatewayFeeForeign: number;
  netForeignBeforeConversion: number;
  grossBdtConverted: number;
  incentiveBdt: number;
  netTakeHomeBdt: number;
  totalDeductionsBdt: number;
}

export function calculateFreelancerIncome(input: FreelancerInput): FreelancerResult {
  const grossForeign = Math.max(0, sanitizeFiniteNumber(input.grossForeign, 0));
  const platformFeePct = Math.max(0, Math.min(100, sanitizeFiniteNumber(input.platformFeePercent, 0)));
  const gatewayFeePct = Math.max(0, Math.min(100, sanitizeFiniteNumber(input.gatewayFeePercent, 0)));
  const flatFeeForeign = Math.max(0, sanitizeFiniteNumber(input.flatWithdrawalFeeForeign, 0));
  const exchangeRate = Math.max(0, sanitizeFiniteNumber(input.exchangeRate, 0));
  const incentivePct = Math.max(0, sanitizeFiniteNumber(input.incentivePercent, 0));
  const expensesBdt = Math.max(0, sanitizeFiniteNumber(input.monthlyExpensesBdt, 0));

  const platformFeeForeign = grossForeign * (platformFeePct / 100);
  const afterPlatform = Math.max(0, grossForeign - platformFeeForeign);
  const gatewayFeeForeign = afterPlatform * (gatewayFeePct / 100);
  const netForeignBeforeConversion = Math.max(0, afterPlatform - gatewayFeeForeign - flatFeeForeign);

  const grossBdtConverted = netForeignBeforeConversion * exchangeRate;
  const incentiveBdt = grossBdtConverted * (incentivePct / 100);
  const netTakeHomeBdt = grossBdtConverted + incentiveBdt - expensesBdt;
  const totalDeductionsBdt =
    (platformFeeForeign + gatewayFeeForeign + Math.min(afterPlatform - gatewayFeeForeign, flatFeeForeign)) *
      exchangeRate +
    expensesBdt;

  return {
    platformFeeForeign,
    gatewayFeeForeign,
    netForeignBeforeConversion,
    grossBdtConverted,
    incentiveBdt,
    netTakeHomeBdt,
    totalDeductionsBdt
  };
}

// ==========================================
// 5. Loan EMI Calculator
// ==========================================
export interface LoanEmiRow {
  month: number;
  emi: number;
  principalComponent: number;
  interestComponent: number;
  remainingBalance: number;
}

export interface LoanEmiInput {
  principal: number;
  annualInterestPercent: number;
  tenureMonths: number;
}

export interface LoanEmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  interestRatioPercent: number;
  schedule: LoanEmiRow[];
}

export function calculateLoanEmi(input: LoanEmiInput): LoanEmiResult {
  const principal = Math.max(0, sanitizeFiniteNumber(input.principal, 0));
  const annualRate = Math.max(0, sanitizeFiniteNumber(input.annualInterestPercent, 0));
  const months = Math.max(1, Math.min(600, Math.round(sanitizeFiniteNumber(input.tenureMonths, 12))));

  if (principal <= 0) {
    return {
      monthlyEmi: 0,
      totalInterest: 0,
      totalPayable: 0,
      interestRatioPercent: 0,
      schedule: []
    };
  }

  const r = annualRate / 12 / 100;
  let emi = 0;

  if (r === 0) {
    emi = principal / months;
  } else {
    const factor = Math.pow(1 + r, months);
    emi = (principal * r * factor) / (factor - 1);
  }

  const totalPayable = emi * months;
  const totalInterest = Math.max(0, totalPayable - principal);

  const schedule: LoanEmiRow[] = [];
  let balance = principal;
  const previewLimit = Math.min(months, 24);
  for (let m = 1; m <= previewLimit; m++) {
    const interestComp = balance * r;
    const principalComp = Math.min(balance, Math.max(0, emi - interestComp));
    balance = Math.max(0, balance - principalComp);
    schedule.push({
      month: m,
      emi,
      principalComponent: principalComp,
      interestComponent: interestComp,
      remainingBalance: balance
    });
  }

  return {
    monthlyEmi: emi,
    totalInterest,
    totalPayable,
    interestRatioPercent: totalPayable > 0 ? (totalInterest / totalPayable) * 100 : 0,
    schedule
  };
}

// ==========================================
// 6. DPS & Recurring Savings Calculator
// ==========================================
export type DpsCompounding = 'monthly' | 'quarterly' | 'yearly';

export interface DpsInput {
  monthlyDeposit: number;
  annualInterestPercent: number;
  years: number;
  compounding: DpsCompounding;
  sourceTaxPercent: number;
}

export interface DpsResult {
  totalMonths: number;
  totalDeposited: number;
  grossProfit: number;
  grossMaturityValue: number;
  sourceTaxAmount: number;
  netProfit: number;
  netMaturityValue: number;
}

export function calculateDps(input: DpsInput): DpsResult {
  const monthlyDeposit = Math.max(0, sanitizeFiniteNumber(input.monthlyDeposit, 0));
  const annualRate = Math.max(0, sanitizeFiniteNumber(input.annualInterestPercent, 0));
  const years = Math.max(1, Math.min(40, sanitizeFiniteNumber(input.years, 5)));
  const sourceTaxPercent = Math.max(0, Math.min(100, sanitizeFiniteNumber(input.sourceTaxPercent, 0)));

  const totalMonths = Math.max(1, Math.round(years * 12));
  const monthlyRate = annualRate / 12 / 100;
  const cycleMonths = input.compounding === 'monthly' ? 1 : input.compounding === 'quarterly' ? 3 : 12;

  let balance = 0;
  let accruedCycleInterest = 0;

  // Monthly installment deposited at start of each month; accrued interest compounded on chosen cycle
  for (let m = 1; m <= totalMonths; m++) {
    balance += monthlyDeposit;
    accruedCycleInterest += balance * monthlyRate;
    if (m % cycleMonths === 0 || m === totalMonths) {
      balance += accruedCycleInterest;
      accruedCycleInterest = 0;
    }
  }

  const totalDeposited = monthlyDeposit * totalMonths;
  const grossMaturityValue = balance;
  const grossProfit = Math.max(0, grossMaturityValue - totalDeposited);
  const sourceTaxAmount = grossProfit * (sourceTaxPercent / 100);
  const netProfit = Math.max(0, grossProfit - sourceTaxAmount);
  const netMaturityValue = totalDeposited + netProfit;

  return {
    totalMonths,
    totalDeposited,
    grossProfit,
    grossMaturityValue,
    sourceTaxAmount,
    netProfit,
    netMaturityValue
  };
}

// ==========================================
// 7. Profit Margin & Markup Calculator
// ==========================================
export interface ProfitMarginInput {
  costPrice: number;
  extraCostPerUnit: number;
  sellingPrice: number;
  quantity: number;
}

export interface ProfitMarginResult {
  totalUnitCost: number;
  unitProfit: number;
  grossMarginPercent: number;
  markupPercent: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
}

export function calculateProfitMargin(input: ProfitMarginInput): ProfitMarginResult {
  const costPrice = Math.max(0, sanitizeFiniteNumber(input.costPrice, 0));
  const extraCost = Math.max(0, sanitizeFiniteNumber(input.extraCostPerUnit, 0));
  const sellingPrice = Math.max(0, sanitizeFiniteNumber(input.sellingPrice, 0));
  const quantity = Math.max(1, Math.round(sanitizeFiniteNumber(input.quantity, 1)));

  const totalUnitCost = costPrice + extraCost;
  const unitProfit = sellingPrice - totalUnitCost;
  const grossMarginPercent = sellingPrice > 0 ? (unitProfit / sellingPrice) * 100 : 0;
  const markupPercent = totalUnitCost > 0 ? (unitProfit / totalUnitCost) * 100 : 0;

  return {
    totalUnitCost,
    unitProfit,
    grossMarginPercent,
    markupPercent,
    totalRevenue: sellingPrice * quantity,
    totalCost: totalUnitCost * quantity,
    totalProfit: unitProfit * quantity
  };
}

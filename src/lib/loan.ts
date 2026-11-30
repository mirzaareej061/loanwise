export type CompoundingFrequency = 'annually' | 'semi-annually' | 'quarterly' | 'monthly' | 'daily';

export type LoanOfferInput = {
  id: string;
  name: string;
  annualRate: number;
  months: number;
  compounding: CompoundingFrequency;
};

export type AmortizationRow = {
  month: number;
  openingBalance: number;
  payment: number;
  interest: number;
  principal: number;
  closingBalance: number;
};

export type LoanOfferResult = LoanOfferInput & {
  effectiveAnnualRate: number;
  monthlyRate: number;
  regularMonthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
  schedule: AmortizationRow[];
};

const PERIODS_PER_YEAR: Record<CompoundingFrequency, number> = {
  annually: 1,
  'semi-annually': 2,
  quarterly: 4,
  monthly: 12,
  daily: 365,
};

export function calculateLoan(principal: number, offer: LoanOfferInput): LoanOfferResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('Loan amount must be greater than zero.');
  }
  if (!Number.isFinite(offer.annualRate) || offer.annualRate < 0 || offer.annualRate > 100) {
    throw new Error(`${offer.name}: annual rate must be between 0% and 100%.`);
  }
  if (!Number.isInteger(offer.months) || offer.months < 1 || offer.months > 600) {
    throw new Error(`${offer.name}: repayment term must be between 1 and 600 whole months.`);
  }

  const nominalRate = offer.annualRate / 100;
  const periods = PERIODS_PER_YEAR[offer.compounding];
  const effectiveAnnualRate = Math.pow(1 + nominalRate / periods, periods) - 1;
  const monthlyRate = Math.pow(1 + effectiveAnnualRate, 1 / 12) - 1;
  const regularMonthlyPayment = monthlyRate === 0
    ? principal / offer.months
    : principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -offer.months));

  let balance = principal;
  const schedule: AmortizationRow[] = [];

  for (let month = 1; month <= offer.months; month += 1) {
    const openingBalance = balance;
    const interest = openingBalance * monthlyRate;
    // Adjust only the final settlement to clear any floating-point residual.
    const payment = month === offer.months ? openingBalance + interest : regularMonthlyPayment;
    const principalPaid = payment - interest;
    const closingBalance = month === offer.months ? 0 : Math.max(0, openingBalance - principalPaid);

    schedule.push({
      month,
      openingBalance,
      payment,
      interest,
      principal: principalPaid,
      closingBalance,
    });
    balance = closingBalance;
  }

  const totalRepayment = schedule.reduce((sum, row) => sum + row.payment, 0);
  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);

  return {
    ...offer,
    effectiveAnnualRate,
    monthlyRate,
    regularMonthlyPayment,
    totalRepayment,
    totalInterest,
    schedule,
  };
}

export function calculateComparison(principal: number, offers: LoanOfferInput[]): LoanOfferResult[] {
  if (offers.length < 2) throw new Error('Add at least two loan offers to compare.');
  if (offers.length > 5) throw new Error('A maximum of five offers can be compared at once.');
  return offers.map((offer) => calculateLoan(principal, offer));
}

export const sampleOffers: LoanOfferInput[] = [
  { id: 'sample-a', name: 'Bank A', annualRate: 12, months: 24, compounding: 'monthly' },
  { id: 'sample-b', name: 'Bank B', annualRate: 15, months: 36, compounding: 'monthly' },
];

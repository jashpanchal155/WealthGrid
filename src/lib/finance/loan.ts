export type LoanDriver = "tenure" | "emi";

export type LoanPreset =
  | "home"
  | "car"
  | "personal"
  | "education"
  | "custom";

export interface LoanItem {
  id: string;
  name: string;
  driver: LoanDriver;
  loanAmount: number;
  interestRate: number;
  tenureYears: number;
  monthlyEmiBudget: number;
  prepaymentEnabled: boolean;
  annualPrepayment: number;
}

export interface LoanYearPoint {
  year: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  prepaymentPaid: number;
  endingBalance: number;
}

export interface LoanItemResult {
  id: string;
  name: string;
  driver: LoanDriver;
  loanAmount: number;
  interestRate: number;
  tenureYears: number;
  monthlyEmiBudget: number;
  prepaymentEnabled: boolean;
  annualPrepayment: number;
  isInfiniteTrap: boolean;
  exceedsMaxTenure: boolean;
  monthlyInterestFloor: number;
  minRequiredEmi: number;
  monthlyEmi: number;
  baseTotalMonths: number;
  totalMonths: number;
  tenureLabel: string;
  payoffDateLabel: string;
  totalInterest: number;
  totalPayable: number;
  principalPercent: number;
  interestPercent: number;
  interestToPrincipalPercent: number;
  prepaymentPaid: number;
  interestSaved: number;
  monthsSaved: number;
  savingsLabel: string;
  yearlySchedule: LoanYearPoint[];
}

export interface CombinedLoanResult {
  items: LoanItemResult[];
  validItemsCount: number;
  hasInfiniteTrap: boolean;
  totalLoanAmount: number;
  combinedMonthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
  principalPercent: number;
  interestPercent: number;
  maxMonths: number;
  combinedTenureLabel: string;
  debtFreeDateLabel: string;
  yearlySchedule: LoanYearPoint[];
}

export interface DynamicEmiBounds {
  minEmi: number;
  maxEmi: number;
}

const MAX_AMORTIZATION_MONTHS = 600;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatTenureMonths(totalMonths: number): string {
  const safeMonths = Math.max(0, Math.round(totalMonths));
  if (safeMonths === 0) return "0 Mos";
  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  if (years > 0 && months > 0) {
    return `${years} ${years === 1 ? "Yr" : "Yrs"} ${months} ${months === 1 ? "Mo" : "Mos"}`;
  }
  if (years > 0) {
    return `${years} ${years === 1 ? "Yr" : "Yrs"}`;
  }
  return `${months} ${months === 1 ? "Mo" : "Mos"}`;
}

export function formatPayoffDate(
  totalMonths: number,
  referenceDate?: Date
): string {
  const base = referenceDate ?? new Date();
  const safeMonths = Math.max(0, Math.round(totalMonths));
  const totalMonthIndex = base.getFullYear() * 12 + base.getMonth() + safeMonths;
  const targetYear = Math.floor(totalMonthIndex / 12);
  const targetMonth = ((totalMonthIndex % 12) + 12) % 12;
  return `${SHORT_MONTHS[targetMonth] ?? "Jan"} ${targetYear}`;
}

interface AmortizationPassResult {
  totalMonths: number;
  exceedsMaxTenure: boolean;
  totalPrincipalPaid: number;
  totalInterestPaid: number;
  totalPrepaymentPaid: number;
  yearlySchedule: LoanYearPoint[];
}

function runAmortizationLoop(params: {
  principal: number;
  monthlyRate: number;
  emi: number;
  prepaymentEnabled: boolean;
  annualPrepayment: number;
}): AmortizationPassResult {
  const { principal, monthlyRate, emi, prepaymentEnabled, annualPrepayment } =
    params;

  let balance = Math.max(0, principal);
  let month = 0;
  let totalPrincipalPaid = 0;
  let totalInterestPaid = 0;
  let totalPrepaymentPaid = 0;

  let yearPrincipal = 0;
  let yearInterest = 0;
  let yearTotal = 0;
  let yearPrepayment = 0;

  const yearlySchedule: LoanYearPoint[] = [];

  while (balance > 0.01 && month < MAX_AMORTIZATION_MONTHS) {
    month += 1;

    const interest = balance * monthlyRate;
    const principalComponent = Math.min(balance, Math.max(0, emi - interest));
    const payment = principalComponent + interest;

    balance = Math.max(0, balance - principalComponent);
    if (balance <= 0.01) {
      balance = 0;
    }

    let prepay = 0;
    if (
      prepaymentEnabled &&
      annualPrepayment > 0 &&
      month % 12 === 0 &&
      balance > 0
    ) {
      prepay = Math.min(balance, annualPrepayment);
      balance = Math.max(0, balance - prepay);
      if (balance <= 0.01) {
        balance = 0;
      }
    }

    totalPrincipalPaid += principalComponent + prepay;
    totalInterestPaid += interest;
    totalPrepaymentPaid += prepay;

    yearPrincipal += principalComponent + prepay;
    yearInterest += interest;
    yearTotal += payment + prepay;
    yearPrepayment += prepay;

    if (month % 12 === 0 || balance === 0) {
      const yearIndex = Math.ceil(month / 12);
      const roundedPrincipal = Math.round(yearPrincipal);
      const roundedInterest = Math.round(yearInterest);
      yearlySchedule.push({
        year: yearIndex,
        principalPaid: roundedPrincipal,
        interestPaid: roundedInterest,
        totalPaid: Math.round(yearTotal),
        prepaymentPaid: Math.round(yearPrepayment),
        endingBalance: Math.round(balance),
      });
      yearPrincipal = 0;
      yearInterest = 0;
      yearTotal = 0;
      yearPrepayment = 0;
    }
  }

  return {
    totalMonths: month,
    exceedsMaxTenure: balance > 0.01 && month >= MAX_AMORTIZATION_MONTHS,
    totalPrincipalPaid,
    totalInterestPaid,
    totalPrepaymentPaid,
    yearlySchedule,
  };
}

/**
 * Computes exact unrounded monthly EMI using standard reducing-balance
 * compounding for a principal, annual interest rate, and tenure in years
 * (supports fractional years such as 0.5 yrs or 20.33 yrs).
 */
export function computeStandardEmi(
  loanAmount: number,
  annualRate: number,
  tenureYears: number
): number {
  const safePrincipal = Math.max(0, Number.isFinite(loanAmount) ? loanAmount : 0);
  const safeYears = Math.max(
    1 / 12,
    Number.isFinite(tenureYears) ? tenureYears : 1
  );
  const safeMonths = Math.max(1, Math.round(safeYears * 12));
  const safeRate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
  const r = safeRate / (12 * 100);

  if (safePrincipal === 0) return 0;
  if (r === 0) {
    return safePrincipal / safeMonths;
  }

  const compound = Math.pow(1 + r, safeMonths);
  return (safePrincipal * r * compound) / (compound - 1);
}

/**
 * Computes realistic dynamic bounds for the Monthly EMI slider spanning
 * a 30-year minimum EMI up to a 1-year maximum EMI.
 */
export function getDynamicEmiBounds(
  loanAmount: number,
  interestRate: number
): DynamicEmiBounds {
  const emi30Years = computeStandardEmi(loanAmount, interestRate, 30);
  const emi1Year = computeStandardEmi(loanAmount, interestRate, 1);
  const minEmi = Math.max(1, Math.ceil(emi30Years));
  const maxEmi = Math.max(minEmi + 500, Math.ceil(emi1Year));
  return { minEmi, maxEmi };
}

/**
 * Solves base payoff duration in months (without prepayment) for a given monthly EMI.
 * Returns isInfiniteTrap=true when EMI fails to exceed monthly interest floor.
 */
export function solveTenureFromEmi(
  loanAmount: number,
  interestRate: number,
  monthlyEmi: number
): {
  isInfiniteTrap: boolean;
  exceedsMaxTenure: boolean;
  totalMonths: number;
  tenureYears: number;
  monthlyInterestFloor: number;
  minRequiredEmi: number;
} {
  const safePrincipal = Math.max(0, Number.isFinite(loanAmount) ? loanAmount : 0);
  const safeRate = Math.max(0, Number.isFinite(interestRate) ? interestRate : 0);
  const safeEmi = Math.max(0, Number.isFinite(monthlyEmi) ? monthlyEmi : 0);
  const monthlyRate = safeRate / (12 * 100);
  const rawMonthlyInterestFloor = safePrincipal * monthlyRate;
  const monthlyInterestFloor = Math.ceil(rawMonthlyInterestFloor);
  const minRequiredEmi = Math.ceil((rawMonthlyInterestFloor + 100) / 100) * 100;

  if (safePrincipal <= 0 || safeEmi <= 0 || safeEmi <= rawMonthlyInterestFloor) {
    return {
      isInfiniteTrap: true,
      exceedsMaxTenure: false,
      totalMonths: 0,
      tenureYears: 0,
      monthlyInterestFloor,
      minRequiredEmi,
    };
  }

  const basePass = runAmortizationLoop({
    principal: safePrincipal,
    monthlyRate,
    emi: safeEmi,
    prepaymentEnabled: false,
    annualPrepayment: 0,
  });

  return {
    isInfiniteTrap: false,
    exceedsMaxTenure: basePass.exceedsMaxTenure,
    totalMonths: basePass.totalMonths,
    tenureYears: Number((basePass.totalMonths / 12).toFixed(2)),
    monthlyInterestFloor,
    minRequiredEmi,
  };
}

/**
 * Calculates complete amortization, payoff horizon, and prepayment savings
 * for a single reducing-balance loan with live two-way Tenure/EMI sync.
 */
export function calculateLoanItem(
  input: LoanItem,
  fallbackIndex = 0,
  referenceDate?: Date
): LoanItemResult {
  const safeName = input.name.trim() || `Loan ${fallbackIndex + 1}`;
  const driver: LoanDriver = input.driver === "emi" ? "emi" : "tenure";
  const loanAmount = Math.max(
    0,
    Number.isFinite(input.loanAmount) ? input.loanAmount : 0
  );
  const interestRate = Math.max(
    0,
    Number.isFinite(input.interestRate) ? input.interestRate : 0
  );
  const tenureYears = Math.max(
    1 / 12,
    Math.min(50, Number.isFinite(input.tenureYears) ? input.tenureYears : 1)
  );
  const monthlyEmiBudget = Math.max(
    0,
    Number.isFinite(input.monthlyEmiBudget) ? input.monthlyEmiBudget : 0
  );
  const prepaymentEnabled = Boolean(input.prepaymentEnabled);
  const annualPrepayment =
    prepaymentEnabled &&
    Number.isFinite(input.annualPrepayment) &&
    input.annualPrepayment > 0
      ? input.annualPrepayment
      : 0;

  const monthlyRate = interestRate / (12 * 100);
  const rawMonthlyInterestFloor = loanAmount * monthlyRate;
  const monthlyInterestFloor = Math.ceil(rawMonthlyInterestFloor);
  const minRequiredEmi = Math.ceil((rawMonthlyInterestFloor + 100) / 100) * 100;

  const solvedEmi =
    driver === "tenure"
      ? computeStandardEmi(loanAmount, interestRate, tenureYears)
      : monthlyEmiBudget;

  // Infinite Loan Safeguard in EMI-driven mode (or invalid loan/EMI)
  if (
    driver === "emi" &&
    (loanAmount <= 0 || solvedEmi <= 0 || solvedEmi <= rawMonthlyInterestFloor)
  ) {
    return {
      id: input.id,
      name: safeName,
      driver,
      loanAmount,
      interestRate,
      tenureYears,
      monthlyEmiBudget,
      prepaymentEnabled,
      annualPrepayment,
      isInfiniteTrap: true,
      exceedsMaxTenure: false,
      monthlyInterestFloor,
      minRequiredEmi,
      monthlyEmi: Math.round(solvedEmi),
      baseTotalMonths: 0,
      totalMonths: 0,
      tenureLabel: "—",
      payoffDateLabel: "—",
      totalInterest: 0,
      totalPayable: 0,
      principalPercent: 100,
      interestPercent: 0,
      interestToPrincipalPercent: 0,
      prepaymentPaid: 0,
      interestSaved: 0,
      monthsSaved: 0,
      savingsLabel: "",
      yearlySchedule: [],
    };
  }

  const mainPass = runAmortizationLoop({
    principal: loanAmount,
    monthlyRate,
    emi: solvedEmi,
    prepaymentEnabled,
    annualPrepayment,
  });

  let baseTotalMonths = mainPass.totalMonths;
  let interestSaved = 0;
  let monthsSaved = 0;

  if (prepaymentEnabled && annualPrepayment > 0) {
    const baselinePass = runAmortizationLoop({
      principal: loanAmount,
      monthlyRate,
      emi: solvedEmi,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    });
    baseTotalMonths = baselinePass.totalMonths;
    interestSaved = Math.max(
      0,
      Math.round(baselinePass.totalInterestPaid - mainPass.totalInterestPaid)
    );
    monthsSaved = Math.max(0, baselinePass.totalMonths - mainPass.totalMonths);
  }

  const totalInterest = Math.max(0, Math.round(mainPass.totalInterestPaid));
  const totalPayable = Math.round(loanAmount) + totalInterest;
  const interestPercent =
    totalPayable > 0 ? Math.round((totalInterest / totalPayable) * 100) : 0;
  const principalPercent = totalPayable > 0 ? 100 - interestPercent : 100;
  const interestToPrincipalPercent =
    loanAmount > 0 ? Math.round((totalInterest / loanAmount) * 100) : 0;

  const savingsLabel =
    interestSaved > 0
      ? monthsSaved > 0
        ? `${formatTenureMonths(monthsSaved)} early`
        : "Interest saved"
      : "";

  return {
    id: input.id,
    name: safeName,
    driver,
    loanAmount,
    interestRate,
    tenureYears,
    monthlyEmiBudget,
    prepaymentEnabled,
    annualPrepayment,
    isInfiniteTrap: false,
    exceedsMaxTenure: mainPass.exceedsMaxTenure,
    monthlyInterestFloor,
    minRequiredEmi,
    monthlyEmi: Math.round(solvedEmi),
    baseTotalMonths,
    totalMonths: mainPass.totalMonths,
    tenureLabel: mainPass.exceedsMaxTenure
      ? "50+ Yrs"
      : formatTenureMonths(mainPass.totalMonths),
    payoffDateLabel: mainPass.exceedsMaxTenure
      ? "Beyond 50 Yrs"
      : formatPayoffDate(mainPass.totalMonths, referenceDate),
    totalInterest,
    totalPayable,
    principalPercent,
    interestPercent,
    interestToPrincipalPercent,
    prepaymentPaid: Math.round(mainPass.totalPrepaymentPaid),
    interestSaved,
    monthsSaved,
    savingsLabel,
    yearlySchedule: mainPass.yearlySchedule,
  };
}

/**
 * Aggregates multiple loans into combined monthly EMI, total interest,
 * total payable, debt-free date, and a combined yearly amortization schedule.
 */
export function calculateCombinedLoans(
  inputs: LoanItem[],
  referenceDate?: Date
): CombinedLoanResult {
  const items = inputs.map((item, idx) =>
    calculateLoanItem(item, idx, referenceDate)
  );
  const validItems = items.filter((item) => !item.isInfiniteTrap);
  const hasInfiniteTrap = items.some((item) => item.isInfiniteTrap);

  const totalLoanAmount = Math.round(
    validItems.reduce((sum, item) => sum + item.loanAmount, 0)
  );
  const combinedMonthlyEmi = Math.round(
    validItems.reduce((sum, item) => sum + item.monthlyEmi, 0)
  );
  const totalInterest = Math.round(
    validItems.reduce((sum, item) => sum + item.totalInterest, 0)
  );
  const totalPayable = totalLoanAmount + totalInterest;

  const interestPercent =
    totalPayable > 0 ? Math.round((totalInterest / totalPayable) * 100) : 0;
  const principalPercent = totalPayable > 0 ? 100 - interestPercent : 100;

  const maxMonths =
    validItems.length > 0
      ? Math.max(...validItems.map((item) => item.totalMonths))
      : 0;
  const maxYears = Math.ceil(maxMonths / 12);

  const yearlySchedule: LoanYearPoint[] = [];
  for (let year = 1; year <= maxYears; year += 1) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    let yearTotal = 0;
    let yearPrepay = 0;
    let yearEndingBalance = 0;

    for (const item of validItems) {
      const point = item.yearlySchedule[year - 1];
      if (point) {
        yearPrincipal += point.principalPaid;
        yearInterest += point.interestPaid;
        yearTotal += point.totalPaid;
        yearPrepay += point.prepaymentPaid;
        yearEndingBalance += point.endingBalance;
      }
    }

    yearlySchedule.push({
      year,
      principalPaid: Math.round(yearPrincipal),
      interestPaid: Math.round(yearInterest),
      totalPaid: Math.round(yearTotal),
      prepaymentPaid: Math.round(yearPrepay),
      endingBalance: Math.round(yearEndingBalance),
    });
  }

  return {
    items,
    validItemsCount: validItems.length,
    hasInfiniteTrap,
    totalLoanAmount,
    combinedMonthlyEmi,
    totalInterest,
    totalPayable,
    principalPercent,
    interestPercent,
    maxMonths,
    combinedTenureLabel:
      maxMonths > 0 ? formatTenureMonths(maxMonths) : "0 Mos",
    debtFreeDateLabel:
      maxMonths > 0 ? formatPayoffDate(maxMonths, referenceDate) : "—",
    yearlySchedule,
  };
}

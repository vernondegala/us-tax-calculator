/**
 * Federal income tax engine.
 *
 * Pure functions with no DOM access, so the same file runs in the browser
 * (exposed as `window.TaxEngine`) and in Node for tests (`require`).
 */
(function (root) {
  const FILING_STATUSES = {
    single: 'Single',
    married: 'Married Filing Jointly',
    separate: 'Married Filing Separately',
    head: 'Head of Household'
  };

  function roundCents(amount) {
    return Math.round(amount * 100) / 100;
  }

  function nonNegative(value) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  /**
   * Apply progressive brackets to a taxable income.
   * Returns the total tax, the marginal rate, and a per-bracket breakdown
   * (one entry per bracket, including brackets the income doesn't reach).
   */
  function applyBrackets(brackets, taxableIncome) {
    let lower = 0;
    let totalTax = 0;
    let marginalRate = brackets[0].rate;
    const breakdown = [];

    for (const { rate, upTo } of brackets) {
      const upper = upTo === null ? Infinity : upTo;
      const amount = Math.max(0, Math.min(taxableIncome, upper) - lower);
      const tax = amount * rate;
      if (amount > 0) marginalRate = rate;
      totalTax += tax;
      breakdown.push({ rate, from: lower, upTo, amount, tax: roundCents(tax) });
      lower = upper;
    }

    return { totalTax: roundCents(totalTax), marginalRate, breakdown };
  }

  /**
   * Estimate federal income tax.
   *
   * @param {object} yearData  A tax-year object (see src/tax-years/).
   * @param {object} input
   * @param {string} input.filingStatus         single | married | separate | head
   * @param {number} input.grossIncome          Gross income / W-2 wages
   * @param {number} [input.pretaxContributions] 401(k), HSA, etc.
   * @param {string} [input.deductionType]      standard | itemized
   * @param {number} [input.itemizedAmount]     Total itemized deductions
   */
  function calculateTax(yearData, input) {
    const { filingStatus } = input;
    if (!FILING_STATUSES[filingStatus]) {
      throw new Error(`Unknown filing status: ${filingStatus}`);
    }

    const grossIncome = nonNegative(input.grossIncome);
    const pretaxContributions = nonNegative(input.pretaxContributions);
    const itemizedAmount = nonNegative(input.itemizedAmount);

    const agi = Math.max(0, grossIncome - pretaxContributions);

    const standardDeduction = yearData.standardDeduction[filingStatus];
    const useItemized = input.deductionType === 'itemized' && itemizedAmount > standardDeduction;
    const deduction = useItemized ? itemizedAmount : standardDeduction;

    const taxableIncome = Math.max(0, agi - deduction);
    const { totalTax, marginalRate, breakdown } = applyBrackets(yearData.brackets[filingStatus], taxableIncome);

    const effectiveRate = grossIncome > 0 ? totalTax / grossIncome : 0;
    const takeHome = roundCents(Math.max(0, grossIncome - pretaxContributions) - totalTax);

    return {
      year: yearData.year,
      filingStatus,
      grossIncome,
      pretaxContributions,
      agi,
      standardDeduction,
      deduction,
      deductionUsed: useItemized ? 'itemized' : 'standard',
      taxableIncome,
      totalTax,
      marginalRate,
      effectiveRate,
      takeHome,
      brackets: breakdown
    };
  }

  const api = { FILING_STATUSES, applyBrackets, calculateTax, roundCents };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.TaxEngine = api;
  }
})(typeof self !== 'undefined' ? self : this);

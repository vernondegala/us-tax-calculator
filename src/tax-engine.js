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
   * Employee-side FICA: Social Security, Medicare, and Additional Medicare.
   *
   * @param {object} fica          The `fica` section of a tax-year object.
   * @param {string} filingStatus
   * @param {number[]} ficaWages   FICA wages for each earner (1 or 2 people).
   */
  function calculateFica(fica, filingStatus, ficaWages) {
    const { socialSecurity, medicare, additionalMedicare } = fica;

    // The Social Security wage base caps each person's wages separately.
    const socialSecurityTax = ficaWages.reduce(
      (sum, wages) => sum + Math.min(wages, socialSecurity.wageBase) * socialSecurity.rate, 0);

    const medicareWages = ficaWages.reduce((sum, wages) => sum + wages, 0);
    const medicareTax = medicareWages * medicare.rate;

    const threshold = additionalMedicare.threshold[filingStatus];
    const additionalMedicareTax = Math.max(0, medicareWages - threshold) * additionalMedicare.rate;

    const socialSecurityRounded = roundCents(socialSecurityTax);
    const medicareRounded = roundCents(medicareTax);
    const additionalRounded = roundCents(additionalMedicareTax);

    return {
      socialSecurity: socialSecurityRounded,
      medicare: medicareRounded,
      additionalMedicare: additionalRounded,
      total: roundCents(socialSecurityRounded + medicareRounded + additionalRounded)
    };
  }

  /**
   * Estimate federal income tax and FICA on W-2 wages.
   *
   * @param {object} yearData  A tax-year object (see src/tax-years/).
   * @param {object} input
   * @param {string} input.filingStatus              single | married | separate | head
   * @param {number} input.grossIncome               Your W-2 wages
   * @param {number} [input.spouseIncome]            Spouse's W-2 wages (Married Filing Jointly only)
   * @param {number} [input.retirementContributions] Traditional 401(k)/403(b): lowers income tax, not FICA
   * @param {number} [input.healthContributions]     HSA / health premiums via payroll (Section 125):
   *                                                 lowers income tax and FICA
   * @param {string} [input.deductionType]           standard | itemized
   * @param {number} [input.itemizedAmount]          Total itemized deductions
   */
  function calculateTax(yearData, input) {
    const { filingStatus } = input;
    if (!FILING_STATUSES[filingStatus]) {
      throw new Error(`Unknown filing status: ${filingStatus}`);
    }

    const earnerWages = [nonNegative(input.grossIncome)];
    if (filingStatus === 'married') earnerWages.push(nonNegative(input.spouseIncome));
    const totalWages = earnerWages.reduce((sum, wages) => sum + wages, 0);

    // Contributions can't exceed the wages they come out of.
    const healthContributions = Math.min(nonNegative(input.healthContributions), totalWages);
    const retirementContributions = Math.min(nonNegative(input.retirementContributions), totalWages - healthContributions);
    const itemizedAmount = nonNegative(input.itemizedAmount);

    // ─── Income tax ───
    const agi = totalWages - retirementContributions - healthContributions;

    const standardDeduction = yearData.standardDeduction[filingStatus];
    const useItemized = input.deductionType === 'itemized' && itemizedAmount > standardDeduction;
    const deduction = useItemized ? itemizedAmount : standardDeduction;

    const taxableIncome = Math.max(0, agi - deduction);
    const { totalTax, marginalRate, breakdown } = applyBrackets(yearData.brackets[filingStatus], taxableIncome);

    // ─── FICA ───
    // Health contributions are entered for the household, so they're split
    // between spouses in proportion to each person's wages.
    const ficaWages = earnerWages.map((wages) =>
      totalWages > 0 ? wages - healthContributions * (wages / totalWages) : 0);
    const fica = calculateFica(yearData.fica, filingStatus, ficaWages);

    // ─── Totals ───
    const totalFederalTax = roundCents(totalTax + fica.total);
    const takeHome = roundCents(Math.max(0, agi - totalFederalTax));

    return {
      year: yearData.year,
      filingStatus,
      grossIncome: totalWages,
      earnerWages,
      retirementContributions,
      healthContributions,
      agi,
      standardDeduction,
      deduction,
      deductionUsed: useItemized ? 'itemized' : 'standard',
      taxableIncome,
      totalTax,
      marginalRate,
      effectiveRate: totalWages > 0 ? totalTax / totalWages : 0,
      fica,
      totalFederalTax,
      totalEffectiveRate: totalWages > 0 ? totalFederalTax / totalWages : 0,
      takeHome,
      brackets: breakdown
    };
  }

  const api = { FILING_STATUSES, applyBrackets, calculateFica, calculateTax, roundCents };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.TaxEngine = api;
  }
})(typeof self !== 'undefined' ? self : this);

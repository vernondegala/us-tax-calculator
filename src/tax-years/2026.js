/**
 * Federal income tax figures for tax year 2026.
 *
 * Sources:
 *   Income tax brackets and standard deductions: IRS Rev. Proc. 2025-32.
 *   Social Security wage base: SSA 2026 COLA announcement.
 *   Medicare and Additional Medicare: IRC §3101(b); the Additional Medicare
 *   thresholds are set by law and are not adjusted for inflation.
 *
 * Each bracket lists its rate and the top of its range (`upTo`), in taxable
 * income. The last bracket has `upTo: null`, meaning no upper limit.
 *
 * To add a new tax year, copy this file, update the figures, and add a
 * <script> tag for it in index.html.
 */
(function (root) {
  const year = {
    year: 2026,
    source: 'IRS Rev. Proc. 2025-32; SSA 2026 wage base',
    fica: {
      // Employee share. The wage base applies to each person separately.
      socialSecurity: { rate: 0.062, wageBase: 184500 },
      medicare: { rate: 0.0145 },
      // Applies to combined Medicare wages above the threshold (by filing status).
      additionalMedicare: {
        rate: 0.009,
        threshold: { single: 200000, married: 250000, separate: 125000, head: 200000 }
      }
    },
    standardDeduction: {
      single: 16100,
      married: 32200,
      separate: 16100,
      head: 24150
    },
    brackets: {
      single: [
        { rate: 0.10, upTo: 12400 },
        { rate: 0.12, upTo: 50400 },
        { rate: 0.22, upTo: 105700 },
        { rate: 0.24, upTo: 201775 },
        { rate: 0.32, upTo: 256225 },
        { rate: 0.35, upTo: 640600 },
        { rate: 0.37, upTo: null }
      ],
      married: [
        { rate: 0.10, upTo: 24800 },
        { rate: 0.12, upTo: 100800 },
        { rate: 0.22, upTo: 211400 },
        { rate: 0.24, upTo: 403550 },
        { rate: 0.32, upTo: 512450 },
        { rate: 0.35, upTo: 768700 },
        { rate: 0.37, upTo: null }
      ],
      separate: [
        { rate: 0.10, upTo: 12400 },
        { rate: 0.12, upTo: 50400 },
        { rate: 0.22, upTo: 105700 },
        { rate: 0.24, upTo: 201775 },
        { rate: 0.32, upTo: 256225 },
        { rate: 0.35, upTo: 384350 },
        { rate: 0.37, upTo: null }
      ],
      head: [
        { rate: 0.10, upTo: 17700 },
        { rate: 0.12, upTo: 67450 },
        { rate: 0.22, upTo: 105700 },
        { rate: 0.24, upTo: 201750 },
        { rate: 0.32, upTo: 256200 },
        { rate: 0.35, upTo: 640600 },
        { rate: 0.37, upTo: null }
      ]
    }
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = year;
  } else {
    root.TAX_YEARS = root.TAX_YEARS || {};
    root.TAX_YEARS[year.year] = year;
  }
})(typeof self !== 'undefined' ? self : this);

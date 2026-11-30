/**
 * Federal income tax figures for tax year 2026.
 *
 * Source: IRS Rev. Proc. 2025-32 (2026 inflation adjustments).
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
    source: 'IRS Rev. Proc. 2025-32',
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

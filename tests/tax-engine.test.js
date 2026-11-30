const { test } = require('node:test');
const assert = require('node:assert/strict');

const { calculateTax, FILING_STATUSES } = require('../src/tax-engine.js');
const TY2026 = require('../src/tax-years/2026.js');

const calc = (input) => calculateTax(TY2026, { deductionType: 'standard', ...input });

// ─── Tax-year data sanity ─────────────────────────────────────────────────────

test('2026 data covers every filing status', () => {
  for (const status of Object.keys(FILING_STATUSES)) {
    assert.ok(TY2026.standardDeduction[status] > 0, `standard deduction for ${status}`);
    assert.equal(TY2026.brackets[status].length, 7, `7 brackets for ${status}`);
  }
});

test('2026 brackets are ascending and end with an open bracket', () => {
  for (const [status, brackets] of Object.entries(TY2026.brackets)) {
    for (let i = 1; i < brackets.length - 1; i++) {
      assert.ok(brackets[i].upTo > brackets[i - 1].upTo, `${status} bracket ${i} ascends`);
      assert.ok(brackets[i].rate > brackets[i - 1].rate, `${status} rate ${i} ascends`);
    }
    assert.equal(brackets.at(-1).upTo, null, `${status} top bracket is open-ended`);
  }
});

// ─── Hand-computed scenarios (2026 brackets) ──────────────────────────────────

test('zero income owes nothing', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 0 });
  assert.equal(r.totalTax, 0);
  assert.equal(r.effectiveRate, 0);
  assert.equal(r.takeHome, 0);
});

test('income below the standard deduction owes nothing', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 16000 });
  assert.equal(r.taxableIncome, 0);
  assert.equal(r.totalTax, 0);
});

test('taxable income exactly at the top of the 10% bracket', () => {
  // 28,500 - 16,100 = 12,400 taxable → 10% of 12,400
  const r = calc({ filingStatus: 'single', grossIncome: 28500 });
  assert.equal(r.taxableIncome, 12400);
  assert.equal(r.totalTax, 1240);
  assert.equal(r.marginalRate, 0.10);
});

test('single, $75,000 wages', () => {
  // Taxable 58,900: 1,240 + 4,560 + 22% × 8,500 (1,870) = 7,670
  const r = calc({ filingStatus: 'single', grossIncome: 75000 });
  assert.equal(r.taxableIncome, 58900);
  assert.equal(r.totalTax, 7670);
  assert.equal(r.marginalRate, 0.22);
  assert.equal(r.takeHome, 67330);
});

test('single, $1,000,000 wages reaches the 37% bracket', () => {
  // Taxable 983,900:
  // 1,240 + 4,560 + 12,166 + 23,058 + 17,424 + 134,531.25 + 127,021 = 320,000.25
  const r = calc({ filingStatus: 'single', grossIncome: 1000000 });
  assert.equal(r.taxableIncome, 983900);
  assert.equal(r.totalTax, 320000.25);
  assert.equal(r.marginalRate, 0.37);
});

test('married filing jointly, $150,000 wages with $20,000 401(k)', () => {
  // AGI 130,000; taxable 97,800: 2,480 + 12% × 73,000 (8,760) = 11,240
  const r = calc({ filingStatus: 'married', grossIncome: 150000, pretaxContributions: 20000 });
  assert.equal(r.agi, 130000);
  assert.equal(r.taxableIncome, 97800);
  assert.equal(r.totalTax, 11240);
  assert.equal(r.marginalRate, 0.12);
  assert.equal(r.takeHome, 118760);
});

test('head of household, $60,000 wages', () => {
  // Taxable 35,850: 1,770 + 12% × 18,150 (2,178) = 3,948
  const r = calc({ filingStatus: 'head', grossIncome: 60000 });
  assert.equal(r.taxableIncome, 35850);
  assert.equal(r.totalTax, 3948);
});

test('married filing separately hits 37% sooner than single', () => {
  // Taxable 483,900. Through 256,225 = 58,448 for both.
  // MFS:    + 35% × 128,125 (44,843.75) + 37% × 99,550 (36,833.50) = 140,125.25
  // Single: + 35% × 227,675 (79,686.25)                          = 138,134.25
  const mfs = calc({ filingStatus: 'separate', grossIncome: 500000 });
  const single = calc({ filingStatus: 'single', grossIncome: 500000 });
  assert.equal(mfs.totalTax, 140125.25);
  assert.equal(mfs.marginalRate, 0.37);
  assert.equal(single.totalTax, 138134.25);
  assert.equal(single.marginalRate, 0.35);
});

// ─── Deductions ───────────────────────────────────────────────────────────────

test('itemized deduction is used when larger than standard', () => {
  // Taxable 75,000: 5,800 + 22% × 24,600 (5,412) = 11,212
  const r = calc({ filingStatus: 'single', grossIncome: 100000, deductionType: 'itemized', itemizedAmount: 25000 });
  assert.equal(r.deduction, 25000);
  assert.equal(r.deductionUsed, 'itemized');
  assert.equal(r.totalTax, 11212);
});

test('itemized deduction smaller than standard falls back to standard', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 100000, deductionType: 'itemized', itemizedAmount: 5000 });
  assert.equal(r.deduction, 16100);
  assert.equal(r.deductionUsed, 'standard');
});

// ─── Edge cases ───────────────────────────────────────────────────────────────

test('pre-tax contributions larger than income floor AGI at zero', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 10000, pretaxContributions: 15000 });
  assert.equal(r.agi, 0);
  assert.equal(r.totalTax, 0);
  assert.equal(r.takeHome, 0);
});

test('negative and non-numeric inputs are treated as zero', () => {
  const r = calc({ filingStatus: 'single', grossIncome: -5000, pretaxContributions: 'abc' });
  assert.equal(r.grossIncome, 0);
  assert.equal(r.pretaxContributions, 0);
  assert.equal(r.totalTax, 0);
});

test('unknown filing status throws', () => {
  assert.throws(() => calc({ filingStatus: 'widow', grossIncome: 50000 }), /Unknown filing status/);
});

test('bracket breakdown sums to taxable income and total tax', () => {
  for (const filingStatus of Object.keys(FILING_STATUSES)) {
    for (const grossIncome of [0, 30000, 87654.32, 250000, 2000000]) {
      const r = calc({ filingStatus, grossIncome });
      const amount = r.brackets.reduce((s, b) => s + b.amount, 0);
      const tax = r.brackets.reduce((s, b) => s + b.tax, 0);
      assert.ok(Math.abs(amount - r.taxableIncome) < 0.01, `${filingStatus} ${grossIncome} amounts`);
      assert.ok(Math.abs(tax - r.totalTax) < 0.05, `${filingStatus} ${grossIncome} tax`);
    }
  }
});

test('take-home pay is always a number (regression: was $NaN)', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 75000 });
  assert.equal(typeof r.takeHome, 'number');
  assert.ok(Number.isFinite(r.takeHome));
});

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
  const r = calc({ filingStatus: 'married', grossIncome: 150000, retirementContributions: 20000 });
  assert.equal(r.agi, 130000);
  assert.equal(r.taxableIncome, 97800);
  assert.equal(r.totalTax, 11240);
  assert.equal(r.marginalRate, 0.12);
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

test('contributions larger than wages are capped at wages', () => {
  const r = calc({ filingStatus: 'single', grossIncome: 10000, retirementContributions: 15000 });
  assert.equal(r.retirementContributions, 10000);
  assert.equal(r.agi, 0);
  assert.equal(r.totalTax, 0);
  assert.equal(r.takeHome, 0);
});

test('negative and non-numeric inputs are treated as zero', () => {
  const r = calc({ filingStatus: 'single', grossIncome: -5000, retirementContributions: 'abc' });
  assert.equal(r.grossIncome, 0);
  assert.equal(r.retirementContributions, 0);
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

// ─── FICA (2026: SS 6.2% to $184,500 per person, Medicare 1.45%, +0.9% over threshold) ───

test('2026 FICA figures', () => {
  assert.equal(TY2026.fica.socialSecurity.wageBase, 184500);
  assert.equal(TY2026.fica.socialSecurity.rate, 0.062);
  assert.equal(TY2026.fica.medicare.rate, 0.0145);
  assert.equal(TY2026.fica.additionalMedicare.rate, 0.009);
  for (const status of Object.keys(FILING_STATUSES)) {
    assert.ok(TY2026.fica.additionalMedicare.threshold[status] > 0, `threshold for ${status}`);
  }
});

test('single, $75,000 wages: FICA and take-home', () => {
  // SS 4,650 + Medicare 1,087.50 = 5,737.50
  // Take-home: 75,000 − 7,670 income tax − 5,737.50 FICA = 61,592.50
  const r = calc({ filingStatus: 'single', grossIncome: 75000 });
  assert.equal(r.fica.socialSecurity, 4650);
  assert.equal(r.fica.medicare, 1087.5);
  assert.equal(r.fica.additionalMedicare, 0);
  assert.equal(r.fica.total, 5737.5);
  assert.equal(r.totalFederalTax, 13407.5);
  assert.equal(r.takeHome, 61592.5);
});

test('401(k) lowers income tax but not FICA', () => {
  // Taxable 48,900: 1,240 + 12% × 36,500 (4,380) = 5,620
  // Take-home: 75,000 − 10,000 − 5,620 − 5,737.50 = 53,642.50
  const r = calc({ filingStatus: 'single', grossIncome: 75000, retirementContributions: 10000 });
  assert.equal(r.totalTax, 5620);
  assert.equal(r.fica.total, 5737.5);
  assert.equal(r.takeHome, 53642.5);
});

test('HSA / health premiums lower both income tax and FICA', () => {
  // FICA wages 70,000: SS 4,340 + Medicare 1,015 = 5,355
  // Taxable 53,900: 5,800 + 22% × 3,500 (770) = 6,570
  const r = calc({ filingStatus: 'single', grossIncome: 75000, healthContributions: 5000 });
  assert.equal(r.fica.total, 5355);
  assert.equal(r.totalTax, 6570);
  assert.equal(r.takeHome, 75000 - 5000 - 6570 - 5355);
});

test('Social Security stops at the wage base; Additional Medicare starts at $200k (single)', () => {
  // SS 184,500 × 6.2% = 11,439; Medicare 3,625; Additional 50,000 × 0.9% = 450
  const r = calc({ filingStatus: 'single', grossIncome: 250000 });
  assert.equal(r.fica.socialSecurity, 11439);
  assert.equal(r.fica.medicare, 3625);
  assert.equal(r.fica.additionalMedicare, 450);
  assert.equal(r.fica.total, 15514);
});

test('MFJ: Social Security wage base applies to each spouse separately', () => {
  // Two earners at 150,000: SS 2 × 9,300 = 18,600; Medicare 4,350; Additional (300k − 250k) × 0.9% = 450
  const two = calc({ filingStatus: 'married', grossIncome: 150000, spouseIncome: 150000 });
  assert.equal(two.grossIncome, 300000);
  assert.equal(two.fica.socialSecurity, 18600);
  assert.equal(two.fica.medicare, 4350);
  assert.equal(two.fica.additionalMedicare, 450);

  // One earner at 300,000: SS capped at 11,439
  const one = calc({ filingStatus: 'married', grossIncome: 300000 });
  assert.equal(one.fica.socialSecurity, 11439);
  assert.equal(one.totalTax, two.totalTax, 'income tax is the same either way');
});

test('MFJ: health contributions split between spouses by share of wages', () => {
  // Wages 200,000 / 100,000, health 6,000 → FICA wages 196,000 / 98,000
  // SS 11,439 + 6,076 = 17,515; Medicare 294,000 × 1.45% = 4,263; Additional 44,000 × 0.9% = 396
  const r = calc({ filingStatus: 'married', grossIncome: 200000, spouseIncome: 100000, healthContributions: 6000 });
  assert.equal(r.fica.socialSecurity, 17515);
  assert.equal(r.fica.medicare, 4263);
  assert.equal(r.fica.additionalMedicare, 396);
  assert.equal(r.fica.total, 22174);
});

test('Additional Medicare threshold is $125k for married filing separately', () => {
  const r = calc({ filingStatus: 'separate', grossIncome: 150000 });
  assert.equal(r.fica.additionalMedicare, 225);
});

test('Additional Medicare threshold is $200k for head of household', () => {
  const r = calc({ filingStatus: 'head', grossIncome: 220000 });
  assert.equal(r.fica.additionalMedicare, 180);
});

test('spouse wages are ignored unless filing jointly', () => {
  const withSpouse = calc({ filingStatus: 'single', grossIncome: 75000, spouseIncome: 50000 });
  const without = calc({ filingStatus: 'single', grossIncome: 75000 });
  assert.deepEqual(withSpouse, without);
});

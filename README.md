# US Personal Income Tax Calculator — 2026

A single-page, real-time US federal income tax and payroll tax (FICA) calculator for tax year 2026. Enter your wages and instantly see your estimated income tax, Social Security and Medicare, take-home pay, effective and marginal rates, and a visual breakdown of where your pay goes.

## Features

- **Real-time calculation** — results update on every keystroke, no submit button
- **2026 IRS tax brackets** for Single, Married Filing Jointly, Married Filing Separately, and Head of Household
- **Progressive bracket engine** — accurately calculates tax across all 7 brackets
- **Visual bracket breakdown** — stacked bar and per-bracket row detail
- **Standard & itemized deductions** — automatically uses the larger when itemized
- **FICA payroll taxes** — Social Security (6.2% up to the wage base, per person), Medicare (1.45%), and Additional Medicare (0.9% above the threshold for your filing status)
- **Two-earner households** — spouse wages entered separately so the Social Security cap is applied to each person
- **Pre-tax deductions handled correctly** — traditional 401(k)/403(b) lowers income tax only; HSA and payroll health premiums lower income tax and FICA
- **Take-home pay breakdown** — see what goes to retirement, health, income tax, Social Security, Medicare, and your pocket
- **Currency & percentage formatting** — all outputs display as `$XX,XXX.XX` and `XX.XX%`
- **Tested** — the tax engine has automated tests that run on every push

## How to Use

1. Open `index.html` in any modern web browser
2. Select your **filing status** (Single, Married Filing Jointly, Married Filing Separately, or Head of Household)
3. Enter your **gross wages** before any pre-tax deductions (if Married Filing Jointly, also enter your spouse's wages)
4. Enter any **traditional 401(k)/403(b)** contributions and any **HSA / health premiums** paid through payroll — both default to $0
5. Choose **Standard** or **Itemized** deduction — if itemized, enter your amount
6. Results update instantly on the right panel

### Output Breakdown

| Field | Description |
|---|---|
| **AGI** | Adjusted Gross Income (gross wages minus 401(k) and HSA/health deductions) |
| **Deduction** | Standard deduction or itemized amount (whichever is higher) |
| **Taxable Income** | AGI minus deduction, floored at $0 |
| **Marginal Rate** | The highest bracket your last dollar falls into |
| **Federal Income Tax** | Total estimated federal income tax |
| **Income Tax Rate** | Income tax divided by gross wages |
| **Total Rate (incl. FICA)** | Income tax plus FICA, divided by gross wages |
| **Social Security / Medicare** | Employee share of FICA payroll taxes |
| **Take-Home Pay** | Gross wages minus pre-tax deductions, income tax, and FICA |

## Host on GitHub Pages

### Option 1: Push to a new repository

```bash
git init
git add .
git commit -m "Initial commit: US tax calculator"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<REPO_NAME>.git
git push -u origin main
```

### Option 2: Push to an existing repository

```bash
git add index.html README.md
git commit -m "Add US tax calculator"
git push
```

### Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (tab at the top)
3. In the left sidebar, click **Pages**
4. Under **Source**, select **Deploy from a branch**
5. Set **Branch** to `main` and folder to `/ (root)`
6. Click **Save**

My site will be live at:

```
https://vernondegala.github.io/us-tax-calculator/
```

> It may take 1–2 minutes for the first deployment to propagate.

## Project Structure

```
.
├── index.html               # Page layout and UI code
├── src/
│   ├── tax-engine.js        # Tax calculation logic (no DOM; runs in browser and Node)
│   └── tax-years/
│       └── 2026.js          # 2026 brackets, standard deductions, and FICA figures
├── tests/
│   └── tax-engine.test.js   # Automated tests for the engine
└── .github/workflows/
    └── test.yml             # Runs the tests on every push and pull request
```

## Running the Tests

Requires [Node.js](https://nodejs.org/) 22 or later. There are no dependencies to install.

```bash
npm test
```

## Adding a New Tax Year

1. Copy `src/tax-years/2026.js` to `src/tax-years/<year>.js` and update the figures from the IRS revenue procedure for that year.
2. Add a `<script src="src/tax-years/<year>.js">` tag in `index.html` and point `TAX_YEAR` at the new year.
3. Add tests for the new year in `tests/`.

## Contributing

Contributions are welcome. Please open an issue or pull request, and include tests for any change to the tax math.

## Tax Data (Tax Year 2026)

Sources: IRS Rev. Proc. 2025-32 (brackets and standard deductions); Social Security Administration (2026 wage base).

### Standard Deductions

| Filing Status | Amount |
|---|---|
| Single | $16,100 |
| Married Filing Jointly | $32,200 |
| Married Filing Separately | $16,100 |
| Head of Household | $24,150 |

### Payroll Taxes (FICA) — Employee Share

| Tax | Rate | Applies To |
|---|---|---|
| Social Security | 6.2% | Wages up to $184,500 per person |
| Medicare | 1.45% | All wages |
| Additional Medicare | 0.9% | Wages above $200,000 (Single, Head of Household), $250,000 (Married Filing Jointly), or $125,000 (Married Filing Separately) |

Traditional 401(k)/403(b) contributions are still subject to FICA. HSA contributions and health premiums paid through payroll (Section 125) are not.

### Tax Brackets — Single

| Rate | Income Range |
|---|---|
| 10% | $0 – $12,400 |
| 12% | $12,400 – $50,400 |
| 22% | $50,400 – $105,700 |
| 24% | $105,700 – $201,775 |
| 32% | $201,775 – $256,225 |
| 35% | $256,225 – $640,600 |
| 37% | Over $640,600 |

### Tax Brackets — Married Filing Jointly

| Rate | Income Range |
|---|---|
| 10% | $0 – $24,800 |
| 12% | $24,800 – $100,800 |
| 22% | $100,800 – $211,400 |
| 24% | $211,400 – $403,550 |
| 32% | $403,550 – $512,450 |
| 35% | $512,450 – $768,700 |
| 37% | Over $768,700 |

### Tax Brackets — Married Filing Separately

Same as Single, except the 35% bracket ends at $384,350.

| Rate | Income Range |
|---|---|
| 10% | $0 – $12,400 |
| 12% | $12,400 – $50,400 |
| 22% | $50,400 – $105,700 |
| 24% | $105,700 – $201,775 |
| 32% | $201,775 – $256,225 |
| 35% | $256,225 – $384,350 |
| 37% | Over $384,350 |

### Tax Brackets — Head of Household

| Rate | Income Range |
|---|---|
| 10% | $0 – $17,700 |
| 12% | $17,700 – $67,450 |
| 22% | $67,450 – $105,700 |
| 24% | $105,700 – $201,750 |
| 32% | $201,750 – $256,200 |
| 35% | $256,200 – $640,600 |
| 37% | Over $640,600 |

## Disclaimer

This calculator provides **estimates only**. Actual tax liability may differ based on additional income types, deductions, credits, Alternative Minimum Tax (AMT), Net Investment Income Tax (NIIT), and other factors. This tool covers W-2 wages only and does **not** include state or local taxes or self-employment tax. This is not financial or tax advice.

For married couples filing jointly, HSA and health premiums are entered as one household amount and split between spouses in proportion to their wages when applying the Social Security cap.

Tax is calculated with the bracket formula. For taxable income under $100,000 the IRS uses tax tables built on $50 bands, so its figure can differ from this calculator's by a few dollars.

## License

[MIT](LICENSE)

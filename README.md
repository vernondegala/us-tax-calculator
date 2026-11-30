# US Personal Income Tax Calculator — 2026

A single-page, real-time US federal income tax calculator for tax year 2026. Enter your income details and instantly see your estimated tax liability, effective rate, marginal bracket, and a visual breakdown across all tax brackets.

## Features

- **Real-time calculation** — results update on every keystroke, no submit button
- **2026 IRS tax brackets** for Single, Married Filing Jointly, Married Filing Separately, and Head of Household
- **Progressive bracket engine** — accurately calculates tax across all 7 brackets
- **Visual bracket breakdown** — stacked bar and per-bracket row detail
- **Standard & itemized deductions** — automatically uses the larger when itemized
- **Pre-tax contributions** — 401(k), HSA, and other pre-tax deductions reduce AGI
- **Currency & percentage formatting** — all outputs display as `$XX,XXX.XX` and `XX.XX%`
- **Tested** — the tax engine has automated tests that run on every push

## How to Use

1. Open `index.html` in any modern web browser
2. Select your **filing status** (Single, Married Filing Jointly, Married Filing Separately, or Head of Household)
3. Enter your **gross income / W-2 wages**
4. Enter any **pre-tax contributions** (401k, HSA, etc.) — defaults to $0
5. Choose **Standard** or **Itemized** deduction — if itemized, enter your amount
6. Results update instantly on the right panel

### Output Breakdown

| Field | Description |
|---|---|
| **AGI** | Adjusted Gross Income (Gross Income minus Pre-Tax Contributions) |
| **Deduction** | Standard deduction or itemized amount (whichever is higher) |
| **Taxable Income** | AGI minus deduction, floored at $0 |
| **Marginal Rate** | The highest bracket your last dollar falls into |
| **Federal Tax Owed** | Total estimated federal income tax |
| **Effective Tax Rate** | Tax owed divided by gross income |
| **Take-Home Pay** | Gross income minus pre-tax contributions minus tax |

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
│       └── 2026.js          # 2026 brackets and standard deductions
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

Source: IRS Rev. Proc. 2025-32.

### Standard Deductions

| Filing Status | Amount |
|---|---|
| Single | $16,100 |
| Married Filing Jointly | $32,200 |
| Married Filing Separately | $16,100 |
| Head of Household | $24,150 |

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

This calculator provides **estimates only**. Actual tax liability may differ based on additional income types, deductions, credits, Alternative Minimum Tax (AMT), Net Investment Income Tax (NIIT), and other factors. This tool does **not** include state or local taxes. This is not financial or tax advice.

Tax is calculated with the bracket formula. For taxable income under $100,000 the IRS uses tax tables built on $50 bands, so its figure can differ from this calculator's by a few dollars.

## License

[MIT](LICENSE)

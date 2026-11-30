# LoanWise — React + TypeScript source

This is the editable source project for the LoanWise loan and installment comparison application.

## Stack

- React 19
- TypeScript 5
- Vite 8
- CSS3
- lucide-react icons

## Features

- Compare 2–5 loan offers side by side
- PKR principal and lender inputs
- Annual nominal rates with annual, semi-annual, quarterly, monthly, or daily compounding
- Effective annual rate and equivalent monthly rate calculations
- Monthly installment, total repayment, and total interest calculations
- Reducing-balance amortization schedule for each offer
- Lowest total-cost and lowest monthly-installment identification
- Interactive comparison charts
- Zero-interest special case and input validation
- Add/remove offers, sample data, and reset
- CSV export and print-friendly report
- Financial formulas, assumptions, and educational disclaimer
- Responsive layout for desktop and mobile

## Run locally

Requires Node.js 22.12+ (Node 22 LTS recommended).

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

Vite writes the production website to `dist/`.

## Project structure

```text
LoanWise-React/
├── index.html                 # HTML entry point
├── package.json               # dependencies and scripts
├── vite.config.ts             # Vite + React configuration
├── tsconfig.json              # TypeScript configuration
├── tsconfig.node.json         # Node/Vite config TypeScript settings
├── .nvmrc                     # recommended Node version
├── public/
│   └── loanwise.svg           # site favicon
└── src/
    ├── main.tsx               # React entry point
    ├── App.tsx                # complete user interface and interactions
    ├── index.css              # complete responsive styling
    └── lib/
        └── loan.ts            # typed financial calculation engine
```

## Important

The application is a front-end educational calculator. It does not connect to banks, fetch live bank rates, store user accounts, or provide official lender quotations. Calculations run in the visitor's browser using the entered assumptions. Processing fees, taxes, insurance, penalties, and variable rates are not included.

# Business Growth Wizard

Open-source business growth and valuation tool for small and mid-size businesses. Built to help business owners and brokers assess operational efficiency, estimate valuations, and identify improvement areas.

**[Live Demo →](https://exit-wizard.vercel.app)** (Coming soon)

## Features

- **Guided Advisor** — Answer questions about your business and get tailored recommendations across 5 domains
- **Knowledge Base** — 23+ FAQs covering valuation fundamentals, operations, financials, team-building, and market positioning
- **Calculators** — Business Valuation (SDE/EBITDA multiples), Efficiency ROI, and Seller's Net Proceeds
- **Scorecard** — Rate 8 weighted value drivers to get an overall business health score with gap analysis
- **Advisor Directory** — Find business brokers, consultants, CPAs, attorneys, and wealth managers

## Domains

| Domain | Focus |
|--------|-------|
| Revenue & Growth | Diversification, recurring revenue, pricing, pipeline |
| Operations & Efficiency | Process optimization, automation, capacity utilization |
| Financial Performance | Margins, cash flow, working capital, clean financials |
| People & Leadership | Owner dependency, management depth, key-person risk |
| Market & Competitive Position | Competitive moat, brand equity, market share |

## Tech Stack

- **Vite** — Build tool
- **Vanilla JavaScript** — No framework dependencies
- **JSON data layer** — All content driven by JSON files (easy to update)
- **Modular CSS** — Component-scoped stylesheets

## Quick Start

```bash
npm install
npm run dev
```

## Project Structure

```
├── index.html              # App shell
├── public/data/            # JSON data (wizard questions, FAQ, benchmarks, directory)
└── src/
    ├── main.js             # App routing, domain selector, settings
    ├── wizard.js           # Step-by-step advisor
    ├── knowledge.js        # FAQ accordion
    ├── calculator.js       # Valuation, Efficiency ROI, Net Proceeds
    ├── scorecard.js        # 8-driver scoring + gap analysis
    ├── directory.js        # Advisor directory with filters
    └── css/                # Component stylesheets
```

## License

MIT

---

Built by [Joshua Strub](https://www.joshuastrub.com/consulting) — Digital Operations & Custom Software.

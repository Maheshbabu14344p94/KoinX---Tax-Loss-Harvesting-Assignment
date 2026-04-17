# KoinX Tax Loss Harvesting Assignment

A responsive React + TypeScript implementation of the Tax Loss Harvesting interface with mocked APIs, live selection logic, and real-time pre/post harvesting comparison.

## Live Demo

- Deploy this project on Vercel or Netlify and add your link here.
- Example format: https://your-app-name.vercel.app

## Tech Stack

- React 19
- TypeScript
- Vite
- Plain CSS (custom responsive styling)

## Features Implemented

- Pre-Harvesting card powered by Capital Gains API mock.
- After-Harvesting card that updates in real-time from selected holdings.
- Correct gain update logic:
  - Positive gain is added to profits.
  - Negative gain is added to losses (absolute value).
- Net Capital Gains and Realised Capital Gains for both STCG and LTCG.
- Savings banner shown only when realised gains reduce after selections.
- Holdings table from mock Holdings API with:
  - Asset info (logo, coin, coin name)
  - Holdings and average buy price
  - Current price
  - STCG and LTCG gain + balance
  - Amount to sell auto-populated on row selection
- Row checkbox selection and Select All checkbox in header.
- View All / Show Less functionality for holdings list.
- Loader and error states with retry support.
- Mobile responsive layout.

## Project Structure

- src/App.tsx: Main screen and interaction logic.
- src/api/mockApi.ts: Mock API responses and simulated latency.
- src/types.ts: Shared type definitions.
- src/utils/capitalGains.ts: Capital gains calculation utilities.
- src/style.css: Complete UI styling.
- src/main.tsx: React entry point.

## Setup Instructions

1. Install dependencies:

   npm install

2. Start development server:

   npm run dev

3. Build production bundle:

   npm run build

4. Preview production build locally:

   npm run preview

## API Mocking Approach

Two mock APIs are created in src/api/mockApi.ts:

- fetchHoldings(): returns holdings data with generated row ids after a delay.
- fetchCapitalGains(): returns initial capital gains payload after a delay.

This keeps the app fully functional without backend dependencies.

## Business Logic Notes

- Pre-Harvesting card always reflects the base capital gains response.
- After-Harvesting starts as a mirror of pre-harvesting.
- Each selected holding updates STCG/LTCG independently:
  - gain >= 0 -> profits += gain
  - gain < 0 -> losses += abs(gain)
- Net for each period is profits - losses.
- Realised capital gains is net STCG + net LTCG.
- Savings appears only if:

  preRealised > postRealised

## Assumptions

- All values are represented in INR format for display.
- Loss values from the Capital Gains API are already positive buckets.
- Holdings can include repeated coin symbols, so a unique id is generated per row.
- Select All applies to all holdings, not only currently visible rows.

## Screenshots

Capture and include screenshots from your local run after opening the app:

- Desktop view with both cards and table
- Selected rows showing updated after-harvesting values
- Mobile responsive view

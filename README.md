# myCash

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

A minimalist, local-first personal finance tracker for iOS built with **React Native**, **Expo Router**, and **SQLite**. Designed for fast expense and income logging, clear category analytics, and flexible period filtering—with zero cloud accounts or external servers.

---

## Features

- **Fast Transaction Entry** — Add, edit, or delete income and expenses in a few taps with category icons, date picker, optional notes, and haptic feedback.
- **Local-First SQLite Storage** — All transactions, categories, and preferences are stored on-device via `expo-sqlite`. Monetary values are stored as integer minor units to prevent floating-point rounding issues.
- **Interactive Analytics** —
  - Interactive **Donut Chart** breaking down expenses/income by category with percentage shares and tap-to-highlight.
  - **Bar Chart** showing spending and income dynamics over time (hourly buckets for a day, daily for week/month, monthly for a year).
- **Flexible Period Filtering** — Switch between **Day**, **Week**, **Month**, **Year**, or a **Custom** date range, and step backward/forward across periods.
- **Searchable History** — Filter transactions by type (`All` / `Expense` / `Income`), category, period, or keyword search across notes and categories, grouped by day.
- **Multi-Currency & Multi-Language** —
  - Currencies: **BYN (`Br`)**, **USD (`$`)**, **EUR (`€`)**
  - Languages: **Belarusian (`be`)**, **Russian (`ru`)**, **English (`en`)**
- **8 Appearance Themes** — System, Light, Dark, Emerald, Sunset, Soft Pink, Ocean, and Lavender.
- **Custom Categories & Data Safety** — Create custom categories with icons and colors, export transactions to UTF-8 CSV via the native iOS share sheet, and protect against accidental deletion with a two-step confirmation flow.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Expo SDK 58 (`expo-router`, TypeScript) |
| UI & Icons | React Native 0.88, `@expo/vector-icons` (Ionicons) |
| Charts | Custom interactive SVG components (`react-native-svg`) |
| Database | `expo-sqlite` (`mycash.db`) |
| Date Picker | `@react-native-community/datetimepicker` |
| Export & Feedback | `expo-file-system`, `expo-sharing`, `expo-haptics` |
| Testing | Node.js test runner via `tsx` |

---

## Project Structure

```text
myCash/
├── app/
│   ├── _layout.tsx             # Root stack navigator & AppProvider
│   ├── +not-found.tsx          # Fallback route
│   ├── transaction-modal.tsx   # Add / edit / delete transaction modal
│   └── (tabs)/
│       ├── _layout.tsx         # Bottom tab navigator
│       ├── index.tsx           # Home: period summary & recent transactions
│       ├── analytics.tsx       # Analytics: Donut & Bar charts
│       ├── history.tsx         # History: search, filters & daily sections
│       └── settings.tsx        # Settings: currency, language, themes, CSV & reset
├── src/
│   ├── __tests__/
│   │   └── domain.test.ts      # Unit tests for periods, analytics, formatters, i18n
│   ├── components/
│   │   ├── BarChart.tsx        # Interactive SVG bar chart
│   │   ├── DonutChart.tsx      # Interactive SVG donut chart
│   │   ├── PeriodSelector.tsx  # Preset pills, period stepping & custom range picker
│   │   └── TransactionRow.tsx  # Transaction list item
│   ├── context/
│   │   └── AppContext.tsx      # Global app state & SQLite synchronization
│   ├── db/
│   │   ├── client.ts           # SQLite initialization & initial demo seeding
│   │   ├── repository.ts       # Typed CRUD operations
│   │   └── schema.ts           # SQL schema & default category seeds
│   ├── i18n/
│   │   └── translations.ts     # Belarusian, Russian & English translations
│   ├── theme/
│   │   └── palette.ts          # 8 color theme palettes
│   ├── types/
│   │   └── models.ts           # Domain TypeScript types
│   └── utils/
│       ├── analytics.ts        # Summary, category & time-series aggregations
│       ├── formatters.ts       # Currency formatting, input parsing & CSV builder
│       └── periods.ts          # Period bounds & navigation helpers
├── app.json                    # Expo app configuration
├── eas.json                    # EAS Build & Update profiles
└── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 or newer recommended)
- [Expo Go](https://apps.apple.com/app/expo-go/id982107779) installed on your iPhone (or an iOS Simulator on macOS)

### Installation

```bash
git clone https://github.com/dzxtckfdd/myCash.git
cd myCash
npm install
```

### Running Locally

Start the Metro bundler:

```bash
npx expo start
```

Scan the QR code with the iOS Camera app to open **myCash** in Expo Go (ensure your computer and iPhone are on the same Wi-Fi network, or run `npx expo start --tunnel`).

---

## Scripts & Verification

```bash
# TypeScript typecheck
npm run typecheck

# Run domain unit tests
npm test

# Diagnose Expo dependencies and config
npx expo-doctor
```

---

## Publishing & Building with EAS

Publish an OTA update for Expo Go / preview builds:

```bash
eas update --platform ios --branch preview --message "release"
```

Create a standalone iOS build (requires an Apple Developer account):

```bash
eas build --platform ios --profile preview
```

---

## License

This project is licensed under the [MIT License](LICENSE).

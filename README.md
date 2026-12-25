# Expense Tracker App

A cross-platform mobile expense tracker built with React Native (Expo).

## Features
- Add, edit, and delete expenses
- Categorize expenses and filter by date/category
- Analytics dashboard: spending by category, a daily trend chart, total spent
- Subscriptions: weekly, monthly or yearly charges, added to your expenses on each billing date (including past ones), with monthly and yearly cost and upcoming charges
- History: monthly totals with change from the previous month and a category breakdown
- Projection: expected spending by month end and for the next two months, from your recent daily average plus scheduled subscription charges
- Data saved on the device, including the chosen language
- Built on the ACME design system (Inter type, graphite surfaces, ink for actions, blue for interaction): an app bar and tables on tablets and desktop web, a tab bar, lists and bottom sheets on phones. Light theme only, like the system
- 13 languages (English, Chinese, Hindi, Spanish, Arabic, French, Bengali, Portuguese, Russian, Urdu, Indonesian, German, Japanese) with right-to-left layout for Arabic and Urdu; follows the device language, switchable from the app bar
- Currency, numbers and dates formatted for the selected language, with currency taken from the device region
- GitHub Actions pipeline for iOS and Android builds

## Getting Started

### Install dependencies
```bash
npm install
```

### Run the app
- For Android: `npm run android`
- For iOS: `npm run ios` (requires macOS or use Expo Go)
- For Web: `npm run web`
- Or start the Expo dev server: `npm start`

### Run tests
```bash
npm test
```

### Project Structure
```
assets/           # App icons and images
.github/workflows/ # CI pipeline for Expo builds
App.js            # App shell: saved state, pages and dialogs
Navigation.js     # App bar and phone tab bar
OverviewView.js   # Totals, category breakdown, trend and transactions
HistoryView.js    # Monthly history and projection
SubscriptionsView.js # Subscription costs and upcoming charges
ExpenseSheet.js, SubscriptionSheet.js # Add, edit and delete dialogs
theme.js          # Design tokens (ACME) and styles
controls.js, icons.js # Shared buttons, table, list, badge, sheet; outline icons
fields.js, fields.web.js # Form fields: typed dates and inline options on phones, browser controls on the web
i18n.js           # Translations and locale formatting
storage.js        # Saving and loading data on the device
amount.js         # Amount parsing (tested by amount.test.mjs)
dates.js, subscriptions.js, insights.js, model.js # Dates, charge schedule, history/projection, saved-data checks (tested by *.test.mjs)
app.json          # Expo app config
index.js          # Entry point
package.json      # Dependencies and scripts
```

## CI/CD Pipeline
- Pull requests to `main`/`master` run the tests and check that the app bundles for iOS, Android and web.
- Pushes to `main`/`master` run the tests and build the Android app with Expo Application Services (EAS). The number of EAS builds per month is limited, so pull requests don't use them.
- Artifacts are uploaded for download.
- Configure your Expo token as a secret named `EXPO_TOKEN` in your GitHub repo.

See `.github/workflows/expo-build.yml` for details.

---

Feel free to extend the app with authentication, budgets, or more analytics!
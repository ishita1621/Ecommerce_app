# Forma — Everyday, considered.

A responsive React + TypeScript storefront built with Vite, Material UI, React Router, and Axios. Product details are fetched from the public [DummyJSON Products API](https://dummyjson.com/docs/products); the service layer adapts its API response to the app's shared product type. Cart contents, a demo account, and demo orders are stored locally in the current browser.

## Run the project

Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To check the strict TypeScript project and create a production build, run:

```sh
npm run build
npm run lint
```

## Demo behavior

- Create an account with any name, valid email, and password at least eight characters long, or sign in with any valid email and password.
- This is a frontend-only authentication demonstration. It has no authentication server, does not transmit or store passwords, and is not suitable for real credentials.
- Checkout saves an order to this browser only. No payment information is collected, and no payment is made.
- Products require an internet connection to DummyJSON. Cart and order data remain in this browser's local storage.

## Project map

```text
src/
├── components/      Reusable navigation, product, feedback, and route components
├── context/         Shared cart, demo account, and order state
├── hooks/           Product API loading hooks
├── pages/           Home, collection, details, cart, account, checkout, and order screens
├── services/        Typed Axios API functions
├── types/           Shared application and API data types
├── utils/           Currency, date, and display formatting
├── App.tsx          Route table
├── main.tsx         React entry point, app providers, and MUI theme
└── styles.css       Responsive storefront styling
```

The root TypeScript configuration references separate browser-app and Vite-config configurations. `tsconfig.app.json` enables strict checking for `.ts` and `.tsx` source files; `tsconfig.node.json` checks `vite.config.ts`.

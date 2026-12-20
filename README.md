# Nook & Form

A warm, modern home décor storefront built with nopCommerce 5.00.2 and ASP.NET Core. The customized Flexo theme combines neutral colors, editorial typography, responsive layouts, and subtle motion.

## Features

- 4 main categories and 60 curated products in the original store database
- Video hero, editorial homepage, brand story, and responsive product cards
- Product search, filtering, sorting, wishlist, comparison, and shopping cart
- Checkout, inventory tracking, discount vouchers, and PayPal Sandbox integration
- English and Arabic localization
- Jotform-powered Nook Assistant with bilingual shopping guidance
- nopCommerce administration for products, customers, and orders

## Project structure

```text
nopCommerce_5.00.2_Source/
  src/
    NopCommerce.sln
    Libraries/                 Core services and data access
    Plugins/                   Plugin source projects
    Presentation/Nop.Web/      Storefront and administration
      Themes/Flexo/            Customized views
      Controllers/             Shop and assistant endpoints
      wwwroot/                 Styles, scripts, images, and video
```

## Run locally

### Prerequisites

- .NET SDK 10.0.401 or a compatible SDK allowed by `global.json`
- SQL Server or a supported nopCommerce database provider
- Visual Studio with ASP.NET workload, or the .NET CLI

### Setup

1. Clone the repository and open `nopCommerce_5.00.2_Source/src/NopCommerce.sln`.
2. Restore the store database from the project owner's backup, or configure a new database through the nopCommerce installation screen. The repository does not contain the production connection string or a database backup. A fresh installation will not include the original catalog, orders, or settings.
3. Run the `Nop.Web` project. The configured local address is `https://localhost:59579`.

From the source directory, the CLI alternative is

```powershell
dotnet restore .\src\NopCommerce.sln
dotnet run --project .\src\Presentation\Nop.Web\Nop.Web.csproj
```

## Shopping assistant

Nook Assistant is hosted by Jotform AI and embedded using the Jotform widget. Enable the widget in the nopCommerce administration and paste the agent's published embed code. Its answers depend on the knowledge and tools configured in Jotform. Catalog changes require updating the knowledge base unless a live integration is configured. No Ollama installation is required.

## PayPal Sandbox

Create a sandbox REST application in the [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/). Configure PayPal Commerce in the admin payment methods and enable sandbox mode. Supply credentials to the server process using `NOOK_PAYPAL_SANDBOX_CLIENT_ID` and `NOOK_PAYPAL_SANDBOX_CLIENT_SECRET`. Use a supported checkout currency such as USD. Card checkout availability depends on PayPal eligibility.

Use sandbox accounts and [PayPal card testing](https://developer.paypal.com/credit-card-number-generator/) for test payments. Never enter real card data or commit credentials.

## Store administration

Visit `/admin` to manage catalog items, categories, orders, customers, discounts, and payment settings. The original database includes the `DANA15` discount voucher.

## Security and data

Database credentials, actual `.env` files, local build outputs, and private payment credentials are excluded from Git. Back up and transfer the database separately through a secure channel. Product imagery is intended for the demonstration storefront.

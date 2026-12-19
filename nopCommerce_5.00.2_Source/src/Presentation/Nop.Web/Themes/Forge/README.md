# FoxNetSoft Forge - B2B and industrial theme for nopCommerce 5.00

A free storefront theme by FoxNetSoft for wholesale, electrical supplies, industrial parts, hardware and
distributors: navy and steel with a safety-yellow accent, compact type, a big keyword / model / part-number
search, an "All products" department menu, catalogue tables, volume pricing and one-click re-order.
It works on its own; the optional companion plugin **FoxNetSoft.ThemeForge** ("Forge Theme Settings") adds
colour presets, layout and density options, the service strip, solution banners, the trade-account strip,
the top-bar phone and text, and custom CSS.

## Install

1. Admin > Configuration > Local plugins > **Upload plugin or theme**, choose `foxnetsoft.themeforge.zip`.
   It contains the theme (`Themes\Forge`) and the plugin (`Plugins\FoxNetSoft.ThemeForge`).
   Without the upload: copy the folder `Forge` to `<site>\Themes\` (and the plugin folder to `<site>\Plugins\`).
2. Admin > Configuration > Settings > General settings > **Store theme**: choose *FoxNetSoft Forge*
   (per store in a multi-store installation). Restart the application once after copying the files.
3. Optional: install *Forge Theme Settings* in Local plugins and set the theme up on its configure page
   (FoxNetSoft > Forge theme > Settings). No serial number is needed: the theme and the plugin are free.
4. Recommended catalogue settings for B2B (Admin > Configuration > Settings > Catalog settings):
   *Default view mode* = **list** (the catalogue table), *Show SKU on catalog pages* = on,
   *Show SKU on product details page* and *Show manufacturer part number* = on.
5. Click through the home page, a category (grid and list), a product, the cart, the checkout and My account once.

The theme has `"SupportRTL": true`: one stylesheet serves left-to-right and right-to-left languages.

## What the theme changes

Views overridden (each started as a copy of the nopCommerce 5.00 default view; every widget zone,
id, class and script hook of the default view is kept):

| View | Change |
|---|---|
| `Views/_ViewImports.cshtml` | copy of nopCommerce's |
| `Views/Shared/Head.cshtml` | one stylesheet (`styles.css`) for LTR and RTL; Swiper and jQuery UI CSS as the default theme |
| `Views/Shared/_Root.cshtml` | header wrapper (sticky), the main menu as the "All products" panel / mobile drawer, back to top, `forge.js` |
| `Views/Shared/_Header.cshtml` | top bar (contact, tax switch, currency, language), main bar (logo, All products, part-number search, links), buyer toolbar |
| `Views/Shared/Components/HeaderLinks/Default.cshtml` | icon + two-line buttons (contact, account, wishlist, cart) with counters, account menu |
| `Views/Shared/Components/SearchBox/Default.cshtml` | placeholder "Search by keyword, model or part number" only |
| `Views/Shared/Components/TaxTypeSelector/Default.cshtml` | the tax display type as an "Excl. tax / Incl. tax" switch (same URLs as the default select) |
| `Views/Shared/Components/CustomerNavigation/Default.cshtml` | buyer card (name, company) and zone `forge_account_navigation_top` above the account menu |
| `Views/Shared/Components/Footer/Default.cshtml` | trade-account strip zone, store column, footer menus, newsletter column, payment options, credits |
| `Views/Shared/_ProductBox.cshtml` | card with SKU, stock (nop's own stock text), minimum quantity, "Your price", tax label, quantity stepper |
| `Views/Catalog/_ProductsInGridOrLines.cshtml` | list view mode = catalogue table with a header row |
| `Views/Home/Index.cshtml` | category band, trade counter (HomepageText + order by part number), new zones |
| `Views/Product/ProductTemplate.Simple.cshtml` | part-number plate under the name, buy box with price basis, volume pricing, stock, quote zone; section jump bar |
| `Views/Product/_ProductTierPrices.cshtml` | volume pricing table (quantity range, unit price, saving) |
| `Views/Product/_Availability.cshtml` | class `stock--out` on an out-of-stock product |
| `Views/Order/CustomerOrders.cshtml` | a **Re-order** button on every order (nop's `/reorder/{id}`, when re-ordering is allowed) |

Everything else (search, cart, checkout, account pages, blog, topics, ...) is styled by CSS only.

## nopCommerce 5.00 B2B features and the theme

| Feature | How Forge shows it |
|---|---|
| Price lists, customer-role prices (5.00 applies them inside the price) | "Your price" for signed-in buyers; guests see "Sign in for your business price" |
| Tier prices | "Volume pricing" table, the row of the entered quantity highlighted |
| Tax display type | "Excl. tax / Incl. tax" switch, "excl. tax" labels (when nop adds no tax suffix), toolbar note |
| Search by SKU / manufacturer part number | header search and the home "Order by part number" card |
| Re-order | yellow Re-order button in the order list and on the order details page |
| Company and VAT number fields | styled on register / customer info; company shown in the account card |
| PunchOut (nop plugin Misc.PunchOut) | the procurement cart's "Submit for approval" button styled |
| Request for quote (nop plugin Misc.RFQ) | cart button, request and quote pages in My account styled |
| Per-vendor cart, desired delivery date, wishlist rename (new in 5.00) | styled |

## Widget zones added by Forge

| Zone | Where | Filled by |
|---|---|---|
| `forge_header_topbar` | top bar, after "Contact us" | companion plugin (phone, text) |
| `forge_header_toolbar` | buyer toolbar | a quick-order / quote plugin |
| `forge_home_hero` | home page, after `home_page_top` | sliders (FoxNetSoft SliderManager, nop's Swiper widget) |
| `forge_home_quickorder` | home "Order by part number" card | a quick-order plugin (future) |
| `forge_home_usp` | home page, below the trade counter | companion plugin (service strip) |
| `forge_home_promo` | home page, between featured products and best sellers | companion plugin (solution banners) |
| `forge_product_quote` | product buy box, under Add to cart | FoxNetSoft Request For Quotation (set its zone to this) |
| `forge_account_navigation_top` | above the account menu | a company-account plugin (future) |
| `forge_footer_cta` | above the footer columns | companion plugin (trade-account strip) |
| `forge_footer_about` | footer, first column | companion plugin (footer text) |

The trade counter shows the topic **HomepageText** (Admin > Content management > Topics): its title becomes
the heading, its body the text. Without it the "Order by part number" card takes the full width.

## Customising

Everything reads CSS custom properties defined in `:root` at the top of `Content/css/styles.css`.
Override them in the plugin's *Custom CSS* field, or in a small stylesheet of your own:

```css
:root {
  --forge-primary: #143a66;        /* main bar, buttons, links */
  --forge-band: #0b2340;           /* top bar, category band, footer */
  --forge-accent: #ffc20e;         /* search and add-to-cart buttons, counters, highlights */
  --forge-on-accent: #161616;
  --forge-steel: #e4e8ed;          /* buyer toolbar, table heads */
  --forge-surface / -surface-2 / -surface-3, --forge-border, --forge-text / -text-muted, --forge-link
  --forge-radius-sm / -md / -lg (2 / 3 / 4 px), --forge-chamfer (cut corners)
  --forge-font / --forge-font-heading (Bahnschrift DIN-like) / --forge-font-mono (part numbers)
  --forge-container: 1440px;       /* page width */
  --forge-grid-min: 220px;         /* minimum product card width */
  --forge-ctl-h: 38px;             /* inputs and buttons */
}
```

Classes on `<html>` (set by the plugin, or by hand in a custom layout):
`forge-preset-navy|steel|carbon|copper|machine`, `forge-sticky-header`, `forge-container-1280|1680|full`,
`forge-corners-sharp|rounded`, `forge-font-system|humanist|condensed`, `forge-density-comfortable`,
`forge-header-light` (white main bar for a dark logo), `forge-grid-3|5|6`, `forge-hide-payments`,
`forge-hide-taxlabel`, `forge-hide-pricenote`. `html[data-forge-preset="steel"]` works too.

Images: replace `Content/images/logo.png` (white wordmark for the dark main bar; or upload a logo in General
settings - with a dark logo choose the Light main bar), the payment marks in `Content/images/payments/*.svg`
(neutral text badges incl. Invoice and Purchase order - use the official marks your payment provider allows), and the
icons in `Content/images/icons/*.svg` (24 x 24, 2 px square-cap strokes, used as CSS masks).

## Files

```
theme.json, preview.jpg
Content/css/styles.css   all styles (tokens, presets, components, pages, B2B pages, plugin skins, RTL)
Content/css/print.css    printed order details
Content/js/forge.js      sticky header, All-products panel / drawer, counters, back to top, quantity steppers,
                         volume-pricing highlight, category band arrows, part-number copy, mobile buy bar (no dependencies)
Content/images/          logo, icons, payment marks, tread-plate pattern, loading spinner
Views/                   the overrides listed above
```

## Notes

- No web fonts are downloaded (system font stacks only; Bahnschrift ships with Windows 10 and later, other systems
  fall back to DIN Alternate, Roboto Condensed or Arial Narrow).
- The product box reads the product once more (`IProductService.GetProductByIdAsync`, served from nop's cache) for
  the stock text and the minimum quantity.
- The catalogue quantity box feeds nop's own `addproducttocart/catalog/{productId}/{type}/{quantity}` route.
  Products that need attributes, a quantity from a list, rental dates or a quantity above the entered one are sent to
  the product page by nopCommerce, as without the theme.
- The plugin writes a small inline `<style>` (custom colours, custom CSS) into the head. A store with a strict
  Content-Security-Policy must allow it (nonce or `style-src 'unsafe-inline'`). The presets need no inline code.
- "Powered by nopCommerce" stays in the footer as the nopCommerce licence requires, unless the store has a
  copyright removal key.
- "Designed by FoxNetSoft" (a `nofollow` link) can be removed with *Hide theme developer* on the plugin's
  configure page, card Footer.

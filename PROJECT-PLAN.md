# SC Bazar Customer Website — Master Plan

## Purpose

Build a professional, mobile-first customer grocery website with Next.js. The Flutter admin/ERP will be built separately later, but the customer pages and their admin/backend requirements will be planned together from the beginning.

Use the existing single Supabase project. Do not create demo products, customers, or orders. Do not change the existing Flutter project at `D:\hi_speed_erp`.

## Brand and design direction

- Brand: SC Bazar — Smart Community Bazar.
- Start from the supplied logo. Use its green and orange as brand anchors; confirm exact color tokens and text/background contrast before implementing the UI.
- Build an original design informed by grocery-commerce conventions, not a copy of any reference site.
- Prioritize clear product discovery, easy add-to-cart actions, trustworthy delivery information, readable Bangla/English content as agreed, and consistent behavior on phone and desktop.
- Reserve image dimensions to avoid layout shifts; optimize images and load below-the-fold imagery lazily where appropriate.

## Research references

- Chaldal homepage, observed as a Bangladesh grocery-commerce reference for search, category discovery, offers, delivery/value information, FAQs, and customer support: https://chaldal.com/
- Next.js Image component guidance: https://nextjs.org/docs/app/api-reference/components/image
- web.dev guidance on avoiding Cumulative Layout Shift: https://web.dev/articles/optimize-cls
- web.dev guidance on browser-level image lazy loading: https://web.dev/articles/browser-level-image-lazy-loading
- Supabase Row Level Security guidance: https://supabase.com/docs/guides/database/postgres/row-level-security

These are references for patterns and technical decisions, not assets or templates to reproduce.

## Delivery process

1. Agree on business decisions that affect pages and data: sales area, languages, delivery/collection rules, payment methods, customer sign-in needs, and product information available.
2. Build the shared shell one piece at a time: responsive navbar first, footer next, then only the sections requested by the user. Approve the design before implementing each piece.
3. Before implementing each page, prepare and review a page specification (PDF) covering:
   - Purpose, audience, URL, and page sections.
   - Mobile and desktop layouts and interaction behavior.
   - Loading, empty, validation, unavailable, and error states.
   - Data required and the read/write operations.
   - Which content or controls the future admin can manage.
   - Supabase tables/relations, access rules, image handling, and any server-side operation.
   - Acceptance checks for responsive behavior, accessibility, SEO, and performance.
4. Implement only the approved page and its directly required backend contract. Validate it before moving to the next page.
5. Keep customer-facing reads separate from privileged writes. Never put a Supabase `service_role` key in browser code. Enable and test RLS and appropriate grants for exposed tables.

## Proposed customer page map and admin/backend ownership

| Shared site component | Customer experience | Planned admin-managed content/data |
| --- | --- | --- |
| Navbar | Brand mark, product-name autocomplete search with 10 results per dropdown page and pagination; the server filters a 60-second cached minimal active-product index instead of querying Supabase for each settled keystroke. Also includes the category entry point, Home/Hot Deals/Combo Package/Top Selling Product/Contact links, support, wishlist/cart/account actions; mobile uses an accessible navigation drawer | Hardcoded for launch; no Navbar admin/backend work. Revisit only if the business later needs editable links or announcement content. |
| Footer | Brand summary, support/account/quick links, contact details, payment methods | Hardcoded for launch; no Footer admin/backend work. Contact details and supported payment methods are supplied by the business. |

| Customer page/area | Customer experience | Planned admin-managed content/data |
| --- | --- | --- |
| Home | Brand header, search, hero campaign, category entry points, selected product shelves, trust/delivery information, FAQ and footer | Hero slides (image, mobile image/crop, title, description, CTA label/link, order, enabled state, start/end time); homepage section order/visibility; selected categories/products; trust messages; FAQ entries |
| Category/product listing | Browse products, category navigation, search results, sorting/filtering, pagination or incremental loading | Categories and hierarchy; product/category assignment; product visibility; price and stock; merchandising order; offer labels |
| Product detail | Product images, name, size/unit, price/offer, availability, quantity and add-to-cart | Product copy, SKU/barcode if used, images, unit/pack size, current price, sale price/schedule, stock/availability, published state |
| Cart | Review items, change quantities, remove items, show subtotal and relevant delivery information | Delivery fee/threshold and cart rules, only after business rules are confirmed |
| Checkout and confirmation | Customer details, delivery address/slot if applicable, payment choice, final order review and order result | Delivery zones/slots/rules and payment configuration; orders must be created/validated server-side and stock changes handled safely |
| Sign-in/account/orders | Sign-in if required, profile, addresses, order list/details and status | Customer/profile access, order status and support content; customer data is private and scoped by RLS |
| Help, contact, about, FAQ and policies | Support details, service information and policy pages | Editable text, links, FAQ order/visibility, contact channels and relevant settings |

This is a proposal, not a final feature commitment. Confirm business rules before defining final schema or checkout behavior.

## Initial backend planning principles

- Keep the customer site and future Flutter admin/ERP on the same Supabase project and schema.
- Use the Supabase publishable key in client-facing code with RLS enabled; keep any secret/service-role key server-only and out of the website's public environment.
- Keep separate lazy browser and request-scoped server clients; add cookie-based Supabase SSR/auth handling when sign-in and protected pages are planned.
- Model products, categories, product images, prices/availability, homepage campaigns/sections, FAQs, and settings only to the level required by approved pages.
- Store image paths/URLs as data. Use new/versioned object paths when an image is replaced so long browser/CDN caches cannot show stale content.
- Give public visitors read access only to published customer-facing content. Restrict admin mutations to authorized staff; restrict customer profile/order reads to their owner.
- Keep secrets server-side. Validate checkout and order transitions on a trusted server/database path; do not trust browser-submitted price or stock values.
- Plan migrations and RLS policies before applying schema changes to the single Supabase project. Protect real records and avoid destructive test operations.

## Homepage hero slider and promotional image — approved

### Customer website

- Follow the supplied reference: a large clickable carousel beside one smaller clickable promotional image on desktop. The proposed layout is a roughly 2:1 grid with aligned image heights.
- On narrow screens, stack the carousel first and the promotional image below it. Use the same image at all screen sizes and fit it without cropping off poster content.
- Provide exactly three slider positions, in admin-defined order. Automatic advance interval: 2.5 seconds.
- Provide previous/next controls and slide indicators, with keyboard operation. Do not show a pause/resume button. Auto-rotation pauses temporarily while hovered, focused, or in a hidden browser tab, and remains off when reduced motion is preferred; it resumes when appropriate. Each whole image is one link.
- Each slide and the side promotion independently link to exactly one main category, subcategory, or product. Main-category destinations show products from that category and its subcategories; subcategory destinations show only that subcategory; product destinations open the product detail page.
- Fetch only active, publishable promotion records from Supabase. Optimize the Storage images through `next/image`, restricted to the homepage-promotions bucket, so optimized variants can be cached and reused. Use new Storage object paths when replacing images to avoid stale cached variants; keep the first carousel image prioritized and product poster banners lazy-loaded. Render responsive images with useful alternative text. Do not insert demo promotions; if no real promotion is configured, keep the section empty/hidden.

### Our Categories section — implemented

- Show active main categories only, ordered by `sort_order` and then name. Subcategories remain available inside their main-category listing rather than appearing as duplicate homepage cards.
- Each card uses its real category name and image from Supabase and links to `/category/{main-category-slug}`. Do not show demo categories; categories without an image are omitted until an image is configured.
- The responsive horizontal carousel supports manual previous/next controls, a `View all` link to `/categories`, and auto-scroll every 3.5 seconds. Auto-scroll pauses while hovered, focused, in a hidden browser tab, or when reduced motion is preferred; it resumes automatically when appropriate.
- Category artwork is cropped into equal-sized circles. While fewer than seven main categories are configured, the carousel repeats the real categories enough times to provide at least nine cards and keep desktop scrolling usable; visual repeats are hidden from assistive technology and keyboard tab order.
- Category images use the `category-images` public-read Storage bucket. The category row stores the object path in `image_path`; uploads, replacement, and deletion are limited to authenticated staff through Storage policies.
- `/categories` provides a searchable directory of active main categories. Categories without an image remain visible there with a letter placeholder, even though the homepage carousel omits them.

### Category product listing — implemented

- `/category/{main-category-slug}` lists active products assigned to the main category and its active direct subcategories. `/category/{main-category-slug}/{subcategory-slug}` lists products assigned only to that active subcategory. Invalid or inactive category paths render the Not Found page.
- Match the supplied category-page reference with a breadcrumb/title, filter sidebar, sort toolbar, adaptive product grid, loading skeleton, empty state, and retryable error state. Reuse the shared Hot Deals product card; collapse filters behind a count-bearing toggle on tablet/mobile and show removable active-filter chips.
- Filter by price, active child categories (main-category pages only), Top Selling (`is_top_selling`), Premium (`is_premium`), and valid offers (`offer_price < price`). Category selections are ORed; separate filter groups are ANDed.
- Sort by default name order, newest (`created_at`), or current selling price low/high. Paginate 16 products per page. Keep filter, sort, and page selections in the URL with native history updates, Back/Forward support, and normalization of invalid/stale query values; clearing filters preserves the selected sort.
- The current product schema has no brand field/table or explicit new-arrival flag, so do not display Brand or New Arrival filters unless the schema is extended. `created_at` supports Newest sorting but is not treated as an arrival flag.
- Cache category-specific product records for 60 seconds; filter, sorting, and pagination do not issue a new Supabase query for each client-side filter change.
- Optimize product images with `next/image`, allow only the public `product-images` Supabase Storage path, and size requests for the responsive listing grid. Invalid category routes retain the streaming Not Found UI and `noindex`; Next.js may return HTTP 200 when a not-found result occurs after streaming begins.

### Hot Deals section — implemented

- Show active products with a valid `offer_price` and image in pages of four standard product cards, not the Top Selling mosaic. Place the homepage shelf immediately below the benefit tiles. It auto-advances page-by-page, with pagination dots, arrow controls, and a `View all` link to `/offers`.
- `/offers` lists the same discounted products with the standard product grid, sorting, and pagination.

### Combo Package Deals section — implemented

- Place `COMBO PACKAGE DEALS` after the two homepage product poster banners. Show four standard bundle cards per homepage page with pagination dots, arrow controls, auto-scroll, and a `View all` link to `/combo-deals`.
- Store each bundle separately from regular products in `combo_deals`; connect two or more products with quantities and order in `combo_deal_items`. Bundles use a dedicated image in the `combo-deal-images` Storage bucket; the six seeded demo bundles use local SVG artwork until replaced with uploaded images.
- Compare the combo price against the sum of each included product's current selling price (offer price when valid, otherwise regular price), multiplied by quantity. Display savings only when that total exceeds the combo price.
- Cards link to `/combo-deals/{slug}` and list included product names and quantities. Add-to-cart and `Wishlist` actions are available both on the card and the combo detail page.
- Combo cart lines use browser-local storage and keep the combo as one item at its current package price. Cart and wishlist can also hold regular products; both remain browser-specific and are not synced to customer accounts.
- Six sample bundles and their prices are defined in `20261219151000_seed_demo_combo_deals.sql`; run that migration in the storefront Supabase project to add them.
- Flutter admin/ERP editing is deferred until the customer website is complete.

### Shared Product and Combo Details — implemented

- `/product/{slug}` and `/combo-deals/{slug}` use separate routes and data, with one shared responsive detail layout based on the supplied reference. Show one main image only; do not render a gallery or thumbnails.
- Product details display the current/offer price, quantity selector, description, usage, and benefits when available. Brand is omitted because the storefront product schema does not currently have a brand field.
- Combo details prioritize a clear “What's inside this combo” list with each product image, name, quantity, and item total before the purchase controls; show the package price and current savings.
- Both detail routes show up to twelve active products from the same category after the details section, in a horizontally scrollable carousel with arrow controls, swipe/scroll support, and pagination dots (four products per page on desktop, two on mobile). Combo recommendations use the categories of included products and exclude those included items; the carousel does not autoplay.
- Detail actions include `Add to Cart`, `Wishlist`, WhatsApp order, and Call for Order. `Buy Now` remains disabled until checkout exists. WhatsApp and Call use the supplied +8801913483915 number.
- `/cart` and `/wishlist` have basic product/combo functionality and live in separate component folders; their final visual design is deferred. Checkout/order submission and account-synced storage remain later work.

### Top Selling Products section — implemented

- Load only active products whose `is_top_selling` flag is true and which have an image path. Use the `product-images` public-read bucket to resolve each Storage path.
- Display up to six products per homepage layout: two vertical cards stacked in the left column, with four horizontal cards arranged in a 2-by-2 grid to the right. Full six-product layouts auto-scroll as a group every 3.5 seconds; an incomplete final group uses a regular responsive grid. At tablet and mobile widths, products use a two-column grid.
- Homepage and `/top-selling` product cards show product name and `Add to Cart`, `Add to Wishlist`, and `Compare` buttons with icons. The homepage's vertical cards show only the current price; horizontal homepage cards and `/top-selling` cards also show the original price for offers. Buttons remain visible but disabled until cart, wishlist, and comparison behavior is implemented.
- A `View all` link opens `/top-selling`; manual arrows, touch scrolling, keyboard scrolling, hover/focus and hidden-tab pauses, and reduced-motion support are included. There is no pause button; auto-scroll resumes when the shelf is no longer hovered/focused.
- Product cards have a subtle entrance animation and image hover zoom; all motion is disabled for customers who prefer reduced motion.
- Product cards link to `/product/{slug}`. Product detail actions work; the homepage and `/top-selling` product-card action buttons remain disabled until that card-level behavior is implemented.
- `/top-selling` keeps the standard responsive product-card grid, with active top-selling products six per page. It has numbered pagination plus previous/next controls. Sorting (`Featured`, name A–Z, price low-to-high, and price high-to-low) returns to the first page.
- The homepage includes three icon-led benefit tiles: quality at an affordable price, 24-hour delivery inside Dhaka city, and 100% fresh and organic products. They appear above Hot Deals, divide into a single horizontal row on desktop, and stack on narrow mobile screens.
- After Hot Deals, show up to two admin-configured product poster banners side-by-side on desktop and stacked on mobile. Each banner uses an image path from the existing `homepage-promotions` Storage bucket and links to one active product. The `home_product_banners` table provides two ordered slots and staff-only write access; the Flutter admin editor is not implemented yet.

### Approved product taxonomy

- Use one `categories` table with a self-referencing `parent_id`: null means main category; a parent reference means subcategory. Limit the hierarchy to exactly two levels.
- Each product belongs to one leaf category node. If a main category has subcategories, assign its products to those subcategories; the main-category listing aggregates products from all of its subcategories. A category without subcategories, such as Ghee, receives products directly.
- The catalog migration defines category/product identity and classification. Follow-up customer-facing product migrations add `price`, optional `offer_price`, `description`, `usage`, `health_benefits`, the `is_top_selling` / `is_premium` flags, and an optional product image path. The homepage-categories migration adds optional `image_path` to categories. Inventory, cost, returns, variants, and other ERP data remain separate planning work.
- The product/category routes are `/category/{main-category-slug}`, `/category/{main-category-slug}/{subcategory-slug}`, and `/product/{product-slug}`.
- Product fields beyond the approved customer-facing fields (stock, cost, images, variants, and so on) remain to be planned separately. Do not create demo categories or products.

### Supabase and image handling

- Keep three allowed slider positions (1–3) with image path, alternative text, destination, active state, and timestamps. Do not create sample records.
- Keep the single side promotion as a separate homepage setting/record with the same image, destination, and active-state fields.
- Promotion destinations will reference one real main category, subcategory, or product. The main-category/subcategory distinction is the selected category row's `parent_id`; both are stored as a category foreign key, while product uses a product foreign key. The admin will present these as three distinct choices, not manual URLs.
- Store Supabase Storage object paths in the database, not expiring or manually duplicated image URLs. Use a public-read bucket for customer-visible posters, while restricting uploads, replacement, and deletion to authenticated authorized staff through Storage policies.
- Upload replacements to a new object path, update the database reference, then remove the old object only after the update succeeds. This avoids stale browser/CDN cache showing an old poster.
- Public visitors get read-only access to active promotion records; Flutter admin writes require the project's staff authorization and RLS/Storage policies. The migration will check the trusted JWT `app_metadata.role` claim (`admin` or `staff`). Never expose a service-role key in either client app.
- The already-applied homepage migration uses category/product slugs. The new follow-up migration adds category/product foreign-key destinations while retaining legacy slug fallback; a category destination can reference either a main category or subcategory, with `parent_id` determining the route.

### Future Flutter admin page

- Add a `Website Content > Homepage Promotions` area with separate `Slider` and `Side promotion` sections.
- Slider management: preview/list the three positions, create/edit/delete, change display order, activate/deactivate, upload/preview the image, enter alternative text, and choose one main category, subcategory, or product.
- The side-promotion editor manages the single homepage slot and supports replacing its image, destination, and active state.
- Validate required image and destination before publishing; show clear upload/save/delete errors and require confirmation before deleting.
- Add category management for main categories and their subcategories. Product forms select one leaf category; promotion forms select one of the three target types from real catalog records.
- Product forms will manage the approved customer-facing price, offer price, description, usage, health-benefit text, product image, and top-selling/premium flags. Inventory, product cost, movement history, and returns belong to the separate future inventory/ERP design.
- Category management will also upload/replace each category's image and save its Storage object path. Main-category images are required to appear in the homepage carousel; subcategory images are optional.
- Category/product records and the admin authorization model must exist before these controls are implemented.

### Reference and implementation boundary

- The supplied layout matches the live homepage at [ghorerbazar.com](https://ghorerbazar.com/), which shows a carousel beside a linked promotional image. The earlier `ghorerbazarbd.com` address is not the live reference; use the `.com` site.
- Accessibility approach follows [W3C carousel guidance](https://www.w3.org/WAI/tutorials/carousels/); image delivery follows [Next.js Image guidance](https://nextjs.org/docs/app/api-reference/components/image) and [Supabase Storage access-control guidance](https://supabase.com/docs/guides/storage/security/access-control).
- Approved settings: exactly three slider positions, one image reused at all sizes, one main-category/subcategory/product destination per image, and a 2.5-second interval. Product assignment is one leaf category; taxonomy depth is two.
- The user has applied the homepage-promotion migration to the existing Supabase project. It created schema/policies only; no demo promotion records were added.
- The user applied the follow-up migration and the code now supports category/product IDs. The admin will offer main-category, subcategory, and product choices; category level is determined from the selected category's `parent_id`. Legacy slug-based promotion rows remain resolvable. Do not rerun or edit the original applied migration.
- Initial slide destinations are selected: `slide-image1.webp` → Oil > Mustard Oil, `slide-image2.webp` → Badam & Seeds, and `slide-image3.webp` → Ghee. The side poster `promotion-poster.webp` also targets Badam & Seeds for now. The manual setup SQL creates these category records and promotion rows; it has not been applied remotely.
- Uploaded main-category images map to `badam-seeds` → `badam and seeds category.webp`, `oil` → `oil category pic.webp`, and `ghee` → `ghee pic.webp`. Run `supabase/manual/set_homepage_category_images.sql` to save these paths without changing the homepage promotions.
- The future Flutter admin can change the side-poster destination to another main category, subcategory, or product.

## Proposed page-by-page order

1. Navbar.
2. Footer.
3. User-requested homepage sections, one at a time.
4. Category listings and product search.
5. Product details.
6. Cart.
7. Checkout and order confirmation (after delivery/payment rules are decided).
8. Account, order history, and support/static pages as required.

## Decisions to confirm before detailed page specs

- Delivery coverage, fee, minimum order, and available time slots.
- Payment options and whether customer sign-in is required before checkout.
- Product image storage and variants/units; timed-offer behavior; and inventory/stock rules.
- Navbar and customer-facing navigation language: English for the current design; confirm if the wider site should also offer Bangla.

## Current status

- Master plan saved; the responsive Navbar is the first implemented site component.
- Navigation labels are English per user preference; design follows the user-provided desktop reference and SC Bazar's green/orange palette.
- Footer uses a modern dark-green/orange layout with hardcoded contact details, Cash on Delivery / Manual Online Payment labels, and a copyright line.
- Supabase JS helpers are prepared. The user applied the homepage-promotion, catalog/destination, and category-image migrations. Initial homepage categories/promotions are configured with real records; no catalog demo data is hardcoded.
- Navbar/Footer content is hardcoded; nav destinations, product search, wishlist, cart, and account still need their own pages/backend before they are functional.
- Homepage slider, side-promotion, and Our Categories customer sections are implemented with three configured main categories. Category images use real Storage paths; no demo records are included.
- The customer-facing product-fields and product-image migrations have been applied. A manual script for 20 sample products was provided; the user has activated them and supplied description, usage, health benefits, and image paths. Only products with `is_top_selling=true` appear in the new homepage section.

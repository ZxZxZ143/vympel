# Project Skills & Lessons Learned

## Frontend Patterns That Work

### Cached page one with live pagination

* **When to use:** A public listing whose first page gets most traffic but which also supports `?page=N`.
* **How:** Keep `searchParams` out of the main route and export `revalidate`; rewrite requests that have the query (`has: [{type: "query", key: "page"}]`) to a sibling dynamic route. Pass the public path to client components as a prop. Throw on API failure, so ISR keeps the last good page instead of caching an error. Return `[]` from `generateStaticParams`, because the API is unreachable during the image build.
* **Why:** Reading `searchParams` makes the whole route dynamic. `useSearchParams` outside Suspense drops a static page to client rendering, and `usePathname` can see the rewritten path. The first brand page went from about 70 to 14 ms CPU per request, which matters with the 0.20 CPU storefront limit.

### Page-level JSON-LD in the App Router

* **When to use:** Adding schema.org data to a public storefront page.
* **How:** Build the object in `src/lib/structuredData.ts`, serialize with `serializeJsonLd` (escapes `<`), render `<script type="application/ld+json">` from the server page only behind `isSiteIndexingEnabled()`, and take the origin from `requireCanonicalSiteUrl()`. Verify with an indexing-enabled `next build` and grep `.next/server/app/<locale>.html`.
* **Why:** Keeps staging/default builds free of structured data and keeps URLs on the approved origin.

### Bound carousel image resources independently of card content

* **When to use:** Native lazy loading requests horizontally distant product originals, particularly under changed browser effective-connection conditions.
* **How:** Preserve four SSR images for the widest initial viewport; use Embla select/scroll/slidesInView/reInit events plus current slide geometry to activate visible cards and one neighbour per side. Keep activated product-ID/URL identities mounted. Defer only the image resource through noscript, not the card/text/actions. Leave GoodCard default-on for catalog grids. Without observers/API, retain native overflow and working controls; rebind listeners when empty/loading/data changes remount the viewport.
* **Why:** Lazy loading controls scheduling but does not enforce a horizontal request bound. SSR avoids first-view hydration delays, resource gating prevents far-body downloads, and identity-based retention keeps backward navigation stable. The four-image mobile bootstrap is an explicit small overfetch trade-off.

### Keep ECT independent from request throttling

* **When to use:** Comparing native lazy-image discovery under both 3G/4G effective type and controlled transport.
* **How:** Use CDP Network.emulateNetworkConditionsByRule for bytes/latency and the browser effective-type flag independently. Verify navigator.connection before navigation and at cutoff, and verify real transfer duration with a known-size frozen body. The deprecated combined emulation command can override the reported connection state. Reject mismatched profiles; do not relabel them. The durable carousel evidence gate also requires all matched tuples and checks negative controls.
* **Why:** Otherwise a nominal slow/3G sample can actually exercise 4G discovery policy.

### Separate component no-JS support from streamed page visibility

* **When to use:** Validating SSR/no-JS carousel behavior in Next App Router.
* **How:** Inspect hidden ancestors and compare the exact published application. Product recommendations in the existing Suspense stream remain in a hidden S:0 container without Next scripts; the homepage has no such ancestor. Test actual homepage native scrolling and noscript image decoding separately. Do not count decorative aria-hidden SVGs as hidden slides. Missing MutationObserver also breaks Playwright page.waitForFunction: use host-side polling to observe the actual component fallback.
* **Why:** A test-tool dependency or existing page streaming limitation must not be attributed to image discovery or silently hidden. [Protocol](tasks/carousel-discovery-2026-11-05/PROTOCOL.md)

### Distinguish fixed image bounds from sampled visibility

* **When to use:** Joining CDP request timestamps with periodically sampled DOM visibility during SSR streaming.
* **How:** For a fixed-position initial-window comparison, classify far URLs against the final styled initial carousel range, while retaining request-time visibility as a separate approximate observation. A preceding 200ms sample can still show zero layout in a hidden Next stream or pre-CSS stacked cards. Preserve such records and disclose the resolution instead of calling a valid adjacent cache hit a far request. Validate the complete request set independently and retain negative controls.
* **Why:** Sparse DOM timing must not silently redefine the resource-discovery contract or inflate savings.

### Audit the selected picture source separately from img fallback attributes

* **When to use:** Checking CMS responsive identities in browser evidence at mobile/desktop widths.
* **How:** `CmsResponsiveImage` selects its independent mobile `<source>` at `max-width: 639px`; the nested `img.srcSet` still describes desktop. Match a decoded mobile `currentSrc` to the unchanged locale/mobile baseline rather than the desktop manifest. The benchmark stores `currentSrc || src`, so an unloaded lazy image can expose fallback attributes without representing a fetched resource. Validate srcSet descriptors against encoded object metadata, use successful decode for readiness, and retain the actual network URL set for byte accounting.
* **Why:** A blanket same-family check falsely rejected 14 correct mobile CMS instances in the accepted ten-reference attempt. The source component and fresh baseline proved those instances unchanged; all 108 observations passed the corrected auxiliary auditor without changing or rerunning the benchmark. [Picture proof](tasks/ten-final-292d086-2026-11-05/picture-contract-diagnostic.json)

### Gate gallery controls on the hydrated carousel API

* **When to use:** Server-rendered product gallery buttons depend on React, Embla and the controlled Radix dialog.
* **How:** Render `aria-busy` and native disabled controls until Embla publishes the main API. Leave the composed Radix trigger in charge of opening the dialog. Hold JS chunks to exercise a real early pointer attempt, then wait for public readiness and a thumbnail state transition before testing pointer, keyboard, Escape, focus return and original loading. Use the same interaction helper for local production and staging admission.
* **Why:** Decoded images and an enabled SSR button previously allowed input before handlers attached. Browser timestamps reproduce the failure for both URL contracts. A stale reference or rollback timestamp must abort the entire retry transaction. [Regression evidence](tasks/gallery-retry-2026-11-04/TESTING.md) · [Retry procedure](tasks/gallery-retry-2026-11-04/RETRY.md)

### Verify gallery interactivity independently of image decode

* **When to use:** Browser admission for responsive media on a server-rendered product detail page.
* **How:** Wait for a real thumbnail selection to change its public `aria-pressed` state, then activate the selected main image and verify the enlarged original, dismissal and focus. Capture timestamps for image decode, interaction acknowledgement and the dialog. A restored-state control reproduced a click on a visible, decoded button before React attached its handler. After the gallery acknowledged a thumbnail transition, pointer and keyboard activation both opened the original.
* **Why:** Successful image decode and DOM visibility do not prove that click handlers are ready. Preserve a failed live gate and perform its required scoped rollback. Mark missing after-page LCP and fallback checks explicitly. Count immutable object payload, HTTP response body bytes and browser encoded bytes separately. [Ten-image execution and restoration record](tasks/image-backfill-ten-2026-11-04/REPORT.md)

### Staging image admission and authenticated cache measurements (2026-11-04)

* **When to use:** Browser verification of the deployed image release on the Basic-Auth-protected preview.
* **How:** Check `srcSet`/`sizes` independently of `currentSrc`; existing CSS hides the static news banner below 1025px, so hidden/lazy images need not be loaded. Decode visible images and directly verify versioned WebP MIME/cache/ETag. For noindex, use `verify-preview-indexing.sh` as the canonical contract: robots deliberately allows crawling so headers/meta can be read; require no discovery metadata or indexable sitemap rather than inventing `Disallow: /`.
* **Why:** Incorrect expectations caused two automatic, independently audited d8 rollbacks before the same immutable 0c538aa release passed. Validate the complete operator verifier before activation and preserve each attempt's evidence separately.
* **Cache caveat:** Playwright `httpCredentials` also enables Fetch interception and sends `Network.setCacheDisabled` on its own CDP session; avoiding `page.route` alone is insufficient. The 48 matched staging cases recorded zero cache hits, so their warm label is repeat navigation, not proof of warmed HTTP cache. Keep that baseline intact and disclose the limitation. A separate bounded current-staging diagnostic authenticated only a small robots request through temporary CDP Fetch, disabled Fetch, and then measured without `httpCredentials`/routes: catalog 9/9 warm cache hits, zero network image bytes; static WebP 1/1 hit. Never send a global Authorization header to media or other origins. See [final evidence](tasks/image-release-0c538aa-2026-11-04/REPORT.md).

### Responsive images without request-time conversion (2026-11-03)

* **When to use:** Product/CMS photography on the 0.20 CPU storefront, and large committed static banner assets.
* **How:** Advertise derivatives only for explicit completed responsive-v1 families or the generated static manifest; preserve legacy/signed URLs. Keep the original for a selected open lightbox. Use bounded neighbors, tiny backdrop variants, and art-directed mobile/desktop sources. For object-cover, use source aspect ratio and actual frame height in sizes; viewport width alone can under-resolve a tall crop.
* **Why:** Measured originals cost 16 MB for nine catalog photos. Local full-grid replay used 0.57 MB mobile / 0.31 MB desktop after preparing variants. These are fixture results; live staging savings require reviewed media backfill and deployment.

### Image errors before hydration and dialog focus

* **When to use:** SSR native img/picture fallback and a gallery with several dialog triggers.
* **How:** After hydration, inspect complete/currentSrc/naturalWidth and replay a missed error event before retrying the original and then the existing placeholder. Keep a selected-image button ref and restore focus explicitly on dialog close. Browser regressions inject immediate 404s, open/switch/close the lightbox, and test both mobile and desktop.
* **Why:** A cached error can precede React's onError attachment; multiple Radix triggers can restore focus to an offscreen trigger. Both failures were reproduced and fixed.

### Measure byte transfer with browser caching intact

* **When to use:** Cold/warm image audits.
* **How:** Use CDP instead of Playwright routing in performance runs; routing disables normal HTTP caching. Keep actual staging results separate from a local immutable-baseline replay. Record fixture-cap API rejections separately from successful image transfers; do not imply complete-site API/prefetch parity. Preserve pending requests and label 30-second slow-network LCP as provisional when images remain incomplete. Compare all rendered cards after scrolling as well as the initial viewport.
* **Why:** An incomplete download is not a small completed resource, and a localhost LCP is not a deployed GCP result. Record actual LCP elements, wire/304 status, dimensions, priorities, CLS and cache headers.


### Contextual disabled flags need the same freshness check as counts

* **When to use:** Retaining filter metadata while a draft-triggered refresh is pending or fails.
* **How:** Apply `option.disabled` only when the snapshot matches the current scope and serialized draft, is not updating and has no error. Use that same predicate to show counts. Keep display-only placeholders disabled independently and allow selected zero-count options to be removed.
* **Why:** Hiding stale numbers alone leaves a previously restrictive snapshot able to block valid choices indefinitely. The browser regression must remove a restriction, fail the refresh, reopen the panel and successfully select an option previously disabled by the old snapshot; fresh zero-count options must still be disabled.

### Two visual groups driven by one Ark pagination model

* **When to use:** Catalog (9) and brand (15) lists using the original Vympel left/right composition.
* **How:** Keep one controlled `ArkPagination.Root`/`Context` with response-owned page/count/size. Both numeric controls and range pills render the complete `pagination.pages` sequence, including its non-interactive ellipses. Do not slice away the boundary segments. Never calculate a second page window. Both use the same `pageHref` and `ArkPagination.Item` click/selected semantics. Because rendering Ark items or ellipses twice repeats generated IDs, suffix each left-hand instance ID; retain one selected item per labeled group. Range labels are `(page-1)*size+1` through `min(page*size,count)`, with a single number when equal.
* **Layout:** At >=1024px preserve flex space-between (range pills left, circles/arrows right). Below 1024px hide the entire range group and arrow links with CSS display:none, so they cannot receive focus or appear in the accessibility tree. Center only the numeric group with flex-nowrap, 2px gaps and compact 8px ellipses. A CSS container-width budget subtracts those gaps/ellipses/padding and divides the remaining space among the already-generated Ark number tokens, capped at 44px (about 36px in the widest 320px case). This is presentation sizing, not a second pagination algorithm. Never clip controls with overflow:hidden or wrap this mobile row. Preserve shared siblingCount=1/boundaryCount=1, edge expansion, single-missing-page handling and identical SSR/hydration markup; no viewport subscription is needed. Desktop retains its 44px controls, spacing and bounded overflow; ResizeObserver keeps the active link in view without scrolling the document or moving focus.
* **Why:** This restores the original visual language without reintroducing zero-based ranges, duplicate pagination state or independent routing handlers. Real browser checks compare both groups' hrefs/content/history and CSS geometry. The DOM has two aria-current links, but only one is visible/exposed below 1024px. One root nav has two explicitly labeled groups and unique DOM IDs.


### Verify pagination at the actual breakpoint and widest Ark window

* **When to use:** Changing responsive pagination presentation.
* **How:** Run `scripts/pagination-stand/verify.mjs --skip-seed` against the preserved real stand, with `PLAYWRIGHT_MODULE` and `PAGINATION_EVIDENCE_DIR` set. Check 320/360/375/390/430/768/1024/1440px, catalog first/middle/last and brand first/middle/last. Also filter the existing products to seven pages: Ark expands that case to seven contiguous numbers, wider than a middle 12-page row. Check element geometry, no body/row overflow, active/neighbor/end links, hidden focus attempts, sequential Tab/Enter, visible outlines, href parity and zero hydration errors. Mobile display:none means target-size checks must ignore hidden range/arrow rectangles. Compare desktop screenshots against the prior range-boundary baseline. `PAGINATION_BROWSER=true npm run test:production-status` runs the independent fixture browser gate.
* **Why:** SSR string tests cannot prove CSS visibility, fitting or keyboard exclusion, and testing only a middle page misses the widest row. Small fractional dimensions come from existing fluid page gutters; inspect actual geometry before choosing assertions.

### Implicit search relevance differs from explicit price sorting

* **When to use:** Any catalog URL, SSR request, retry or sort control.
* **How:** Use `catalogSort.ts` / `catalogRequestParams`; with search and no valid chosen sort, return undefined and omit the API parameter. Explicit search `sort=priceAsc` must survive canonicalization. Without search, storefront requests priceAsc as before. Reset removes `sort` and `page`, retaining search/facets. Keep four radio choices; render localized Not selected with no checked radio for relevance.
* **Why:** Treating omitted sort as priceAsc pushes exact matches onto later pages and creates disagreement between SSR, the trigger and retry requests.

### Resolve brand pagination before rendering the route

* **When to use:** All configured `/brands/{slug}` pages and their metadata.
* **How:** Share `loadBrandProducts` through React.cache; resolve the actual facet ID, request `(URL page - 1, 15, newest)`, use the ordinary catalog out-of-range policy, and pass the result to the screen. Normalize malformed/page-one URLs before rendering; preserve 404 versus dependency failure. Self-canonicalize genuine page 2+.
* **Why:** Fetching inside a late screen boundary can stream a 200 before notFound; fetching every model and slicing hides API and total-count errors.

### Reference deletion in the actual field option picker

* **When to use:** A user-manageable product dictionary or collection needs cleanup during create/edit, including bulk defaults and per-row overrides.
* **How:** Use `CreatableReferenceSelect`/`CreatableReferenceMultiSelect` with `useReferenceDeletion().actionsFor(type)`. Custom pickers render separate selection and trash buttons; reference trash requires `deletable === true`. Use the same searchable picker whenever creation or deletion is supported, even if the dictionary is empty or currently contains only protected values. Keep only fixed non-creatable category/country fields native; brand fields use the picker since 2026-11-13 so unused CRM-created brands can be deleted. Multi-select features use the same option rows and independent trash buttons; toggling a choice keeps the list open and deleting one choice preserves the others. Use the existing `ConfirmDialog` for a confirm-before-write flow, synchronous in-flight guard, localized in-use/protected errors, inert background and stable focus restoration. Preserve backend rejection checks. Never put dictionary cleanup back on the products list.
* **Why:** Deletion is discoverable at the point of selection and cannot accidentally select a value or bypass canonical/in-use protection.

### Portalled reference pickers without losing form keyboard order

* **When to use:** Characteristic choices appear in clipped panels or horizontally scrolling bulk-product table rows.
* **How:** `ReferenceOptionPicker` portals one nonmodal dialog to `document.body`, below confirmation dialogs (70 vs 80). Measure the trigger and visual viewport, clamp width/position, choose above when needed and update on resize/scroll and panel-size changes. Observe both the trigger and panel so filtering an upward list keeps its bottom aligned. Keep selection and trash as sibling buttons, not buttons inside native options or ARIA listbox options. Treat both trigger root and portal as inside for outside-click/focus dismissal.
* **Why:** The same collection-style UI remains visible at 320px and in bulk rows without changing form layout or creating page overflow.

### Keyboard and busy state for portalled reference management

* **When to use:** Searchable single/multiple selectors launch a confirmation dialog.
* **How:** Focus search on open; arrows/Home/End navigate choices, Enter/Space activate, Escape restores the trigger. Shift+Tab at search returns to the trigger; forward Tab at the last portal control continues after the trigger into the form. Focus the stable trigger before opening confirmation so success/cancel restores it. Reuse ConfirmDialog focus trap/inert background, expose `aria-busy`, guard requests synchronously and display the exact escaped value plus localized deleting/conflict states. Browser CDP Enter tests must include the character event/text, not only raw keydown. Async confirmation tests must wait for restored background accessibility and trigger focus, not only disappearance of the alertdialog DOM: passive-effect cleanup follows DOM removal.
* **Why:** Portals otherwise move Tab to the end of the document; deleting a focused option can orphan focus. Current tests cover native keyboard activation, 44px touch trash controls and preservation of all unrelated RHF values.

### Remove deleted options without resetting unsaved product edits

* **When to use:** A successful reference deletion affects several selectors using the same dictionary.
* **How:** Filter the corresponding `References` array with `removeReferenceFromCache` and clear only matching string IDs via `clearDeletedReference`. Materials affect case/strap/interior/accessory fields; colors affect strap/dial/interior/accessory fields. Feature IDs are filtered arrays. Apply this to single-form RHF fields and both bulk common state and rows; retain unrelated dirty values and other dictionaries with coincident numeric IDs.
* **Why:** A full refetch/reset can discard unsaved work or retain stale selections; an exact successful-delete update preserves the rest of the form.

### Shared sale styling and responsive consent placement

* **When to use:** Showing discounts or consent in storefront cards/detail and compact CRM rows.
* **How:** Reuse `DiscountBadge`; cards place it top-left and disable the price component's duplicate badge. Final price precedes the struck-through original. Preserve the user-approved original price typography: `Text size="h6"`, Inter 28px regular, without a separate mobile size or tabular-numeral override; allow normal wrapping. Keep the notice centered with bounded width/height, concise localized summary and plain-language details, equal-weight actions, mobile navigation clearance and the existing measured cart offset. CRM quick controls use one nonwrapping row; the 920px minimum table scrolls inside its wrapper on phones.
* **Why:** The supplied marketplace reference informs placement while Vympel retains neutral colors and restrained typography. Consent remains usable at 320px without changing storage behavior.

### Stable localized prices across server and browser ICU

* **When to use:** Formatting prices rendered by both Next SSR and a browser, especially app locale `kz` mapped to `kk-KZ`.
* **How:** Normalize `Intl.NumberFormat.formatToParts` group/decimal tokens in `formatProductPrice`: RU/KZ NBSP and comma; EN comma and dot. Preserve numeric parts and caller currency. Regression tests simulate an older browser returning comma grouping for Kazakh. Use stable action IDs, not translated labels, as React keys (the Markdown toolbar has two translated “Список” actions).
* **Why:** Observed Node and Edge ICU versions produced different Kazakh separators, triggering hydration errors. Equal translated labels also produced duplicate-key warnings in the three-locale editor.

### Sanitized product Markdown with a server-rendered slot

* **When to use:** Rendering administrator-authored product descriptions on the storefront.
* **How:** Keep the stored/API value as Markdown in `content_md`; render it with `react-markdown`, `remark-gfm`, and `remark-breaks`, then parse raw HTML only through `rehype-raw` immediately followed by the explicit `rehype-sanitize` allow-list that includes `<u>` and safe link protocols. Build `ProductDescription` on the server and pass it into client-side `ProductInfoTabs` as a `ReactNode` slot so the parser does not enter the tabs bundle.
* **Why:** Existing plain text and Markdown work immediately, underline is supported safely, arbitrary database HTML cannot execute, and interactive product tabs stay lean.

### RHF-owned Markdown editor with pure transforms

* **When to use:** Editing RU/EN/KZ product descriptions in CRM.
* **How:** Keep RHF/`useWatch` as the only value owner and pass each string into `src/shared/markdown/MarkdownEditor`. Toolbar actions operate on textarea selection ranges through pure tested helpers, return the next selection, and never convert the value to HTML/editor JSON. Keep render-time toolbar descriptors data-only and invoke ref-using edits from the actual click handler; do not store ref-closing callbacks in the array mapped during render. Use `_` for toolbar italic so it composes unambiguously inside `**bold**`; use sanitized `<u>` for underline; continue/exit Markdown lists on Enter; lazy-load the sanitizer-backed preview only after Preview is opened.
* **Why:** Administrators do not need to memorize syntax, existing Markdown remains editable, multilingual save/reopen is lossless, and the editor does not introduce parallel form state or a proprietary storage format.

### Localized App Router screens

* **When to use:** When adding or changing user-facing pages in the frontend.
* **How:** Put route entry points under `src/app/[locale]`, keep page-level composition in `src/screens`, and pass `LocaleEnum` into API calls and localized UI.
* **Why:** The app uses `next-intl` with mandatory locale prefixes, so keeping routes thin and screens explicit avoids duplicating layout and localization logic.

### Public informational pages

* **When to use:** When adding static public pages such as warranty, delivery, payment, help, or policy content.
* **How:** Keep thin localized routes under `src/app/[locale]`, compose the page in `src/screens/InfoPages`, render the standard `Navigation` search strip inside the page, use `Text`/`Heading` plus `next-intl` rich text for highlights, and keep all long copy in `src/messages/*.json`.
* **Why:** Static public content still needs the standard storefront layout, locale prefixes, searchable navigation, and typography/token consistency.

### Localized About page composition

* **When to use:** When implementing About-style public pages from provided static assets and a Figma/static-page design.
* **How:** Keep the route thin under `src/app/[locale]/about`, compose sections in `src/screens/AboutPage`, localize every heading/body/aria string under `aboutPage`, use `/about-us-banner.png` as a full-width responsive image, render company cards with project `Heading`/`Text`, and use the existing manual Embla `Carousel` plus `CarouselDots` for ordered CMS Instagram cards or the exact four static fallbacks. Reuse `ContactBanner`, `MarketPlaces`, `Navigation`, and the layout footer.
* **Why:** The About page shares the storefront shell and design system, but its Figma-specific spacing and asset sizing belong in global `.about-*` tokens/classes rather than one-off TSX values.

### Shared store location block

* **When to use:** When Delivery, Payment, or future info pages need the physical store image/address/hours/phone block.
* **How:** Reuse `StoreLocationBlock` from `src/components/InfoPages`; it owns `/shop.png`, the existing map/clock/phone icons, 659/470 image ratio, 50px desktop image/contact gap, and mobile stacked behavior.
* **Why:** The Delivery and Payment designs intentionally share the same store block, so duplicating markup risks drift in spacing, responsive behavior, and contact copy.

### Public API controller pattern

* **When to use:** When the frontend needs backend public data.
* **How:** Add endpoint path builders in `src/api/endpoints/PublicEndpoint.ts`, add typed methods in `src/api/controllers/PublicController.ts`, and mirror backend DTOs in `src/api/types`.
* **Why:** This keeps fetch behavior, base URL resolution, error parsing, and response types in one place.

### Public API response normalization

* **When to use:** When rendering public product/review lists, quick search results, categories, or any endpoint whose backend response shape may differ between Spring pages and legacy arrays.
* **How:** Use `normalizePageResponse` for paginated product/review responses, return `createEmptyPage` when the public API base URL is unavailable, and guard array endpoints with `Array.isArray` before rendering. Do not run paginated normalizers on product detail or mutation DTOs.
* **Why:** Public pages should not crash or freeze because an API returns an unexpected shape, but detail/mutation contracts still need their exact DTOs.

### Silent optional server-rendered sections

* **When to use:** When a customer-facing page section is explicitly optional and failures must not become UI, especially product recommendations.
* **How:** Start the typed request in the page's existing server-side `Promise.all`, use a finite fetch timeout, catch and log at the server boundary, and pass `[]` into a component that returns `null` before rendering any wrapper/title/spacing. Keep error/empty/retry components out of that surface entirely.
* **Why:** Returning `null` at the section boundary guarantees there is no forbidden copy or blank layout shell while preserving observability in server logs.

### Public CMS content with static fallbacks

* **When to use:** When public home/about/catalog/product/brand/banner/CTA text or imagery needs to be editable from CRM.
* **How:** Fetch `PublicApiController.getCmsPage(pageKey, locale)` with Next tagged caching (`revalidate: 30`, tags `cms` and `cms:{pageKey}`), and use `cmsContent.ts` helpers plus `CmsResponsiveImage`. Image blocks should support default/RU desktop, desktop KZ/EN, default/RU mobile, and mobile KZ/EN media fields on every CMS-managed page, not only home. The backend should call the protected public `/api/revalidate` route after committed CRM CMS mutations when `VYMPEL_CMS_PUBLIC_REVALIDATE_URL` and the shared revalidation secret are configured. Valid CMS values always win; existing localized messages/static assets are fallbacks only for missing/failed/incomplete CMS data or failed image URLs. The public image fallback order is current-locale mobile, current-locale desktop, default/RU mobile, default/RU desktop, then local fallback. Catalog category banners should resolve category-specific CMS keys before static assets; accessories fall back to `/accessories_hero_banner.png`, and interior clocks fall back to `/interior_hero_banner.png`.
* **Why:** Public pages stay fast, while published edits become visible after the revalidation call or at worst the short cache window instead of requiring a rebuild.

### Cached public product rails

* **When to use:** When a server-rendered public rail needs a small category/product list outside the interactive catalog page, such as home new goods. This pattern does not apply to product-detail recommendations.
* **How:** Use `PublicApiController.getProductsList` with a bounded limit and `next.revalidate: 30`. Product-detail recommendations must instead use the dedicated no-store recommendation endpoint and silent conditional component. Keep interactive catalog/search/filter requests uncached or no-store because their URL controls must reflect the latest selected filters and sorting.
* **Why:** Rails can stay fast and static-generation friendly without causing `DYNAMIC_SERVER_USAGE` build diagnostics, while the live catalog remains responsive to current query state.

### URL-driven catalog controls

* **When to use:** When catalog UI needs shareable pagination, sort, filter, or search state.
* **How:** Use response-driven `usePagination(pageData, scrollTargetId)` for shared link generation, `catalogRequestParams` / `loadBrandProducts` for zero-based backend requests, and `useSort` for the optional `sort` query param, and URL search params for backend-driven filter keys/values. Applying filters must set `page=1`; catalog search must clear existing filters and redirect through `routes.searchCatalog(query)`. When pagination controls change the page in a product list, pass a `scrollTargetId` so real Next links include the product-section hash and browser navigation owns scrolling.
* **Why:** Catalog state survives navigation and refresh without needing Redux.

### React Hook Form for frontend forms

* **When to use:** For public and CRM forms, including search, catalog filters, login, list search, user create/edit, product create/edit, inline collection creation, quick product edits, and bulk product creation.
* **How:** Use `useForm` for form state, `useWatch` when complex form objects must drive conditional UI, and `Controller` for custom inputs such as catalog checkboxes/radio groups. Keep existing localized validation helpers and payload helpers unless the API contract intentionally changes.
* **Why:** RHF keeps form state consistent across both Next.js apps while preserving current localization, loading/error states, and backend payload shapes.

### Public customer request dialog

* **When to use:** When a public CTA such as "Оставить заявку" or "Задать вопрос по модели" needs a contact form.
* **How:** Use `CustomerRequestButton` inside the root `CustomerRequestDialogProvider`, pass a safe `source`, keep RHF validation localized under `requestDialog`, require email or phone, trim values before submit, include the hidden `website` honeypot, disable the submit button while submitting, show localized Sonner success/error toasts, reset and close only after a successful `PublicApiController.createCustomerRequest` call, and render backend text later as escaped React text. Style ordinary public form dialogs through `src/components/ui/dialog.tsx` so outside click, Escape, and the close icon all close the dialog. Keep `html { scrollbar-gutter: stable; }` so opening a dialog does not shift the page horizontally. Long request forms should keep the outer dialog `overflow: hidden` and scroll only an inner body so native scrollbars do not escape rounded modal corners. Kazakhstan phone fields should mask to `+7 XXX XXX XX XX`, normalize pasted/typed `8...`, `7...`, and `+7...` inputs, cap local digits at 10, reject incomplete phones, and submit normalized `+7XXXXXXXXXX`.
* **Why:** Requests are now CRM work items, not direct WhatsApp redirects, and the dialog behavior must feel normal without page jumps.

### Public review form and safe display

* **When to use:** When adding or changing product review submission/list UI.
* **How:** Keep rating and optional text in one RHF form, use a `Controller` for the 1-5 star selector, localize validation/loading/success/error copy under `product.reviews`, disable the submit action while pending, reset only after a successful submission, and leave the new pending review out of the approved list. Public review lists must be backend-driven, approved-only, paginated 15 per page, sorted/filtered through allow-listed params, and rendered from `Page<PublicProductReviewResponse>`. Changing review sort/rating/text filters resets `reviewPage` to 1; review URL params are one-based in the UI while backend Spring pages are zero-based. Render backend text as an ordinary React text node with `whitespace-pre-wrap`; never inject review HTML. Reviews without text use the localized `ratingOnly` message.
* **Why:** Guest submission must stay frictionless while validation, moderation expectations, safe text rendering, and feedback remain explicit in every locale.

### Product-card rating propagation

* **When to use:** When mapping products into `GoodCard`, `GoodsCarouselWithImage`, favorites snapshots, catalog grids, brand pages, new products, or similar-product sections.
* **How:** Carry `ratingAverage` and `ratingCount` through `IProduct`, `IProductDetails`, carousel item types, `GoodCard` props, and `localProductStorage` snapshots. Render a compact localized star line; use the localized no-rating state when count is zero.
* **Why:** The shared card can only keep rating behavior consistent across every storefront surface when intermediate mappings and persisted favorite snapshots do not drop the aggregate fields.

### Shared smart product search overlay

* **When to use:** When changing public search in the header, catalog hero toolbar, or product hero toolbar.
* **How:** Use `src/components/ui/shared/SmartSearch` with `variant="home"`/`"header"`, `variant="catalog"`, or `variant="product"`. Keep the query in React Hook Form, localize quick states under `nav.search`, use `product.search` for inline toolbar labels, debounce quick requests after 2+ characters, cancel stale requests with `AbortController`, close on outside click/Escape or host-overlay backdrop click, and submit full searches with `routes.searchCatalog(query)` so filters/category/price params are cleared and `page=1` is set. Home uses `.home-search-root`/`.home-search-frame` and centers at no more than 66%/760px on desktop. Catalog and product use `.toolbar-search-root`/`.toolbar-search-frame` and share the same right-to-center animation and 70%/760px active cap; product remains toolbar-owned, while desktop catalog search is card-owned by `.catalog-toolbar-shell` with exact 19px top/38px inactive right placement and a 67px inner control-row reservation. For mobile catalog and product hero toolbars, pass `mobileIconOnly` so the inactive state is just the search icon and the active state expands as an absolute toolbar-local overlay with small side inset, not a fixed page-top/header overlay.
* **Why:** Header, catalog, and product page search must share quick-result logic and avoid render/refetch loops, stale filters, and inconsistent product-row behavior.

### Merged smart search overlay layout

* **When to use:** When touching the active state, dropdown, z-index, width, or placement of `SmartSearch`.
* **How:** The inactive search should be smaller than the active search. Use the VYMPEL slow duration/easing on width, horizontal position, and transform so focus glides smoothly without layout jumps; retain the global reduced-motion override. The active input and dropdown must be one connected component: no margin gap, no double border, rounded top corners on the input, rounded bottom corners on the dropdown, and `top-full -mt-px` alignment. Keep home/product roots owned by their current hosts and let `.catalog-toolbar-shell` own desktop catalog search; reserve the inner control-row height before activation and animate only the frame. Home centers at 66%/760px, while catalog/product center at 70%/760px and catalog keeps the 19px top/38px right card geometry. The mobile catalog active state remains inside the toolbar container with `--spacing-search-overlay-mobile-toolbar-inset` safe margins and never uses fixed top positioning that can collide with the logo/header.
* **Why:** The smart search is a modal-like row overlay, not a loose dropdown; visual separation or sibling overlap makes the header/catalog/product toolbars feel broken.

### VYMPEL motion tokens

* **When to use:** When adding or changing dropdown, search, filter, category, checkbox, hover, or panel motion in the public storefront.
* **How:** Reuse `--duration-vympel-fast`, `--duration-vympel-base`, `--duration-vympel-slow`, `--ease-vympel`, and `transition-vympel*` utilities from `globals.css`. Keep motion subtle and scoped to interactive state changes; rely on the global `prefers-reduced-motion` override instead of hand-writing separate reduced-motion code everywhere. Catalog/filter/category hover should use `.catalog-hover-trigger` + `.catalog-hover-label` underline motion, not translate-on-hover or hover-only font-weight changes that shift layout.
* **Why:** Motion should feel consistent with VYMPEL and must not become a patchwork of arbitrary durations/easings.

### Home scroll motion through `data-motion` markup

* **When to use:** When adding, removing, or tuning scroll-triggered animation on the home page.
* **How:** Keep all GSAP code in `src/components/HomePage/HomeMotion/index.tsx` and all timings/eases in `HomeMotion/motion.ts`; sections only declare intent with `data-motion="hero|title|title-link|lines|stagger|reveal|media|parallax"`, `data-motion-inner`, `data-motion-direction="left"`, `data-motion-y` and `data-motion-rotate`. Server sections stay server components because `HomeMotion` receives them through `children`. Use `power4.out` / `power4.inOut`, which are exactly `--ease-vympel` / `--ease-vympel-unveil`. Animate transform, opacity and clip-path only, run once, and clear inline styles on completion. Never animate an Embla slide element itself (loop carousels write slide transforms); animate its content or the `CarouselContent` children of a non-loop rail. Use `ScrollTrigger.batch` for repeated items and complete off-canvas slides immediately.
* **Why:** One context gives one cleanup path, one reduced-motion gate and consistent choreography, while shared components such as `Title`, `Benefits` and `GoodsCarouselWithImage` carry inert attributes on other pages.

### Reusing home motion on other storefront pages

* **When to use:** A public page needs the home-page "premium" scroll feel, or an interactive page (catalog, product) needs restrained motion.
* **How:** Wrap the server-rendered content below the first screen in `HomeMotion` (it accepts `className`, so it can replace an existing wrapper div without adding DOM) and mark elements with the same `data-motion` vocabulary; do not write page-specific GSAP. Content pages (About, Brands, brand, info pages) use the default `full` variant. Catalog and product use `variant="minimal"`: only `reveal`/`stagger`/`data-motion-inner` (opacity + transform); `hero`, `media` (clip-path), `parallax` and SplitText `title`/`lines` markup inside such a root stays static. Put the root only around passive sections (marketplaces, contact banner, benefits, recommendations); filters, sort, search, product grid, pagination, gallery, model selector, cart/favorite buttons and tabs must stay outside it. A streamed section (`Suspense`) gets its own root inside the boundary so the root hydrates together with the DOM it styles. First-screen CSS intros (`.home-motion-hero-intro`, `.home-motion-intro`) stay home-only: on text-first pages a delayed opacity intro would delay LCP.
* **Why:** One mechanism keeps the reduced-motion gate, focus reveal, print fallback, no-JS visibility (nothing is hidden before JS runs) and the already-in-viewport skip identical on every page, while interactive controls never wait for an animation.

### External map links in the footer

* **When to use:** A footer label must open the store on a map (2GIS) in a new tab.
* **How:** Keep the URL in `CONTACT_LINKS` (`storeMap`) in `src/config/routes.ts`, swap the label wrapper `div` for an `a` with the identical layout classes plus the standard `focus-visible:ring-2` ring, `target="_blank" rel="noopener noreferrer"`, and a localized `aria-label` (`footer.shopAria`) that starts with the visible text and says it opens in a new tab. Update both the mobile card and the desktop column, and add the key to RU/EN/KZ.
* **Why:** One locale-independent URL, unchanged visual style, and an accessible name that satisfies label-in-name.

### Public storefront navigation progress

* **When to use:** When adding or changing a public storefront link, locale switch, query-param control, or imperative App Router navigation that may wait for a route commit.
* **How:** Import localized `Link` from `@/i18n/navigation`; its shared click wrapper starts NProgress only for same-origin path/query navigation after consumer `onClick` handlers run. Use `useProgressRouter` for raw `next/navigation` mutations and `useProgressIntlRouter` for ordinary `next-intl` mutations. Locale selection is the layout-remount exception: start synchronously before the transition, call the base localized router, and let provider teardown reset NProgress. Keep the global provider in the localized public layout, complete on path/query changes, listen for history/error cleanup, retain the finite failsafe, and preserve the solid black 4px/no-spinner/no-glow CSS plus reduced-motion configuration.
* **Why:** One lifecycle covers ordinary links, localized/query routes, programmatic navigation, and browser history without false starts for external, new-tab, download, modified, non-left, hash-only, current-URL, or user-cancelled clicks.

### Centralized public route helpers

* **When to use:** When adding or changing public header, footer, breadcrumb, product-card, brand, search, cart, favorites, category, contact, marketplace, or CTA links.
* **How:** Use `vympel_front/src/config/routes.ts` (`routes`, `catalogLinks`, `PUBLIC_CATEGORY_CODES`, `CONTACT_LINKS`, `MARKETPLACE_LINKS`) instead of hand-building href strings. `MARKETPLACE_LINKS` contains only the canonical Kaspi and Wildberries destinations; known CMS marketplace hosts must pass through `resolveMarketplaceHref`, and rendered marketplace anchors must use `target="_blank"` plus `rel="noopener noreferrer"`. Category links must use `categoryCode` and `page=1`; semantic filter links must use backend filter keys/values such as `gender=1`; `WATCH_KIDS` uses `catalogLinks.kidsWatches`; brand pages use `routes.brand(slug)`; the footer `Бренды` destination must use `routes.brands()` for the all-brands page; catalog brand filters should use a backend-resolved brand option value.
* **Why:** The app has mandatory locale prefixes, backend-owned catalog filters, and one approved destination per marketplace. Centralizing href construction prevents `#`, `/`, stale marketplace/store URLs, stale path-style catalog URLs, and filter values that do not match the current backend contract.

### Backend-driven catalog filter UI

* **When to use:** When adding or changing public catalog filters.
* **How:** Fetch `/api/public/product/filters/{lang}` through `PublicApiController.getCatalogFilters`, render labels/options/counts/source from the response, keep selected values in URL params, remove keys that are not present in the current category metadata, drop removed aliases such as `brandCountry`, and use global catalog filter tokens from `globals.css`. Draft filter state belongs in React Hook Form; use `Controller` for the reusable animated `Checkbox` and price inputs, then write the URL only on Apply/Reset. Filter category and option hover should use the shared underline hover utility so hover does not move text, change element height, or flicker.
* **Why:** Filter dictionaries, localized labels, counts, and category-specific visibility belong to the backend; hardcoded frontend filters drift from product data.

### Contextual counts without resetting the filter draft

* **When to use:** Updating catalog filter counts while the user selects multiple characteristics.
* **How:** Send the complete draft, category, search and price range to the existing metadata endpoint. Count each facet against all other dimensions, excluding itself; use OR within a dimension and AND across dimensions. Keep the category's known options with truthful zero counts, and allow selected zero-count options to be unchecked. Preserve batched SQL aggregations; do not issue a count query per option or load whole products. Match product-list parsing/profile/search semantics and test API count parity.
* **UI:** Debounce 200ms, abort obsolete requests and ignore late responses. Keep the active filter tab and RHF values when metadata changes. Reset drafts only on URL navigation, never on count responses. Hide stale counts while pending or failed. Contextual price min/max are metadata, not moving HTML input limits: keep nonnegative price inputs valid when other selections narrow the available range. Render all active reference options, including gender and stone, with real IDs and truthful zero counts even when no products have those attributes. Keep CASE/STRAP material groups and interior feature types separate. Do not remove unused dictionary values when positive options appear. Truly empty lists show the localized unavailable message; only stone adds a display-only disabled Swarovski placeholder, which disappears when real dictionary options arrive. Never invent numeric size options.
* **Testing:** Exercise ceramic/mechanism intersections, own-facet alternatives, multiple selections, zero results, empty categories, unassigned gender/strap/glass/stone, typed interior dictionaries, search/price, locale/category scopes, Apply/Reset/Back/Forward, stale requests and UI placeholder replacement. `scripts/pagination-stand/verify-zero-filters.mjs` checks real API/browser zero options at 1440/390px. Use the separate disposable facet-test database for transactional integration fixtures. The 100-product stand may be enriched with the guarded additive `seed-filter-details.sql`; never recreate it merely to test filters.

### Catalog hero banners under header

* **When to use:** When catalog/category hero banners need to match the product-page visual pattern.
* **How:** Let `Header` use its absolute overlay mode for `/catalog` as well as `/product`, so the hero image starts behind the header instead of being pushed below it. Keep the banner image and toolbar/card owned by `BannerWithPageContent`; apply `.catalog-page-banner-image` with a fluid `clamp(460px, 42vw, 605px)` from 1024-1439px and a hard `--spacing-catalog-hero-min-height: 605px` minimum from 1440px. Keep `object-fit: cover` and centered composition. CMS category images still resolve before local fallbacks such as `/accessories_hero_banner.png` and `/interior_hero_banner.png`.
* **Why:** Large desktops preserve the intended premium 605px composition, while smaller desktops can reduce height without clipping the toolbar or forcing a poorly cropped banner.

### Catalog toolbar card owns desktop overlays

* **When to use:** When changing the catalog category, filter, sort, or search panels around the hero toolbar.
* **How:** Pass `.catalog-toolbar-shell` through `BannerWithPageContent.contentClassName`. Below 1440px keep the collision-safe icon row; from 768px keep the search trigger at the shell's 19px top/38px right coordinates, and from 1024-1439px attach category/filter/sort panels to the same card edge. At 1440px+ restore the full inactive search and labeled controls without changing the 19/38 anchor. Do not restore the full inline row at 1280px: rendered accessories controls still overlap there.
* **Why:** One containing block guarantees zero-gap panel attachment, matching left/right edges, stable search geometry, and no trigger-sized or detached desktop dropdowns.

### Coordinated mobile catalog overlays

* **When to use:** When category, filter, sort, or catalog search can open from the mobile catalog toolbar or bottom navigation.
* **How:** Route all four surfaces through `CatalogOverlayProvider`; store only a safe trigger element and keep one `activeOverlay`. Never register the desktop catalog search input as a restore target because its `onFocus` opens search. Keep the compact search trigger mounted (visually hidden while open) so the same connected DOM node can receive focus after the 220ms exit transition. Below 1024px render modal surfaces through `CatalogMobileSheet`/Radix Dialog, let Radix own focus trapping, Escape, portal layering, and body scroll lock, and hide `MobileBottomNavigation` until the exit completes. Mobile filter content has one internal vertical scroller with safe-area Apply/Reset actions; mobile categories use the single `100dvh` tree shared by toolbar and bottom-nav triggers. From 1024-1439px reuse the compact triggers but open the existing toolbar-attached category/filter/sort panels instead of phone-sized sheets.
* **Why:** One controller prevents stacked overlays, duplicate body locks, focus loss, and the fixed bottom navigation covering sheet actions.

### Deterministic catalog search close and toolbar height

* **When to use:** When editing catalog search open/close behavior, focus restoration, or hero-toolbar control sizing.
* **How:** Derive catalog search visibility only from `CatalogOverlayProvider`; use explicit `open` and `close` reducer actions instead of toggles or a second local open flag. A close for an inactive overlay is a no-op. Keep the desktop auto-open input out of focus restoration, retain the compact trigger node while the overlay is open, and use the shared `h-12` toolbar height class for search, category, filter, and sort triggers at every breakpoint.
* **Why:** Restoring focus to an `onFocus` opener recreated the overlay after its 220ms close transition, while separate height rules made the search field taller than adjacent controls.

### Accessories catalog split controls

* **When to use:** When changing the public accessories catalog category or its toolbar/banner behavior.
* **How:** Keep accessories on the `ACCESSORIES` category and do not render the full `CatalogFilters` trigger/panel or send stale price/brand/watch filter params. Through 1439px place a responsive second-row `Все` / `Женские` / `Мужские` segmented control below the category/sort/search row; its selected item uses only the filled rounded pill and must suppress the shared hover/active underline. At 1440px+ retain the lightweight inline text/underline language. The selected gender writes one `gender` value, every change resets `page=1`, and `Все` or clicking the active gender clears `gender`.
* **Why:** A three-state segmented control communicates the all-accessories state explicitly and avoids compressing gender labels into the primary icon row, while preserving the existing backend query contract.

### Backend-driven category selector

* **When to use:** When catalog category selection must survive reloads and drive category-specific filters/products.
* **How:** Fetch `PublicApiController.getCategoryList(locale)`, build the id/parentId tree client-side through `src/utils/categoryTree.ts`, show root categories first and child categories beside the hovered/focused root on desktop, use a short hover-intent delay plus subtle opacity/translate submenu motion to avoid flicker, then route with `routes.categorySelectionCatalog(category.code, searchParams)`. Clear previous filter, price, size, and page params on category change while preserving intentionally global params such as search/sort. Category item hover should be an underline/color transition only; active selection may be semibold, but hover must not translate or resize rows. On mobile, expose the same category flow from both the catalog toolbar and `MobileBottomNavigation`; both triggers must open the one provider-owned full-height sheet, drill into parent categories with children, and include an `All products` action for the current parent listing.
* **Why:** Category hierarchy and localized names belong to the backend, while the URL stays the reloadable frontend source of truth.

### Public brand page config

* **When to use:** When adding or changing public brand pages, brand dropdown links, brand banner mappings, or brand copy.
* **How:** Keep the exact supported brand slugs/display names/database codes in `src/config/brandRoutes.ts` and long page copy/assets in `src/config/brandPages.ts`. Accept and emit only `adriatica`, `appella`, `pierre-ricaud`, `rhythm`, `romanson`, and `royal-london`; legacy spelling normalization belongs in a forward database migration, not a runtime route alias. The all-brands `/brands` page should prefer backend brand filter options/counts when available, fall back to `PUBLIC_BRANDS` only if backend filter data is unavailable, and remain the footer `Бренды` target.
* **Why:** A closed canonical route registry keeps storefront, API facets, CRM references, database identities, and SEO aligned without allowing misspelled identities to survive indefinitely.

### Derived CRM brand-country fields

* **When to use:** When an interior-clock create/edit/bulk form shows or submits production country.
* **How:** Resolve the country from the selected `BrandFeature` with `brandCountryFor`, render it as an accessible read-only input, and submit the returned canonical `countryId`. In bulk flows derive both the common country and every effective row country after applying the row brand override. Compute these values during render or payload construction; do not synchronize duplicate country state through effects.
* **Why:** Country is an invariant of the supported brand, so independent editable form state can only create mismatches and unnecessary rerenders.

### Brand products through catalog filters

* **When to use:** When a public brand page or brand-related UI needs product cards for a specific brand.
* **How:** Resolve the backend brand id from `/api/public/product/filters/{lang}` brand options, then call `/api/public/product/catalog/{lang}` through `PublicApiController.getCatalogProducts` with `filters: { brand: [id] }`, `size: 15`, and `sort: newest`. If there are fewer than 15 results, show the returned products or a localized empty state; never substitute products from other brands.
* **Why:** The catalog filter endpoint already owns active-product filtering and brand ids, while the public route slug is a display/navigation concern.

### Shared UI and token usage

* **When to use:** When building frontend UI that fits the existing design system.
* **How:** Prefer components under `src/components/ui/shared` and design tokens from `src/app/globals.css`; use existing font variables and semantic color classes before adding new tokens.
* **Why:** The UI already relies on CSS variables and Tailwind semantic aliases for consistency.

### VYMPEL public dropdown selects

* **When to use:** When public storefront UI needs a compact select/dropdown for filters, sorting, or similar small option sets.
* **How:** Use `src/components/ui/shared/DropdownSelect` instead of raw native-looking `<select>` controls when the opened menu must be styled. Match the language selector direction: light translucent surface, subtle border, rounded trigger/menu, custom rotating chevron indicator, clear selected option, hover/focus/open states, and keyboard support. Keep styling backed by global tokens such as `--color-dropdown-surface`, `--color-dropdown-surface-hover`, `--shadow-dropdown-trigger`, and `--shadow-dropdown-panel`.
* **Why:** Native select popups look OS-default and cannot reliably style the opened menu; the public storefront needs a premium VYMPEL dropdown surface that remains accessible and responsive.

### Public responsive storefront adaptation

* **When to use:** When changing public storefront layout, navigation, catalog/product surfaces, brand/about/info pages, cart, favorites, banners, footer, or toasts.
* **How:** Preserve desktop behavior, then adapt with global `globals.css` tokens/classes such as `.responsive-page-x`, `.responsive-section-gap`, `.responsive-product-grid`, `.responsive-home-banner-*`, `.responsive-page-banner-image`, `.goods-carousel-*`, `.mobile-bottom-nav-item`, `.brand-page-title`, `.product-card-*`, and `.vympel-toast-*`. Treat 0-639px as mobile, 640-1023px as tablet, 1024-1279px as small desktop, and 1280px+ as desktop. Keep touch targets around 44px, avoid fixed desktop widths on mobile, verify 1440/1024/768/480/430/414/390/375/360/320px behavior by source/render checks, and keep large mobile hero banners visually strong without cropping important baked-in text/product composition. Use proven mobile ecommerce patterns adapted to VYMPEL: compact header, drawer navigation, fixed bottom nav for primary phone actions, dedicated mobile categories flow, compact icon-first catalog toolbars, toolbar-local active catalog search, modal sheets with internal scrolling/safe-area actions, one-line horizontally scrollable breadcrumbs/tabs where labels would otherwise wrap badly, one-row pagination, readable product grids, fixed-size badges/icon circles, viewport-safe brand headings, tall mobile brand banners, and a purpose-built mobile footer. Mobile benefit blocks should align icon/text content from the start unless a page-specific design says otherwise; mobile `Смотреть все` heading actions should stay smaller than the heading and not dominate the section.
* **Why:** The storefront must feel like a premium ecommerce site on tablets and phones without horizontal overflow, tiny cards, cramped controls, or broken desktop carryover.

### Evidence-first UI polish audit handoff

* **When to use:** When a task asks for reproduction and an implementation plan but explicitly forbids applying the fixes.
* **How:** Use a finite production build, reproduce every issue at its relevant interaction state, cover the required desktop/tablet/mobile edge widths, save descriptive screenshots under one task folder, and pair them with both a screenshot index and an issue-by-issue implementation specification. Record measured computed values, exact source owners, responsive rules, acceptance criteria, and regression risks. Restore temporary viewport/local browser state and stop only task-owned servers. The 2026-07-15 reference handoff is `docs/tasks/vympel_ui_polish_audit/`.
* **Why:** A later implementation agent can make scoped fixes without repeating the audit or guessing from subjective descriptions.

### Responsive CSS custom properties must be consumed dynamically

* **When to use:** When a spacing or typography value is declared as a CSS custom property and changes inside media queries.
* **How:** Verify the runtime computed value. A generated named spacing utility can compile to a default value and ignore later custom-property overrides. Use an arbitrary custom-property utility such as `mt-[var(--spacing-product-details-links-offset)]` only when the element truly owns that spacing, or a small CSS class that reads the variable directly. For shared section rhythm use `SectionWithTitle.spacing`; for final page-to-footer spacing, remember that `Footer` already owns `mt-[var(--spacing-responsive-section-y)]`.
* **Why:** The UI polish audit found 130 px Description offsets and 170 px mobile InfoPage padding even though the responsive variables declared smaller values, plus several pages that doubled the shared Footer rhythm.

### Mobile bottom navigation and categories flow

* **When to use:** When changing primary mobile navigation, category discovery, cart/favorites/profile access, or catalog toolbar behavior.
* **How:** Keep `MobileBottomNavigation` mounted from the localized root layout and visible only below the desktop breakpoint. It owns Home, Categories, Cart, Favorites, and Profile; category browsing is backed by `PublicApiController.getCategoryList(locale)` and `buildCategoryTree`, not hardcoded data. On catalog pages, route the Categories item and toolbar category trigger to the same `CatalogOverlayProvider` surface. Hide the entire bottom navigation while any category/filter/sort/catalog-search overlay is open and until its exit animation completes; do not reserve a panel offset for it. Parent categories with children drill down; each level includes `All products`. Use category codes/names only to choose meaningful icon metaphors. Profile has no route until implemented; use `ProfileUnavailableButton` so desktop and mobile show the localized tooltip/popup instead of a disabled dead link.
* **Why:** Phone users keep reachable primary navigation in normal browsing, while temporary catalog modal flows get the whole safe viewport and cannot have actions covered by the nav.

### Product rail banner and arrows

* **When to use:** When changing `GoodsCarouselWithImage`, home `Новинки`, similar products, or any carousel with a background/banner image.
* **How:** Use `.goods-carousel-banner` as the controlled visual banner layer and `.goods-carousel-track` for the product rail. Hide the banner below the desktop breakpoint when it becomes a tiny strip or background noise; on desktop, any card overlap must be intentional with the track above the banner layer. Carousel arrows should be hidden on phones or placed in reserved side lanes so they never cover product cards or controls.
* **Why:** The previous pattern let arrows and background imagery intrude into product cards, which made both desktop and mobile rails look broken.

### Category-backed home product rails

* **When to use:** When adding New Arrivals, Accessories, or another real product rail to the public home page.
* **How:** Use `HomePage/ProductCarouselSection` with a title, canonical `catalogLinks` destination, `PUBLIC_CATEGORY_CODES` value, section id, and banner sources. It must call the existing `PublicApiController.getProductsList` by category with `NEWEST`, map results to `routes.product`, return no section for a successful empty page, and delegate cards, banner layering, swipe, responsive slide sizing, arrows, availability UI, and accessible labels to `GoodsCarouselWithImage`.
* **Why:** One server-side data path preserves backend category membership and availability-first ordering while avoiding copied carousel implementations or hardcoded product IDs.

### Public empty and error states

* **When to use:** When catalog, favorites, cart, product detail, related products, or unknown public routes need a friendly no-data or failed-load state.
* **How:** Use shared `EmptyState` and `ErrorState` from `src/components/ui/shared`, localize copy under `states.*`, and wire actions through `routes.*` or explicit retry handlers. Keep these states inside the existing page/screen layout and tokenized with `--color-state-*`, `--spacing-state-*`, and `--shadow-state`.
* **Why:** Public pages should never show raw fetch errors, blank content, or the default framework fallback when the project has enough context to guide users onward.

### Real localized public 404 responses

* **When to use:** For unknown storefront URLs and dynamic product, catalog-category, or brand routes whose requested resource does not exist.
* **How:** Resolve entity existence in the route owner before rendering descendants, call Next `notFound()` only for a confirmed API 404, and keep the localized `not-found.tsx` UI. Do not put a route-wide `loading.tsx` streaming boundary above that decision; unexpected/temporary API failures must retain the safe error path instead of becoming false 404s. Verify with a production server and assert both status and localized body content.
* **Why:** A page that merely displays 404 copy with HTTP 200 is a soft 404 that misleads crawlers, caches, monitoring, and clients.

### Public unavailable product cards

* **When to use:** When rendering public product lists or changing `GoodCard`.
* **How:** Pass `stockQuantity` and `status` into `GoodCard`. If `status` is not `ACTIVE` or `stockQuantity <= 0`, keep the product link clickable, visually soften the image, show the localized `good.outOfStock` badge, and use a disabled add-to-cart button. On mobile, the badge must not collide with the favorite button; place and size it with `.product-card-badge` or equivalent safe positioning. Use `localProductStorage` for favorite state and `useCartProduct` for in-cart state so the active heart and basket state are visible everywhere product actions appear. Already-in-cart card/detail actions should show feedback and link to Cart rather than duplicating or incrementing the item.
* **Why:** Public users need a clear unavailable state, and unavailable products must not be addable to cart.

### SSR-safe local favorites/cart

* **When to use:** When implementing temporary public favorites/cart before account-backed persistence exists.
* **How:** Use `vympel_front/src/services/localProductStorage.ts` instead of direct `localStorage` calls. It owns `vympel:favorites` and `vympel:cart`, keys records by product id, stores product snapshots including `sku` when available, guards browser APIs for SSR, exposes `useFavorites`, `useFavoriteProduct`, `useCart`, `useCartProduct`, and `useCartActions` through `useSyncExternalStore`, makes background snapshot refreshes idempotent, resets corrupted stored JSON, keeps debug logging development-only, and returns explicit mutation statuses such as `added`, `removed`, `alreadyInCart`, `unavailable`, `stockLimit`, and `failed`. Use `getAvailableStock`, `canIncreaseCartItem`, and `isStockLimitReached` for cart quantity UI and never increment above `stockQuantity`; if refreshed stock is lower than the current positive quantity, reduce the stored quantity to that stock ceiling.
* **Why:** Cards, header counts, favorites page, cart page, and product summary stay in sync after toggles, reloads, and cross-tab storage events without hydration crashes.

### Public product action toasts

* **When to use:** When favorite or cart actions succeed, fail, are blocked by stock, or hit an already-in-cart state.
* **How:** Use `src/hooks/useProductActionToasts.ts` rather than calling `toast` directly from product components. The hook localizes copy, styles through the global Sonner provider, and attaches concise navigation actions labeled like `Перейти` to `routes.favorites()` or `routes.cart()`. Favorite removal must offer `Отменить` and restore the removed `ProductSnapshot` instead of navigating to Favorites. Toast text may wrap on mobile, but it must wrap cleanly inside the card; action buttons should use `.vympel-toast-*` as smaller rounded pills, not oversized debug-looking badges. Only show success toasts and analytics after a successful `localProductStorage` mutation result; use the stock-limit and checkout-data toasts for blocked quantity increases, empty checkout, unavailable cart items, and missing refreshed SKU/product data.
* **Why:** Favorite/cart feedback should be consistent across `GoodCard`, product summary, favorites, and cart pages, and storage failures should not be reported as successful user actions.

### Public product marketplace action removal

* **When to use:** When a marketplace field must remain in product data/CRM but its purchase CTA must disappear from the public product detail page.
* **How:** Remove the anchors and their wrapper directly from `ProductSummary`; do not hide them with CSS or change `kaspiUrl`/`wildberriesUrl`, API types, backend policy, CRM, Home/About marketplace cards, or the non-interactive Kaspi/Halyk payment tiles. Put `mt-product-summary-actions-gap` on the next existing action container in both available and unavailable states; `globals.css` owns the exact `--spacing-product-summary-actions-gap: 28px` value.
* **Why:** Display policy can change without breaking marketplace data ownership, while one named spacing owner prevents an empty container, doubled margin, keyboard ghost actions, or a collapsed product summary.

* **Mobile note:** Keep Sonner toast title/description text wrapping naturally inside the card. Do not reintroduce `!whitespace-nowrap`, hard text widths, or debug-badge-like toast surfaces for normal success/info actions.

### WhatsApp cart checkout message builder

* **When to use:** When changing cart checkout or WhatsApp order handoff behavior.
* **How:** Keep the WhatsApp destination in `CONTACT_LINKS.whatsapp`, but build order text through `src/utils/cartCheckout.ts`. Validate first with `getCartCheckoutIssue`; do not redirect for empty carts, missing product/SKU data, unavailable products, or quantities above stock. `buildWhatsAppOrderMessage` must include localized greeting, all positions, product name, quantity, unit price, line total, article/SKU as the final line for each item, and total order sum, then `buildWhatsAppOrderUrl` URL-encodes the message.
* **Why:** Checkout text is customer-facing but SKU/article is technical data; centralizing the format prevents missing totals, stale static WhatsApp links, and article fields appearing in the wrong place.

### Stock-limit tooltip pattern

* **When to use:** When a cart quantity increase is disabled because the item already reached available stock.
* **How:** Use `src/components/ui/tooltip.tsx` shadcn Tooltip components, style Tooltip content with VYMPEL surface/border/shadow tokens, wrap the disabled button in a non-disabled `<span>` via `TooltipTrigger asChild`, and pair it with subtle inline localized text such as `cart.stockLimitInline`.
* **Why:** Native disabled buttons do not emit hover/focus events reliably, and the user should know the reason without layout shifts or a harsh warning block.

### Stable favorites/cart effect keys

* **When to use:** When refreshing local favorite/cart snapshots or loading related products from browser-backed product ids.
* **How:** Derive a sorted primitive id key such as `"1,2,3"` for effect dependencies, rebuild arrays or `Set`s inside the effect, and avoid depending on sorted store item arrays whose order can change after writes.
* **Why:** Snapshot refreshes and card favorite-state sync can otherwise reshuffle `updatedAt`, recreate arrays, retrigger effects, and cause repeated product fetches or apparent page freezes.

### Honest product image empty states

* **When to use:** Whenever a product image URL is null or the product media list is empty on detail, card, search, favorites, or cart surfaces.
* **How:** Render `ProductImageFallback` with localized `productImageFallback.label`; keep the existing image frame dimensions and omit thumbnail/zoom controls when there is no real gallery media. Never substitute decorative catalog artwork such as `/clocks.png`.
* **Why:** Fake product photos misrepresent catalog data, while one shared styled state keeps every surface honest and visually stable.

### Overflow-safe product details

* **When to use:** For product descriptions, translated feature values, brand links, or other administrator-entered copy beside a specs column.
* **How:** Give the grid and both children `min-width: 0`; apply `.product-long-copy` to user content so normal text and unbroken strings wrap with `overflow-wrap: anywhere`. Do not hide or truncate the full description.
* **Why:** CSS grid/flex children otherwise retain an intrinsic minimum width and can paint over the characteristics column.

### Compact product-model variant selector

* **When to use:** A product detail response contains two or more products in the same derived model group.
* **How:** Render a semantic `ul` of canonical localized product links immediately after the product title and before gender in the right summary column. Preserve the backend's product-ID-ascending order on every sibling route; never promote the current product to the front. Keep each 60px thumbnail independent, mark only the current link with `aria-current="page"` and one token-backed one-pixel black border, keep siblings neutral with a subtle hover, and use one inset focus-visible outline that replaces the border instead of adding a ring or shadow. Use `overflow-x: auto` inside a `min-width: 0` owner and hide groups of size one. Load dynamic object-storage thumbnails directly so a containerized Next server does not proxy a host-only MinIO URL: since 2026-11-06 the tile uses `ResponsiveProductImage` with `sizes="60px"` and a 320px ceiling (DPR 1-2 select w160), absolutely positioned `inset-0 size-full object-contain` to keep the former `fill` geometry, never `next/image` `unoptimized` (it emits no srcSet); replace null or failed media with `ProductImageFallback`.
* **Why:** Route navigation preserves independent price/stock/media/analytics/cart/favorite identity, while the contained rail remains accessible and cannot widen a phone page.

### Trigger-independent catalog popovers

* **When to use:** For desktop category, filter, sort, or search dropdowns in the catalog hero toolbar.
* **How:** Make `.catalog-toolbar-shell`, the visible white card supplied through `BannerWithPageContent.contentClassName`, the invariant containing block. From 768px, make `.search-toolbar` static and keep the catalog search frame at exactly `top: 19px; right: 38px`; active search stays centered in the same shell. Category/filter/sort panels resolve against the card and must not change those measurements. Keep the mobile under-768 host-overlay behavior and the full text/search mode at 1440.
* **Why:** `width: 100%` on a positioned trigger or inner row means the wrong width/edge. The visible card must own full-width, zero-gap desktop surfaces.

### Public breadcrumb typography

* **When to use:** On catalog, product, and brand breadcrumbs.
* **How:** Use `.public-breadcrumb` plus the shared `text-breadcrumb` token: `20px`, `font-weight: 300`, and plain black `text-primary` for links, separators, and the current item. Render separators through `PUBLIC_BREADCRUMB_SEPARATOR` from `src/config/publicBreadcrumb.ts`; do not read separate locale keys for this glyph. Keep long trails on one internally scrollable line at narrow widths.
* **Why:** Breadcrumb hierarchy must remain consistent and readable without causing body overflow.

### Footer-owned final page rhythm

* **When to use:** On standard public pages whose final content is followed by the shared Footer.
* **How:** Footer owns the only final gap through `--spacing-responsive-section-y`: 120px desktop, 96px tablet, and 64px mobile. Page wrappers use top spacing only and must not add final `pb-*`, `mb-*`, or a second responsive section gap. Home/About keep their intentionally composed section rhythm.
* **Why:** Splitting the same visual gap across page padding and Footer margin doubles whitespace and makes routes disagree.

### Explicit shared section spacing

* **When to use:** When `SectionWithTitle` needs standard section rhythm, a smaller subsection transition, or spacing supplied by a parent layout.
* **How:** Use `spacing="section"` (default), `spacing="subsection"`, or `spacing="none"`. Product related-to-contact uses the subsection token at 72/56/40; catalog sections inside a tokenized flex `gap` use `none`. Do not try to override `.responsive-section-gap` with an arbitrary `mt-[...]` class because authored CSS can win the cascade.
* **Why:** One explicit spacing owner avoids margin collapse, specificity surprises, and doubled parent/child gaps.

### Code-first mobile category icons

* **When to use:** In the mobile category tree or any category navigation fed by backend category DTOs.
* **How:** Resolve the normalized category code through `CATEGORY_ICON_BY_CODE` first and render one 20px Lucide outline icon inside the existing 40px box. Use code-family fallback next and localized-name heuristics only when an unknown record has no useful code. Keep `WATCH_KIDS` distinct from `WATCH_WRIST`.
* **Why:** Labels change with locale, while backend codes are stable; name-first heuristics duplicate or misclassify icons.

### Separate CRM frontend app

* **When to use:** When adding CRM/admin-only UI, protected routes, dashboards, tables, or management forms.
* **How:** Keep CRM code under `vympel_crm`, with its own `package.json`, `src/app` routes, `src/shared/api` client, `src/shared/i18n` messages, `src/shared/ui` primitives, and `src/app/globals.css` `--crm-*` tokens. Do not mix CRM screens into `vympel_front`.
* **Why:** The public storefront and admin workflows have different auth, density, routing, and deployment needs; keeping CRM separate prevents storefront coupling.

### CRM API client and session handling

* **When to use:** When the CRM frontend needs protected backend data.
* **How:** Use `vympel_crm/src/shared/api/client.ts` instead of ad hoc fetch calls. It reads `NEXT_PUBLIC_CRM_API_BASE`, includes credentials, attaches only the access token from `sessionStorage`, preserves multipart boundaries, and keeps 401 and 403 distinct. A 401 joins one module-level refresh promise, rotates the HttpOnly cookie, saves the new access token, and retries once; a second 401 clears once without looping. A 403 preserves the session and emits localized forbidden feedback. Login/refresh/logout never recursively refresh.
* **Why:** Protected screens need consistent auth behavior under expiry and concurrency without turning authorization denial into logout or creating refresh storms.

### Rotating CRM refresh sessions

* **When to use:** For CRM login, session restoration, access-token renewal, logout, role changes, or user disable operations.
* **How:** Return the short-lived access JWT in JSON, but set the refresh JWT only as a host-only HttpOnly cookie scoped to `/api/crm/auth`, with `SameSite=Lax` and `Secure=true` in production. Persist only SHA-256 hashes of refresh `jti` values. Rotate under a pessimistic lock, mark replacements, revoke the active family on replay, revoke all active sessions after role removal/user disable, and validate exact `Origin`/`Referer` on cookie-authenticated refresh/logout requests. Keep production CRM/API same-site unless this threat model is redesigned.
* **Why:** JavaScript cannot exfiltrate the refresh credential, stolen rotated tokens cannot be replayed silently, and role/status changes take effect without waiting 14 days.

### Same-origin protected CRM routing

* **When to use:** When the CRM UI and `/api/crm/*` share one Nginx hostname while the UI also has a VM-only Basic Auth gate.
* **How:** Compile `NEXT_PUBLIC_CRM_API_BASE` as the protected host plus `/api/crm`. Apply Basic Auth to the UI and exact login/refresh/logout paths, but set `auth_basic off` on every other `/api/crm/*` location so `Authorization: Bearer <access-token>` reaches Spring unchanged. Keep the refresh cookie host-only, Secure, HttpOnly, `SameSite=Lax`, and scoped to `/api/crm/auth`; allow the protected host explicitly in backend CORS/trusted-origin configuration. Never place Basic Auth credentials, hashes, or header workarounds in source, images, or build arguments.
* **Why:** A request cannot use the same `Authorization` header for Nginx Basic credentials and the CRM Bearer JWT. The split preserves ingress privacy for the UI/auth bootstrap while leaving backend JWT/RBAC as the authorization boundary for protected API work.

### CRM global mutation feedback

* **When to use:** When a CRM action calls a backend mutation, including login/logout, create/update/archive, quick edits, user status changes, collection creation, or product photo upload.
* **How:** Wrap the app with `NotificationProvider`, call `useNotifications().success(...)` or `.error(...)` with localized messages, and use `getCrmErrorMessage(error, fallback)` so raw Java/SQL/stack messages do not leak into the UI.
* **Why:** Admin actions need visible loading/success/error feedback, but technical backend exceptions should not be shown directly to users.

### CRM destructive confirmations

* **When to use:** Before destructive CRM mutations such as review soft-delete, request cancel, CMS block delete, or product image delete.
* **How:** Use `vympel_crm/src/shared/ui/ConfirmDialog.tsx` and CRM `--crm-*` dialog tokens instead of `window.confirm()`. Keep the underlying mutation in the feature component, pass localized labels, close on outside click/Escape/cancel, and keep the clicked destructive action disabled or loading while the mutation is pending.
* **Why:** Browser confirms are unstyled, unlocalized, and inconsistent with CRM loading/error feedback; a shared dialog keeps destructive actions accessible and auditable without changing backend contracts.

### CRM request processing UI

* **When to use:** When adding or changing customer/application request handling in CRM.
* **How:** Keep the route under `vympel_crm/src/app/requests`, render with `ProtectedShell`, fetch through `crmApi.requests/newRequestCount/request`, mirror DTOs in `shared/api/types.ts`, keep strings in `shared/i18n/messages.ts`, and use CRM `Text`/`Heading`/`Button` plus `--crm-*` globals. Show a new-count metric, RHF search/status filters reset to page zero, a pageable table, a detail panel for status/comment processing, and localized success/error notifications. Disable every action while a mutation is pending and show the shared button spinner on the actual clicked action.
* **Why:** Request handling is operational CRM work; staff need clear status, safe comments, and reliable feedback without public-storefront coupling.

### CRM product photo upload UI

* **When to use:** When adding or changing product images from the CRM product create/edit form.
* **How:** Let admins select up to 10 files, validate supported image MIME types plus matching `.jpg/.jpeg/.png/.webp/.gif` extensions and the 10 MB per-file limit before upload, preview selected files with local object URLs, create the product before uploading photos for new products, then refresh from structured `ProductResponse.images`. Existing images expose localized Make main/Delete/Up/Down actions, a visible main badge, compact loading states, and a styled no-photo/broken-photo fallback. After a successful new-product save/upload, navigate to `/products/{id}`; on upload failure, keep that created-product route available for retry.
* **Why:** The backend media contract is product-id based, so new products need an id before images can be attached; refreshed server data keeps the UI aligned with stored MinIO links and never silently drops selected files or management failures.

### Discoverable CRM product lists

* **When to use:** When changing CRM product creation, list retrieval, search, status, or paging.
* **How:** The unfiltered API must include `DRAFT`, `ACTIVE`, and `ARCHIVED`, default to `createdAt DESC`, and expose zero-based paging. Search ID/model/SKU/status/brand/category code/category name/localized product name with a separate non-null text query; combine it with a validated status filter when selected. Reset the page to zero on search/status changes and expose previous/next controls plus counts. CRM list requests and responses are no-store, and create/update/image/delete mutations must broadcast `notifyProductListChanged` so cached list routes refetch; focus also refreshes the current query.
* **Why:** A successful create is not usable if the product lands on an unreachable page or disappears because the list silently filters drafts.

### CRM brand deletion in the brand picker

* **When to use:** Removing an unused brand from product create/edit or bulk forms.
* **How:** Pass `deletion={referenceDeletion.actionsFor("brands")}` to the brand `ReferenceSelect`; trash shows only when the option has `deletable === true` (backend marks the six storefront landing-page brands false). `useReferenceDeletion` calls `crmApi.deleteBrand`, maps `BRAND_IN_USE`/`BRAND_PROTECTED`, and `removeReferenceFromCache("brands")` also drops that brand's collections; `clearDeletedReference` clears `brandId` plus `collectionId`/`productionCountryId`. ProductForm also clears the inline collection draft brand. Tests select brands through the picker (`[data-reference-choice]`), not `fireEvent.change` on a select.
* **Why:** Same deletion UX as collections and characteristics, and no stale brand-scoped values survive in unsaved forms.

### CRM inline brand creation

* **When to use:** A product form needs a brand that does not exist yet.
* **How:** Mirror the collection section in `ProductForm`: hint + secondary toggle, `crm-form-section__body` with a `crm-grid crm-grid--form`, a dedicated RHF form (`BrandFormState`), and a primary save button. Country is a native select of `references.countries` plus the `NEW_COUNTRY_OPTION` sentinel that reveals ISO2 + RU/EN/KZ name fields. Validate and build the payload with `brandCreate.ts`, map backend codes through `brandCreateErrorMessages`, merge the response with `mergeBrandOption`/`mergeBrandCountryOption`, select the new brand (clearing collection and production country) and make it the collection-form brand.
* **Why:** Same visual pattern as collection creation and no page reload; derived brand country keeps working because the response is a full `BrandFeature`.

### CRM inline collection creation

* **When to use:** When a product create/edit workflow needs a missing collection.
* **How:** Keep the UI inside `ProductForm`, keep the embedded collection fields in React Hook Form, require a brand plus RU/EN/KZ names and descriptions through the existing localized helper, call `crmApi.createCollection`, append the returned option into `references.collections`, and select the new `collectionId` without a full page reload.
* **Why:** Collection creation is part of catalog entry and should not force admins to leave the product form.

### CRM category-first product forms

* **When to use:** When creating or editing CRM product forms and category-specific fields.
* **How:** `/products/new` must load references and render only category selection first. After category selection, RHF owns values and `useWatch` drives conditional sections. Require only category, RU/default name, model, non-negative integer price/stock, and brand; default new items to `DRAFT`. EN/KZ names, all descriptions, collection, photos, links, and category characteristics are optional. Render only the selected profile's optional spec fields and lock category on edit unless a safe cross-profile migration exists.
* **Why:** Admins should not see every possible product detail field at once, and hidden mismatched fields must not be submitted.

### Draft-friendly product validation

* **When to use:** When changing single or bulk product create DTOs, CRM validation, category details, or publication defaults.
* **How:** Keep frontend and backend requirements identical. Missing optional fields must be omitted/null-safe, partial wristwatch/interior detail rows must persist through nullable detail columns, and only mismatched category-profile payloads should be rejected. Use localized CRM validation fallbacks for backend `VALIDATION_ERROR` responses.
* **Why:** CRM must be able to save incomplete draft catalog items without surprising backend-only failures.

### CRM product table real values

* **When to use:** When displaying or quick-editing CRM product price or stock.
* **How:** Treat `product.price` and `product.stock_quantity` as the only source of truth. Backend quick updates must write those entity fields, `ProductResponse` must explicitly expose those same fields, and CRM inputs must initialize/resync from `ProductResponse.price` and `ProductResponse.stockQuantity`. Render missing/null values as empty state, reject blank/invalid quick saves instead of converting them to `0`, replace the row from the mutation response, and refetch the list after mutation.
* **Why:** The CRM table must reflect persisted backend values after update and reload; fake defaults such as `200000` or fallback stock `0` hide real data problems.

### CRM bulk product creation

* **When to use:** When admins need to create several products for one category.
* **How:** Start with category selection, derive profile/default type through `productCategoryProfile.ts`, keep `common` and rows in RHF, and require only common/category essentials plus each row's RU name/model/price/stock. Descriptions and profile specs remain optional common defaults/row overrides; send a detail object only when at least one detail exists, preserving missing members as null/omitted. Backend merges values and delegates to `ProductService.create`.
* **Why:** Bulk creation must stay aligned with the single-product category rules and must not show all possible specs for all categories.

### Product name and description translations

* **When to use:** When changing product create, edit, detail, CRM bulk, or product response contracts.
* **How:** Use `productName.name_ru/name_en/name_kz` and optional `description.desc_ru/desc_en/desc_kz` everywhere. Require RU name only; normalize missing EN/KZ values to RU for public fallback. Store long descriptions exclusively in `product_description_i18n.content_md`; `ProductDescriptionI18n.title` remains a short legacy field and must not receive description copy. Return full translations for edit hydration.
* **Why:** Product text must stay multilingual and draft-friendly without sending long content into 255-character columns.

### Public product analytics tracking

* **When to use:** When public product view, favorite, or add-to-cart interactions need analytics.
* **How:** Send analytics events asynchronously through the public API client, include a session id when available, guard product views against duplicate sends in the same session, and swallow tracking failures. Favorite/cart UI should emit `FAVORITE`, `UNFAVORITE`, `ADD_TO_CART`, and `REMOVE_FROM_CART` from interaction handlers, not render effects.
* **Why:** Analytics is useful only if it never breaks product browsing, favorite toggles, or add-to-cart controls.

### Localization-first UI text

* **When to use:** For all new or touched user-facing labels, placeholders, headings, breadcrumbs, aria labels, helper text, empty states, validation messages, and button text.
* **How:** Add the string to every locale file in `src/messages/*.json` first, then render it with `getTranslations` in server components or `useTranslations` in client components. Keep dynamic text as localized templates with variables.
* **Why:** Prevents raw Russian/English/Kazakh text from drifting across JSX and keeps locale-prefixed routes consistent.

### Text and Heading typography primitives

* **When to use:** For normal user-facing typography and headings.
* **How:** Use the project `Text` component for normal text and the project `Heading` component for headings. Use `Text as="span"` for inline text inside controls or labels where a paragraph would be invalid. Use raw typography tags only when required for semantics or accessibility, and still apply project typography tokens.
* **Why:** Keeps font sizes, weights, colors, and semantics consistent without duplicating typography classes.

### Globals token first

* **When to use:** When a component needs a reusable font size, placeholder size, line height, color, or visual design value.
* **How:** Add or reuse a named token in `src/app/globals.css` / `TextVariants` first, then use named classes such as `text-2xs`, `text-product-title`, `text-text-product-muted`, or `bg-button-bg-product` in components. Do not use arbitrary Tailwind values like `text-[15px]`, `placeholder:text-[15px]`, or raw hex colors when the value should be reusable.
* **Why:** Prevents one-off UI values from spreading and makes Figma-aligned values reusable.

### Exact-commit accessibility and SEO audit handoff

* **When to use:** When auditing the public storefront without implementing fixes in the same task.
* **How:** Pin branch/SHA/remote/worktree state, count route patterns and locales from source, require source plus rendered/HTTP/test evidence for confirmed findings, write checkpoint evidence progressively to `docs/audits/FRONTEND_ACCESSIBILITY_SEO_AUDIT.md`, and mirror every confirmed ID into `CODEX_FRONTEND_ACCESSIBILITY_SEO_IMPLEMENTATION_PROMPT.md` with exact files, constraints, tests, manual checks, acceptance criteria, and external dependencies. Keep optional schema/social enhancements distinct from WCAG failures and preserve unsupported browser/AT/performance tooling as limitations rather than passes.
* **Why:** A future implementation session can reproduce the issue, preserve working foundations, and apply fixes in dependency order without treating a scanner, stale prior report, or temporary deployment as current proof.

## Backend Patterns That Work

### Safely bootstrap a vulnerable APT client

* **When to use:** The pinned Jammy runtime predates the CVE-2026-109518 security update.
* **How:** Apply `-o Acquire::Retries=0` separately to the initial update and the apt/libapt-pkg6.0 upgrade. Before installing other packages, require successful dpkg queries, installed status, `dpkg --validate-version` and both versions >= 2.4.15ubuntu0.1. Explicitly exit on a failed loop iteration so a later passing package cannot mask failure. Keep signature checks and the canonical Trivy threshold unchanged.
* **Why:** Retry suppression protects the bootstrap acquisition itself. Successful apt-get alone does not prove a fixed installed package. The network-free rehearsal executes the Dockerfile guard with real dpkg and independent old/missing/malformed package controls.

### Bounded upload encoding and reviewed backfill

* **When to use:** New product/CMS raster uploads or a separately authorized existing-media batch.
* **How:** Validate bytes/dimensions first, use one native encoder slot (awaited within the caller's deadline, never failed immediately) and a shared 20-second product-batch deadline, preserve GIF/APNG and EXIF-rotated JPEG originals (orientation absent/1 is safe to encode), upload checksummed derivatives before the original, and persist only completed family keys. Keep the backend's native codec/version in the backfill manifest. Use conditional writes and GET/verify before reference changes; generated SQL ends in ROLLBACK. Do not deduplicate separately owned upload records merely because their photo bytes match.
* **Why:** This avoids request-time CPU spikes, broken srcSet promises, alpha/orientation/animation loss, and overwriting cached URLs. Cwebp versions can differ slightly in output; a checksum conflict requires review, not replacement. Both deletion paths must expand the same bounded family contract. Never run the sample as an automatic full-library migration.


### Locked create-only legacy media conversion (2026-11-06)

* **When to use:** Converting existing legacy product/CMS originals, or finishing uploads whose family could not be built inside the request budget.
* **How:** Use `ResponsiveMediaConversionService` (one row per transaction) via `ResponsiveMediaBackfillService`, the ADMIN endpoint, the deferred converter or the opt-in job — never ad-hoc SQL. Lock the owner first (product row then its image rows, same order as upload/reorder; or the `cms_media` row), CAS the observed key, skip shared/orphaned/inactive keys, reuse the legacy UUID/extension for the family path, write create-only and compare bytes on 412. Change only the key column. Enqueue CMS revalidation in the same transaction. Keep the batch service non-transactional so locks never span several encodings.
* **Why:** It gives the old guarded-batch guarantees (originals untouched, complete family before reference, CAS, exact restore derivable from the family path) without a manual SQL procedure per ten images, and it lets fallback uploads become responsive automatically.
* **Gotcha:** `ObjectStorageService.delete(originalKey)` expands a family original into all derivatives. Rollback cleanup for a conversion must delete only keys this attempt created (`registerExactRollbackCleanup`), otherwise a rolled-back attempt that reused pre-uploaded derivatives would delete them.
* **Gotcha:** Methods called through the CGLIB-proxied `ObjectStorageService` from another bean must be public; package-private calls can run on the proxy instance with null fields.

### Running the media backfill on staging (2026-11-06)

* **When to use:** Converting legacy media on the deployed staging after a release that contains `ResponsiveMediaConversionService`.
* **How:** Take a fresh DB dump + MinIO tar first. From the operator's signed-in CRM tab (Claude in Chrome; the in-app browser could not accept the Basic Auth login), obtain a bearer with `POST /api/crm/auth/refresh` (credentials include) and call `POST /api/crm/media/responsive-backfill` with `dryRun: true` for PRODUCT and CMS, review, convert one row (`limit: 1`) and verify its public objects, then loop `limit: 25` with `afterId = nextAfterId` while `hasMore`. Run the loop as a detached async function in the page and poll a `window` variable: one call can take ~45 s, longer than the extension's 45 s evaluate timeout. Audit on the VM: every changed key is a complete family, its legacy key is derivable and still present, and storefront HTML on port 3000 contains no legacy URLs.
* **Why:** 116 rows converted in about 6 minutes with zero skips, reuse of the 63 pre-uploaded second-batch objects, ~80% backend CPU and no service impact.
* **Gotcha:** A refresh call from a script rotates the refresh cookie; an already-open CRM page that refreshes concurrently can show "Не удалось загрузить данные" until reload. It does not end the session.

### Rank the matched IDs before pagination without changing matching

* **When to use:** Default catalog searches without explicit sorting.
* **How:** Preserve an unsorted Pageable for implicit search; pass only that search to the relevance-enabled `findIds` overload. Add a CASE ORDER BY ahead of availability: normalized exact name across stored locales, exact model/SKU, name prefix, contained phrase, remaining matches. Prefix precedes the broader contains bucket so it remains meaningful. Rank-only text normalization/LIKE escaping does not belong in `searchSpecification`. Reuse the unchanged count specification and batched summary hydration; stable createdAt/ID ties keep pages consistent. Quick search retains the old overload.
* **Why:** Per-page sorting cannot recover a globally misplaced exact match. Joining every locale name can duplicate products; correlated EXISTS preserves one row per product and unchanged eligibility.

### CRM-managed brand -> country domain (replaces the closed domain on 2026-11-13)

* **When to use:** Adding brands/countries, or any read/write involving brand identity, country identity or brand-country mapping.
* **How:** Create brands only through `POST /api/crm/brands` / `CrmBrandService`: slug `code` from the latin name, case-insensitive duplicate check, transaction-scoped advisory locks on brand/country keys, then insert `brand` + `brand_country` (and, for a new country, `country` + RU/EN/KK `country_i18n`) in one transaction. The deferred triggers from `2026-11-13-01-crm-managed-brands.xml` reject a brand without a country or a country without three names at commit. `SupportedCatalogDomainService` resolves assignments from the DB; keep product validation (`requireAssignment`, `BRAND_COUNTRY_MISMATCH`) going through it. Storefront `PUBLIC_BRANDS` landing pages remain a separate closed list.
* **Why:** Admins need new brands without a migration, while the DB still guarantees exactly one country per brand.

### Closed supported catalog domain (historical, superseded 2026-11-13)

* **When to use:** Any backend read or write involving brand identity, country identity, brand-country mapping, CRM references, product validation, or public brand/country filters.
* **How:** Keep the six mappings in `SupportedBrandCountry` and resolve persisted entities through `SupportedCatalogDomainService`. Require one active exact brand, one active exact ISO country, and one mapping; reject unsupported brands and crafted country mismatches before persistence. Let database checks and deferred exact-domain triggers protect direct SQL. Do not query arbitrary brand/country rows into CRM or public options.
* **Why:** One application mapping plus database enforcement prevents API, CRM, storefront, and direct writes from drifting into different catalogs.

### Controller-service-repository layering

* **When to use:** For backend feature work and API changes.
* **How:** Keep HTTP concerns in `controllers`, business rules in `services`, persistence in `db/repositories`, entities in `db/entity`, and DTO conversion in `mappers`.
* **Why:** This is the established Spring Boot structure in the backend.

### Liquibase-first schema changes

* **When to use:** Any time a table, column, constraint, seed, or relationship changes.
* **How:** Add a new changelog file under `src/main/resources/db/changelog`, include it in `db.changelog-master.xml`, and keep JPA `ddl-auto: validate`. For identity spelling/slug corrections, update the existing row in place, HALT on a conflicting canonical row, update only proven localized/denormalized references, and test that no delete/reinsert or product FK rewrite occurs. Check the full prior schema history before adding table preconditions: `brand_i18n` was removed by `2026-02-08-01`, so current brand corrections must use the canonical `brand` row and active CMS translation tables rather than referencing that historical table.
* **Why:** Hibernate validates the schema instead of creating it, so database changes must be migration-backed; primary-key-preserving corrections keep every product association stable.

### Derive the packaged Liquibase boundary from the master changelog

* **When to use:** Finite migration-only startup, release-manifest generation, or any check that must prove the application image and database history belong to the same migration graph.
* **How:** Parse the packaged master changelog and use the exact final included changeset id/author/file instead of copying a constant into Java, shell, examples, or runbooks. Require the full database history to be a subset of packaged identities, require the packaged final identity to have run, and allow a packaged `runOnChange` row to be the newest execution. Keep rollback blocks fail closed when reversal would delete referenced seed data or collapse product-specific values; abort rather than substituting a lossy default.
* **Why:** Derived identities prevent stale release metadata, while full-history subset checks catch a database migrated by code newer or different from the running image without false-failing legitimate packaged reruns.

### Secure remote marketplace preview pipeline

* **When to use:** Importing metadata from an operator-supplied marketplace URL before a CRM product exists.
* **How:** Keep the endpoint ADMIN/MANAGER authenticated, source/actor/global rate-limited, non-transactional, concurrency-bounded, and preview-only. Accept only the exact HTTPS marketplace hosts and product path, reject credentials/non-default ports/private or special resolved addresses, disable ambient proxies, revalidate every redirect, and share one total deadline across the full redirect/body sequence. Reject unexpected content encodings and content types, cancel the subscriber on the first byte beyond the body cap, and return safe domain error codes. Parse structured product data first, then constrained embedded/semantic fallbacks; skip aggregate specification rows. Map only through the selected category profile and existing reference dictionaries using exact, normalized, then explicit-alias resolution. Reject multiple numeric tokens, ranges, fractional integers, overlong contract fields, conflicting duplicate destinations, and brand-country mismatches instead of selecting or truncating a value. Report unknown labels as unmapped and known labels with invalid/ambiguous values as unresolved. Never call product repositories or create dictionary rows from scraped text.
* **Why:** Remote HTML is untrusted and unstable. Layered request and concurrency bounds protect finite resources, while a conservative preview keeps SSRF, parser drift, guessed/truncated references, and accidental persistence out of the normal product-create contract.

### Forward-only catalog normalization with FK-safe deletion

* **When to use:** Replacing a permissive reference-data catalog with a closed supported domain on databases that may contain aliases, duplicates, and unsupported product graphs.
* **How:** Define only provably equivalent aliases; choose or insert canonical survivors; count affected brands, countries, collections, products, and dependent rows before mutation; reassign supported alias products and merge duplicate collections; delete unsupported product roots so existing cascades remove dependent graphs; then delete unsupported brands/countries and install exact-domain constraints. Rehearse old release -> representative dirty data -> new release -> second startup on disposable PostgreSQL before release. Never edit already released changesets.
* **Why:** Product and interior-country foreign keys use different delete actions, so ordering and survivor reassignment are required to preserve valid products while removing unsupported graphs safely.

### Canonical public brand spelling without runtime aliases

* **When to use:** When a public brand display name, database code, or slug is corrected.
* **How:** Update `PUBLIC_BRANDS`, brand-page copy/assets, sitemap/internal-link consumers, backend persistent data through a new forward migration, localized values, CMS references, tests, and project docs together. Normalize only proven aliases during migration and remove compatibility matches/redirects after the closed catalog becomes authoritative.
* **Why:** Storefront, CRM, API facets/search, and SEO must resolve one canonical identity; runtime aliases keep obsolete values reachable and can hide incomplete database cleanup.

### Constraint migrations with production-copy rehearsal

* **When to use:** When adding checks/uniqueness or normalizing live business data.
* **How:** Ship read-only diagnostics, HALT on unknown dirty rows, correct only exact audited rows, define explicit schema rollback and honest data forward recovery, dump/restore the current DB to a disposable copy, run finite Spring/Liquibase proof plus direct invalid SQL there, and migrate live only after it passes.
* **Why:** Constraints are only safe when the current data and the full applied migration chain are proven, not assumed.

### MapStruct DTO mapping

* **When to use:** When converting entities to request/response DTOs.
* **How:** Add or update mappers under `mappers/**` with `@Mapper(componentModel = "spring")`; use existing reference mapper patterns for relationships.
* **Why:** The backend already uses MapStruct and Spring-managed mappers.

### Transactional service writes

* **When to use:** For multi-step writes such as product creation, category linking, watch details, descriptions, names, and media persistence.
* **How:** Put `@Transactional` on the service method that coordinates the write.
* **Why:** Product creation spans multiple tables and should complete atomically.

### Environment-driven backend configuration

* **When to use:** For datasource, JWT, S3/MinIO, CORS, server port, or other deploy-time settings.
* **How:** Read values through base `application.yml` placeholders with no usable secret/service fallback, keep developer/test fixtures only in explicit profile files, validate typed properties, and run the pre-bean non-local security validator. Production must inject DB, independent JWT/limiter keys, Redis, S3, exact HTTPS CORS, secure cookie, and required CMS values.
* **Why:** Checked-in production secrets and single-origin CORS are security and deployment risks; validated config fails early instead of failing during a request.

### Distributed layered abuse controls

* **When to use:** Authentication, registration, public writes, analytics, quick search, catalog reads, or other endpoints exposed to unauthenticated volume.
* **How:** Route every limiter operation, including login-backoff retry/reset/block calls, through `RateLimitService`; use atomic Redis state outside explicit local/test profiles, strictly cardinality-bounded memory only for local/test, HMAC-digested identities, and a small bounded sequence of global/source/account-or-content checks before service or repository work. Keep high-risk store failure closed and deliberately chosen read availability paths open.
* **Why:** Produces multi-instance-correct limits without exposing personal identifiers or allowing rejected traffic to consume database work.

### Trusted proxy client identity

* **When to use:** Any protection or audit rule needs the originating client address behind an ingress.
* **How:** Trust `X-Forwarded-For` only when the direct peer is inside an explicitly configured numeric CIDR. Walk the bounded chain from the trusted edge, reject malformed/oversized input, and otherwise use the direct peer. Keep Spring's generic forwarded-header rewriting disabled unless the whole deployment trust model is redesigned.
* **Why:** Prevents direct clients from selecting arbitrary limiter buckets with spoofed headers.

### Secure non-local startup validation

* **When to use:** Configuration includes credentials, signing/HMAC keys, browser origins, cookies, Redis, object storage, or service-to-service secrets.
* **How:** Put usable developer fixtures in explicit `application-local.yml`/`application-test.yml`; keep the base values blank/secure; run `NonLocalSecurityConfigurationValidator` before bean creation; reject a disabled limiter, weak/placeholders, local services, insecure transport, memory limiting, wildcard origins, and mixed production/local profiles without printing values.
* **Why:** Turns deployment misconfiguration into an immediate safe failure instead of a silently insecure runtime.

### Bounded pageable endpoints

* **When to use:** For public catalog/search/list endpoints or CRM list/moderation/activity/user pages.
* **How:** Normalize `Pageable` through `PageableUtils.cap(...)` in controllers before calling services. Public catalog/category product reads currently cap to 60 items; CRM product/review/user/activity reads cap to 100. Keep sort aliases allow-listed before constructing the final `PageRequest`.
* **Why:** Trusting arbitrary client `size` values enables expensive queries and memory pressure; central caps keep API behavior predictable without changing every service.

### Bounded staged recommendation projections

* **When to use:** When recommendation selection needs multiple fallback stages but response cost must not grow with the number of cards.
* **How:** Load the source profile once, rank all valid candidates in one native/projection query with an explicit stage `CASE`, deduplicate IDs in a `LinkedHashSet`, then hydrate every selected card through `PublicProductSummaryRepository`. Aggregate approved ratings and pick main/first media in that shared query; convert storage keys to public URLs in memory. Cap the public limit at 12, keep finite query timeouts, and stream `AsyncProductRecommendations` behind null-fallback server `Suspense` so the main page never awaits optional work.
* **Why:** This preserves deterministic stage order and locale/media/rating completeness while holding a non-empty response to exactly three repository queries and avoiding N+1 entity/name/media/rating lookups.

### Fixed-query catalog facets

* **When to use:** Whenever catalog filter metadata, localized option labels/counts, category inheritance, or price bounds change.
* **How:** Keep category-profile resolution separate. Use `CatalogFacetRepository` for one grouped base query (`price`, `brand`, `country`) and at most one grouped wrist/interior profile query. Return compact facet rows; never load `Product`, watch-detail, or interior-detail entities just to aggregate, and never issue one `count` per option. Preserve the established response key/order/source/labels and verify response bytes/fixtures for generic, parent/child wrist, interior, and accessories modes.
* **Why:** Option cardinality can grow without growing SQL count. On the 600-product Step 6 fixture, generic/wrist/interior/accessory metadata changed from 39/108/97/41 logical queries to 1/4/4/3 including category-context reads.

### Shared public product summary projection

* **When to use:** Public catalog cards, quick search rows, cart/favorite refresh, or recommendation cards need current compact product data.
* **How:** Select bounded IDs first, then call `PublicProductSummaryRepository` once. The projection owns locale/RU name fallback, current price/stock/status, main image key, visible active category, brand/collection, and approved rating aggregate. Keep object-key-to-public-URL conversion in `ObjectStorageService`. Do not replace N+1 with a multi-to-many fetch-join Cartesian product.
* **Why:** One purpose-specific projection prevents separate name/media/category/rating queries while keeping public visibility consistent across consumers.

### Bounded derived model-variant projection

* **When to use:** Public product detail or a CRM product page needs sibling products that share a real model identity.
* **How:** Derive identity from exact `brand_id + upper(btrim(model)) + category profile`; never use product names, fuzzy matching, or persistent manual group IDs. Resolve the current CRM page's anchors in one native query, derive category ancestry recursively, choose main-or-first media laterally, localize with requested-language then RU fallback, order every candidate family by product ID ascending independent of the current anchor, expose exact totals, and cap returned siblings at 24. Public mode requires ACTIVE status plus an all-active category path that reaches a root; CRM mode includes every status. Back the candidate lookup with `(brand_id, upper(btrim(model)))` and convert object keys to URLs only after projection.
* **Why:** Query count stays fixed, public records cannot leak, large families remain bounded, and changing a product's model changes membership immediately without invalidating stored group state.

### Collision-safe generated SKUs for legitimate variants

* **When to use:** Two independently valid product records produce the same human-readable generated SKU.
* **How:** Keep the first base SKU unchanged. If that value already exists, append a random eight-hex-character suffix, truncating the base first so the stored value remains within 120 characters; bound retries and keep the database uniqueness constraint authoritative. Do not treat an SKU collision as proof that the product itself is a duplicate.
* **Why:** Color/image variants can share every legacy SKU input while remaining separate inventory records, and suffixing only collisions preserves readable identifiers for ordinary products.

### Bounded cart and favorites refresh

* **When to use:** Refreshing any locally stored public product collection.
* **How:** Send one `POST /api/public/product/batch-summary/{lang}` for a non-empty maximum-60 positive ID list. The backend deduplicates first occurrence and uses one shared summary query. Merge valid summaries without changing quantity/favorite ownership; retain explicit missing snapshots but mark them unavailable. On total failure show the existing retry state and preserve local data. Never issue per-ID fallback requests. Share only simultaneous identical in-flight frontend promises and remove them after settlement so price/stock cannot remain stale.
* **Why:** HTTP and SQL request counts stay constant from 1 through 60 items, while temporary outages do not erase customer state or fabricate a successful refresh.

### Evidence-first performance changes

* **When to use:** Considering a cache, composite index, pagination redesign, or query rewrite.
* **How:** Capture realistic before/after query counts, response bytes, p50/p95/p99, and `EXPLAIN (ANALYZE, BUFFERS)` on a disposable varied dataset. Add indexes only when the plan proves a missing access path. Prefer a small fixed number of fresh queries over high-cardinality caches when invalidation spans status, stock, price, category, brand, details, translations, media, or popularity. Document dataset and SQL-logging limitations and remove all temporary rows/processes/containers.
* **Why:** Tiny databases can make sequential scans correct and can hide cardinality/N+1 failures. Step 6 needed query-shape corrections, but its 600-row plans did not justify a migration or cache.

### Safe API error responses

* **When to use:** For validation, malformed JSON, bad query params, multipart errors, authentication/authorization failure, missing resources, and unexpected exceptions.
* **How:** Route exceptions through `GlobalErrorHandler`, return structured `ApiErrorResponse` with the current `requestId`, and keep 400 malformed/validation, 401 unauthenticated, 403 forbidden, 404 valid lookup absent, and 500 unexpected/persistence failure semantically distinct. Use `ResourceNotFoundException` only for expected absence and log it at INFO without a stack trace; log unexpected failures with full server-side context at ERROR. Never use `printStackTrace()` or expose raw stack traces, SQL, or technical exception messages in API responses.
* **Why:** Clients need stable error shapes and a support correlation key, while stack traces and low-level exception text are noisy and can leak implementation details.

### Rotating server file logs

* **When to use:** For every deployed backend environment and any new backend log category.
* **How:** Keep Logback configuration in `src/main/resources/logback-spring.xml`. Write `application.log`, `error.log`, `security.log`, and `crm-actions.log` under `${APP_LOG_DIR:logs}`; rotate daily and at `${APP_LOG_MAX_FILE_SIZE:50MB}`, retain `${APP_LOG_RETENTION_DAYS:30}` days, and enforce `${APP_LOG_TOTAL_SIZE_CAP:256MB}` per log family. Use `/var/log/vympel` for a managed server or `/app/logs` plus a persistent volume for a backend container.
* **Why:** Runtime logs must survive process restarts, stay bounded, and remain searchable by operational category without becoming Git artifacts.

### Request correlation and safe MDC

* **When to use:** For every backend request, error, storage failure, security event, or CRM/admin action.
* **How:** Let `RequestCorrelationFilter` reuse a bounded safe `X-Request-Id` or generate a UUID, return it in the response, and populate `requestId`, `httpMethod`, and `requestPath` in MDC. `JwtAuthFilter` adds safe `userId` and `roles` context after successful authentication. Do not put tokens, headers, query strings, request bodies, or email addresses in MDC.
* **Why:** One request ID connects the API response with application, error, security, and CRM action logs without leaking payload data.

### Sensitive data masking in logs

* **When to use:** For every new log statement or field that can cross a trust boundary.
* **How:** Log identifiers/counts/statuses instead of bodies. Use `SensitiveDataMasker` for dynamic text/metadata; the `SensitiveDataMaskingLayout` is the final defense for passwords, authorization/Bearer values, JWTs, refresh/access tokens, cookies, database credentials, and MinIO/S3 keys. Never rely on masking as permission to log secrets.
* **Why:** Exception messages and accidental structured values can contain credentials even when normal application code avoids request-body logging.

### CRM product mutations with audit logging

* **When to use:** For any CRM/admin product create, update, archive, quick price, quick stock, status, marketplace link, or image upload mutation.
* **How:** Put validation and persistence in `ProductService`, expose the action through `/api/crm/products/**`, and call `CrmActivityService.log(...)` from the controller with an event type and useful metadata.
* **Why:** Product changes need protected backend validation and a durable audit trail.

### Moderated product reviews

* **When to use:** For public review creation, public review reads, rating summaries, or CRM review actions.
* **How:** Persist reviews in `product_review` as `PENDING` by default. Public review queries and aggregates must always filter `APPROVED`; `REJECTED` and `DELETED` stay hidden. CRM approve/reject/delete actions set `moderatedAt` and `moderatedBy`, use `DELETED` as a soft-delete status, and write CRM activity events.
* **Why:** Moderation, public visibility, rating integrity, and audit history are one lifecycle and must not be implemented as unrelated flags or frontend-only filtering.

### Customer request persistence and processing

* **When to use:** For "Оставить заявку", product question, or other public lead/contact submission flows.
* **How:** Persist requests in `customer_request` with status `NEW`, require at least one contact method in the service and DB check, reject markup characters, cap field lengths in DTOs and columns, keep `source` safe and descriptive, return only `{ id, status }` publicly, and process through protected `/api/crm/requests/**`. `DONE` and `CANCELLED` should set `processedAt`/`processedBy`; `NEW` should clear processing metadata; status/comment/cancel mutations should write CRM activity events.
* **Why:** Public request intake, spam/validation safety, CRM work tracking, and audit history are one contract.

### Batch approved-rating enrichment

* **When to use:** When adding rating summaries to product detail or list DTOs.
* **How:** Query grouped `AVG(rating)`/`COUNT(id)` for the page's product ids with `status=APPROVED`, map projections by product id, and enrich `ProductResponse`/`ProductShortResponse` after normal product mapping. Use `ratingAverage=null` and `ratingCount=0` when no approved row exists.
* **Why:** One grouped query keeps catalog/card responses consistent without creating an N+1 review query per product.

### Product analytics persistence

* **When to use:** When tracking public demand signals such as product views, favorites, or add-to-cart actions.
* **How:** Store behavior events in `product_analytics_event`, not `crm_activity`; validate event type and product id, cap/sanitize metadata, and aggregate through `ProductAnalyticsService` for CRM. Keep public tracking under `/api/public/**` and CRM analytics under protected `/api/crm/**`.
* **Why:** Public popularity signals and CRM staff audit actions have different security, volume, and privacy requirements.

### Promotion recommendations

* **When to use:** When adding product promotion controls or recommendation logic.
* **How:** Use product `promotion_mode`, `promotion_score`, `promoted_until`, and `promotion_updated_at`; recommend only active in-stock products by default; block manual/auto promotion for out-of-stock products unless a future explicit business rule changes that.
* **Why:** Demand support should not surface products customers cannot buy, and promotion must not override public out-of-stock-last ordering.

### CRM multilingual collection persistence

* **When to use:** When creating or reading brand-linked collections for CRM or product DTOs.
* **How:** Store the stable internal code on `collection.code`, keep RU in legacy `collection.name` for compatibility, and store localized name/description in `collection_i18n` with DB language values `ru`, `en`, and `kk`.
* **Why:** Collections are brand-scoped product data but their public/CRM display text needs the same multilingual persistence pattern as other dictionaries.

### CRM user management through protected admin endpoints

* **When to use:** When an admin needs to create users, edit profile fields, change roles, or block/unblock access.
* **How:** Keep endpoints under `/api/crm/users/**`, require `ADMIN` in `SecurityConfig` and `@PreAuthorize`, validate DTOs, hash passwords with `PasswordEncoder`, never return password hashes, use `users.enabled` for blocking, and preserve at least one active admin.
* **Why:** User-management is security-sensitive; frontend route hiding is helpful but backend role enforcement and audit logging are the actual protection.

### Idempotent ADMIN bootstrap

* **When to use:** A fresh environment needs one CRM-capable ADMIN without putting a plaintext or fixed user password in Liquibase.
* **How:** Bind `VYMPEL_BOOTSTRAP_ADMIN_*` through typed `vympel.bootstrap.admin` properties and default disabled in every profile. Validate email/password before repository work; load the active Liquibase-seeded ADMIN role; normalize email; create an enabled user with the existing `PasswordEncoder`; save `user_role` transactionally. Treat an existing ADMIN as a no-write success and an existing non-admin as a hard failure. Force the insert with `saveAndFlush`; catch a case-insensitive unique-email race outside the rolled-back transaction and verify the winner as ADMIN in a fresh read transaction. In staging/production, enable for one controlled deployment only, verify login, disable it, rotate/remove the temporary secret, and redeploy.
* **Why:** Repeated or concurrent starts converge on one admin without password resets, silent privilege escalation, Liquibase credentials, or weakened non-local validation.

### CRM audit service

* **When to use:** When tracking admin/manager actions or future user activity.
* **How:** Use `CrmActivityService` and `crm_activity`; store actor user, role, event type, entity type/id, bounded safe metadata, IP, user-agent, and created time. Keep insert logic centralized in the service. After the audit transaction commits, emit the sanitized actor/action/entity/result line through `CrmActionFileLogger`; failed CRM/admin mutations are recorded by the request filter without logging the body.
* **Why:** The database remains the durable queryable audit trail, while `crm-actions.log` gives operators a rotated server-side stream without falsely reporting rolled-back activity as successful.

### Object storage keys

* **When to use:** When uploading or returning product media.
* **How:** Store S3 object keys in `media.url`; persist stable order in `media.position` and one main image in `media.is_main`; build external links through `ObjectStorageService` using `storage.s3.endpoint` and `storage.s3.bucket`. Validate the full batch before S3 writes. For reorder/main/delete, lock product/images, clear mains and flush, assign distinct temporary positive positions and flush, then assign contiguous `0..n-1` with only index 0 main. ACTIVE cannot lose its final image; DRAFT/ARCHIVED may be image-less. Return safe `ProductImageResponse` fields only.
* **Why:** The database stores storage keys/order/main state, while API responses expose usable links without leaking MinIO credentials or making card selection depend on random row order.

### CMS persistence and media

* **When to use:** When adding editable public content blocks, banner/slider images, or page text managed by CRM.
* **How:** Persist page regions in `cms_page`, `cms_block`, `cms_block_translation`, and `cms_media`; store DB translations as `ru/en/kk`, accepting frontend `kz`. `cms_block.media_id` is default/RU, with optional `media_kz_id`, `media_en_id`, and `mobile_media_id` pointing to the same media table. Use `PUBLIC_PATH` rows for seeded assets and `ObjectStorageService.uploadCmsImage` for every new default/variant upload. Preview blob URLs must be revoked.
* **Why:** CMS content needs durable ordering/status/translation/media metadata while reusing existing storage and keeping the current site populated after migration.

### CMS translation upsert by language

* **When to use:** When creating or updating CMS block translations from CRM.
* **How:** Normalize frontend `kz` to DB `kk`, reject duplicate normalized languages, then merge into the managed `CmsBlock.translations` collection by `(blockId, lang)`. Update existing `CmsBlockTranslation` rows in place, create only missing languages, preserve omitted languages, and clear only fields unsupported by the selected `CmsBlockSchema`.
* **Why:** `cms_block_translation` has unique constraint `uk_cms_block_translation_block_lang`; clearing the collection and adding fresh rows can make Hibernate insert duplicate `(block_id, lang)` rows before deletes flush.

### CMS block-type capabilities

* **When to use:** When adding or changing a CMS block type, editor field, validation rule, or preview.
* **How:** Update CRM `cmsBlockSchemas` and backend `CmsBlockSchema` together. Gate text, image, link, button, alt, JSON, settings, localized-image, and mobile-image fields by capability. CRM must not render or submit unsupported fields; backend must clear unsupported values defensively. Only RU/default text may be required, while optional locales/variants never block saving.
* **Why:** One universal CMS form creates irrelevant inputs, mismatched validation, and stale fields that public components cannot interpret.

### Transactional CMS page ordering

* **When to use:** Creating, editing, deleting, or reordering a CMS block.
* **How:** Lock the owning `cms_page` first, then all page blocks; prohibit implicit cross-page moves. Resolve the requested insertion deterministically, move all rows to unique temporary positive positions, flush, then persist ten-step final positions. Keep `(page_id,sort_order)` unique in PostgreSQL.
* **Why:** Assigning final values directly can collide mid-flush and concurrent editors otherwise create ties or stale overwrites.

### Published-only public CMS reads

* **When to use:** When exposing CMS content to the public storefront.
* **How:** Return only `ACTIVE` pages and `PUBLISHED` blocks from `/api/public/cms/**`; apply fallback per text field rather than treating an empty locale row as complete. Public Next.js callers should use tagged cache entries (`cms`, `cms:{pageKey}`) with a short `revalidate` value, and CRM mutations should refresh those tags through the protected public revalidation route. Resolve image sources by locale and viewport, then fall back to default media/static assets without rendering a broken image.
* **Why:** Draft admin edits should not leak publicly, and incomplete translations should degrade gracefully instead of breaking pages.

### CMS cache refresh and media versioning

* **When to use:** When changing public CMS rendering, cache behavior, image media, or CRM CMS mutation responses.
* **How:** Keep the backend public endpoint short-cacheable, not permanently static. Include page/block `updatedAt` and media `createdAt` in CMS DTOs; append those timestamps as image URL versions in public helpers. Store a page-key-deduplicated `cms_revalidation_job` in the same transaction as every create/update/delete/reorder/publish/unpublish, but deliver it only after commit. Sign `version + timestamp + requestId + pageKey` with HMAC-SHA256, accept only the five known page keys, bound body/time/replay state, and expire only `cms:{pageKey}` plus mapped routes. Return `contentSaved` independently from explicit refresh status so retry-scheduled/not-configured/permanent failure is a warning, never a false content failure.
* **Why:** CMS content needs both speed and freshness. The outbox closes the commit-to-delivery crash window, targeted invalidation prevents arbitrary purge abuse, versioned image URLs prevent stale browser/CDN media, and partial-success feedback keeps admins accurately informed.

### CMS reusable-media reference safety

* **When to use:** Whenever CMS media is attached, replaced, detached, diagnosed, or considered for deletion.
* **How:** Treat `cms_media` as reusable. Count and enumerate all six slots: `media_id`, `media_kz_id`, `media_en_id`, `mobile_media_id`, `mobile_media_kz_id`, and `mobile_media_en_id`. A reference in any draft or published block protects the row. Lock before attach/claim/complete, reject `DELETE_PENDING` attachment, and let attaching a failed/candidate row restore it to `ACTIVE`. Never expose internal object keys in media/reference DTOs.
* **Why:** Missing one locale/device slot or checking only public blocks can delete an asset that an editor still owns.

### CMS orphan cleanup state machine

* **When to use:** For upload-without-save leaks, media replacement, block deletion, storage reconciliation, or scheduled garbage collection.
* **How:** Uploads start `ACTIVE`; after a block transaction commits, mark newly zero-reference rows with `orphanedAt`. Dry-run and cleanup consider only unprotected `OBJECT_STORAGE` rows past the configured grace period. Each bounded worker claim uses a row lock and rechecks references/grace/retry/stale-claim state before `DELETE_PENDING`. Delete the storage object first; only then delete the DB row. On storage failure keep `DELETE_FAILED`, error code, attempt timestamps/count, and exponential backoff. Recover stale pending claims after a crash. `PUBLIC_PATH` and `cleanupProtected` rows are never candidates.
* **Why:** Database and object storage cannot commit atomically. The explicit lifecycle makes failures observable/retryable and avoids both live-asset deletion and a DB row that falsely points to an already-retired object.

### CMS cleanup and revalidation multi-instance workers

* **When to use:** When deploying more than one backend instance or changing either scheduled worker.
* **How:** Keep schedule-local overlap guards as an optimization, but rely on database row locks, lifecycle/job statuses, unique page keys, claim timestamps, and stale-claim recovery for correctness. Bound polling, batch sizes, HTTP/S3 timeouts, attempts, and backoff. Log request/page/media identifiers, attempts, outcome, and latency without secrets or object keys.
* **Why:** In-memory locks do not coordinate replicas and disappear on process failure; durable claims provide deterministic recovery.

### Catalog category profiles

* **When to use:** When adding catalog filters, search behavior, product detail blocks, or CRM product forms for category-dependent products.
* **How:** Use `CatalogCategoryProfileService` as the backend source of category behavior. `WATCH_CLASSIC`, `WATCH_SPORT`, `WATCH_DIVER`, `WATCH_CHRONOGRAPH`, and `WATCH_KIDS` inherit wristwatch filters/details from `WATCH_WRIST`; interior clocks use `interior_clock_details`; accessories must not expose wristwatch-only filters or require `watchDetails`.
* **Why:** Product categories share UI and data rules through inheritance, but accessories and interior clocks have different characteristic sets.

### Catalog filter source mapping

* **When to use:** When adding, fixing, or debugging public catalog filter metadata or filtered product results.
* **How:** Map each filter key to the table that owns it before writing a `Specification`: base product fields such as price/brand come from `Product` with source `product`, wristwatch characteristic filter options must be generated from distinct values actually present in `watch_details` with source `watch_details`, wristwatch filtering/counts must join through `watch_details.product_id`, interior-clock characteristic options/counts must come from actual `interior_clock_details` rows with source `interior_clock_details`, and the single public `country` filter joins through `Product -> Brand -> brand_country -> Country` with source `brand_country`. Counts must use the same source mapping as product filtering.
* **Why:** Related characteristics are not columns on `Product`; counting or filtering them as direct product fields returns zero counts or incorrect results.

### Catalog selected filter normalization

* **When to use:** When changing public catalog product listing, filter URL parsing, or backend catalog specifications.
* **How:** Product filtering must apply only explicitly selected filters. Empty arrays, missing keys, `null`, `undefined`, `[]`, blank strings, filter metadata, and removed country aliases (`brandCountry`, `manufacturerCountry`, `countryOfBrand`) must be ignored. `priceMin`/`priceMax` are canonical, while `minPrice`/`maxPrice` may be normalized as aliases. Build related-table specifications only after values parse successfully; `watch_details` and `interior_clock_details` subqueries must be added only for selected detail filter keys.
* **Why:** Metadata describes available filters, not active filters. Treating every possible key as selected removes products that do not have every detail row/characteristic and can make the catalog look empty.

### Public product availability ordering

* **When to use:** When changing any public product list endpoint, selected sort mapping, catalog/category/brand/search listing, or pagination behavior.
* **How:** For explicit sorting, ordinary browsing, brand pages and quick search, keep in-stock-first ordering in the backend through `PublicProductQueryService`: order by a computed availability bucket first (`status == ACTIVE` and `stockQuantity > 0`), then by the selected sort field/direction, then by a stable id fallback. Apply this before pagination. Do not sort by raw `stockQuantity` and do not patch this as frontend-only sorting.
* **Why:** Preserve the established browsing policy. Exception: default full-catalog search ranks relevance before availability so an exact match cannot be displaced by less relevant in-stock products; availability breaks ties within each relevance rank.

### Public quick product search

* **When to use:** When the public header needs quick product rows while the user types.
* **How:** Keep the endpoint under `/api/public/product/search/quick/{lang}`. Normalize `q` with the same selected-value rules as catalog filtering, return `[]` for blank/placeholders/one-character queries, cap `limit` to 8, reuse the catalog search specification and public active-product query service, then map only compact display fields into `ProductQuickSearchResponse`.
* **Why:** Quick search should stay consistent with full catalog search, avoid full-catalog payloads on short input, and remain product-only.

## Fullstack Integration Patterns

### Preserve the canonical manifest and audit deployed state separately

* **When to use:** Completing an immutable release after canonical GHCR publication and a successful staging rollout.
* **How:** Keep the downloaded manifest byte-identical, including its publication-time `deployment_performed: false`. Record actual checkout, selectors, container IDs, accepted media/history fingerprints, health and deployment result in a separate terminal audit. Capture a fresh recovery environment from the currently accepted media state; an older deployment backup may contain the wrong application selectors and pre-backfill references. Never use a terminal acceptance controller as an implicit future rollback authorization.
* **Why:** Publication provenance and current operational state are different facts. The 55576ffc rollout preserved all ten responsive references while replacing only three applications; the correct fallback is 292d086 with those references. [Evidence](tasks/carousel-apt-release-2026-11-05/REPORT.md)

### Synchronize visual state without changing the frozen measurement

* **When to use:** Before/after screenshots differ because consent, hydration, search visibility or hover state is not yet synchronized.
* **How:** Preserve the original frames and unchanged timed matrix. Add a separately labeled read-only capture that explicitly waits for the relevant visible/interactive state, dismisses consent and checks decoded images. Review both sets; do not silently replace a failed measurement. In the 55576ffc audit, four raw page pairs matched and two state-synchronized follow-ups made all six pairs byte-identical; two carousel pairs also matched. LCP worsened in aggregate despite lower image wire bytes, and six pre-existing slow navigation cutoffs remained incomplete.
* **Why:** A screenshot delay is not a readiness contract, and a good visual result does not prove better LCP, cache reuse or slow-link readiness. [Visual receipt](tasks/carousel-apt-release-2026-11-05/visual-review.json) · [Live timing limits](tasks/carousel-apt-release-2026-11-05/measurement-summary.json)

### Validate every workflow caller before adding cross-platform execution (2026-11-04)

* **When to use:** A shared publication verifier starts an executable from another architecture.
* **How:** Initialize the pinned QEMU action in every amd64 calling job before runtime checks; compare the complete parsed workflow with its parent after removing only the intended setup step. Preserve all other jobs/inputs, publication dependencies and manifest requirements. Run the existing manifest/security URL contracts and both exact published codec binaries locally.
* **Why:** Docker Desktop emulation masked the missing setup in bccea7a's common runtime job; setup in the separate successful ARM job did not transfer between runners. Local execution supports the repair but cannot replace the new SHA's canonical GitHub-hosted release gates. Existing immutable tags must never be reused. See the [bounded CI repair](tasks/image-ci-arm64-fix-2026-11-04/README.md).

### Cross-architecture runtime checks require setup in every calling job (2026-11-04)

* **When to use:** A shared release verifier starts a foreign-architecture executable, including `cwebp -version`.
* **How:** Inventory every workflow job that calls the verifier. Initialize the already pinned QEMU action before ARM64 execution on amd64 runners, or use a matching native runner. QEMU in a separate job does not affect this job. Local Docker Desktop emulation is not proof that a fresh GitHub runner is configured. Keep the runtime check; do not skip ARM to obtain a green release.
* **Why:** [bccea7a publication](tasks/image-publication-2026-11-04/REPORT.md) built/signed all six native images but failed its common runtime job with `exec /usr/bin/cwebp: exec format error`. The dedicated QEMU-enabled ARM job and local published-image codec checks establish a different execution environment. Once immutable tags exist, preserve them and repair under a new reviewed SHA; a failed canonical gate prevents deployment even if independent artifact diagnostics pass.

### Bind a backfill manifest to the actual release codec (2026-11-03)

* **When to use:** Applying a reviewed responsive-image backfill after publishing the backend.
* **How:** Prepare offline from the exact approved backend platform digest; record cwebp binary and linked-library hashes as well as its version. Regenerate twice and pin the manifest SHA. Compare against the running deployed image before asking for separate backfill approval. The ten-image Windows 1.6.0 sample and candidate Linux 1.2.2 sample differed for all 55 derivatives while preserving all ten originals. The new review-only manifest is in `docs/tasks/image-release-readiness-2026-11-03/`.
* **Why:** Source-hashed responsive-v1 paths do not encode codec build identity. Same source/version string is insufficient to authorize overwriting a different existing encoded object. A published rebuild can receive updated distro libraries; require exact bytes or a fresh review, never silent overwrite.

### Apply cache-only gateway changes using the installed Compose pair

* **When to use:** Deploying the image candidate to existing GCP staging.
* **How:** Use project `vympel-gcp-staging`, `/etc/vympel/staging.env`, the installed single-VM Compose file and `/etc/vympel/compose.host-ports.yml` together. Capture gateway image ID and prove the cached tag resolves to it, validate config, then explicitly recreate only that gateway with `--no-deps --no-build --pull never`. Keep ports, mounts, limits and host ingress unchanged. Rollback restores d8 config and the same gateway image along with three d8 apps.
* **Why:** Nginx keeps parsed config and a file bind mount can retain an old inode across checkout; an app-only rollout can leave old cache policy active. Gateway identity changes are intentional here; PostgreSQL/Redis/MinIO identities must remain stable. The earlier 83af recovery config is historical, not a current d8 rollback env snapshot.

### Preserve real baseline timing and honest release admission

* **When to use:** Comparing the image candidate with deployed d8 or closing release readiness.
* **How:** Historical remote normal browser observation is 6.5 seconds, versus the replay runner's 3 seconds. Use the staging-only wrapper/protocol in the readiness package, identical 18 normal / 6 slow combinations, unchanged cold/warm caching, 30-second 1.6Mbps slow window and explicit deployed identity. Collect a real slow d8 baseline: the old slow-before file is local replay. Plain conditional HTTP avoids Node fetch's automatic `Cache-Control: no-cache` when testing ETag 304. Require fresh installed-state/backup evidence through already-authorized access; a GCP RUNNING state or public HTTP 200 does not prove seven-container health.
* **Why:** Time-window, codec and environment mismatches can manufacture apparent gains or false failures. Existing SSH keys were rejected after the earlier two-hour OS Login window; do not refresh credentials or claim live backup admission implicitly. Source-only product URLs legitimately remain original until separately approved backfill.

### PR component checks do not prove the full main release gate

* **When to use:** Checking main after merging a PR that changed only part of this repository.
* **How:** Inspect all workflows for the exact merge SHA, including Full Release Gate and the build-only Release Images matrix. PR path filters can omit CRM, while main gates run all apps. Resolve component-specific audit/image findings without weakening severity thresholds or enabling publication. For the CRM lint graph, update transitive Zod in the lockfile rather than adding an unused application dependency.
* **Why:** PR #20's storefront/backend checks passed, but main additionally exposed CRM's old Next and transitive Zod versions. Re-running unchanged code cannot fix those findings.

### Keep base and customer prices separate

* **When to use:** Discount display, pricing APIs, saved cart/favorite snapshots, or checkout.
* **How:** Keep `price` unchanged; validate nullable integer discounts 1..99 at JSON, service and database boundaries. Derive whole-KZT `finalPrice` with HALF_UP in `ProductPricing`. Include discount in compact SQL projections as well as entity-mapped DTOs. Render through `ProductPrice`; refresh batch summaries immediately before WhatsApp checkout and use the refreshed items without changing quantities. Preserve base-price sort/filter semantics.
* **Why:** Prevents inconsistent prices between detail, search, recommendations and saved browser data, and avoids silently clearing discounts when old edit/import payloads omit the field.

### Delete only owned, unused data under locks

* **When to use:** CRM cleanup of archived products, collections or custom reference values.
* **How:** Keep archive and permanent delete separate. Lock the product/collection/reference first. Refuse non-ARCHIVED products, every collection link, and every allow-listed detail/join-table reference. Protect non-CRM canonical codes; the existing `CRM_[0-9A-F]{16}` generator is the deletability contract, not a name heuristic. Audit in the same transaction. Check shared media references and queue all owned media kinds through the object-storage outbox.
* **Why:** Collection SET NULL and feature join CASCADE constraints alone do not enforce the requested business safety. Checking only image rows would strand other legacy media objects.

### Resolve category banners at read time

* **When to use:** Category-specific catalog hero banners.
* **How:** Use `CatalogBannerService` and the real parent tree; selected category, nearest published ancestor, generic published CMS banner, then frontend static category/generic assets. Draft explicit metadata is CRM-only; effective source always describes the public published banner. Use existing CMS editing/media/publication/revalidation flows and delete only the selected override to restore inheritance.
* **Why:** Parent changes immediately affect inheriting descendants without copies or modifications to child overrides. Backend metadata avoids divergent hard-coded frontend ancestry.

### Keep loaded CMS aggregates consistent when removing a block

* **When to use:** Deleting blocks after a page's `blocks` collection has been initialized (including banner resolution).
* **How:** Remove the block from `CmsPage.blocks` before repository deletion, flush the delete, and preserve the existing two-phase temporary/canonical ordering procedure.
* **Why:** Cascade persistence can otherwise retain/reintroduce the removed block and trigger `uk_cms_block_page_sort_order` during normalization. The database integration test reads the public page, edits a parent, and removes a child override in one managed transaction to cover this case.

### Describe browser storage accurately and gate optional measurement

* **When to use:** Public privacy notice or analytics integration.
* **How:** Distinguish next-intl's functional `NEXT_LOCALE` cookie from localStorage cart/favorites/preferences and sessionStorage product analytics. `privacyPreferences` defaults to essential only, subscribes across tabs, permits withdrawal, and denies analytics on missing/removed preference values. If browser storage throws, honor a choice only in the current tab. Keep product event IDs/dedup and optional web vitals behind permission; operational error reporting remains independent.
* **Why:** The storefront has no advertising cookies. A small truthful storage notice is sufficient; no third-party consent framework was added. Do not mistake CRM HttpOnly refresh cookies for storefront tracking.
* **User-facing copy:** Keep RU/KZ/EN notice details short and purpose-based: remembering preferences, convenient shopping and analytics only with consent. Do not list cookie identifiers, localStorage/sessionStorage or implementation mechanics in the notice. Preserve the actual choices and permission checks when editing copy.


### Optional category-detail groups

* **When to use:** When product technical characteristics can be wholly absent, partially populated, added to a legacy product later, or completely cleared.
* **How:** Keep database detail columns nullable; accept nullable DTO members; validate only submitted reference ids; upsert a submitted one-to-one detail group on update; preserve boolean `false`; and send explicit null members from individual edit forms so clears differ from an omitted group. Public spec builders must filter null, undefined, and blank strings without filtering meaningful `false` or numeric zero.
* **Why:** This supports empty and partial products without invented defaults while keeping save/reload/clear semantics deterministic across CRM, backend, and storefront.

### Preview-then-apply into the existing product form

* **When to use:** A remote importer should help fill a new CRM product without becoming a second save workflow.
* **How:** Require category selection before offering import; send the category with the URL; render mapped, unmapped, unresolved, and warning groups in an accessible dialog; and on Apply merge only non-null preview values into the current RHF state. Make the dialog a viewport-bounded flex column with `min-height: 0` on its named/focusable scroll body, fixed header/footer/close controls, safe-area-aware mobile limits, long-text wrapping, background scroll lock, focus trap, Escape/X/cancel, and trigger-focus restoration. Focus the preview body after a result arrives so keyboard scrolling works. Preserve category/profile, keep current values where import data is absent or unresolved, preserve meaningful `false` and `0`, clear stale brand-scoped collection drafts when brand changes, prevent duplicate import submissions, and let later manual edits win. A failed later import must not mutate the prior form state. The regular product-create request remains the sole persistence path.
* **Why:** Operators can inspect uncertain marketplace data and correct it before save, while existing validation, translations, detail-profile rules, and audit behavior stay authoritative.

### API contract first

* **When to use:** When frontend depends on backend DTOs, routes, schemas, or response shapes.
* **How:** Update the backend contract first, then update frontend API client/types/hooks/components.
* **Why:** Prevents mismatch between request/response shapes.

### Independent products with derived variant navigation

* **When to use:** Adding model-family representation to public detail or CRM list/edit flows.
* **How:** Embed the same lightweight `modelVariantGroup` contract in backend DTOs and both TypeScript mirrors, but keep every sibling as an ordinary product route and mutation target. The CRM list still pages and filters products; it enriches only returned anchors while each strip may reference siblings outside that page. Both UIs consume the projection order directly so switching the current route moves only `aria-current` and selected styling, never the sibling positions. Storefront switching is a normal link, so gallery, price, stock, characteristics, marketplace URLs, SKU, cart, favorites, and analytics load from the destination product. Product-detail fetches remain fresh (`cache: "no-cache"`), so create/model/status/archive/delete/main-image changes need no second cache system.
* **Why:** Group presentation becomes consistent without merging business identity or corrupting list counts, search semantics, customer state, or view analytics.

### Markdown string contract across CRM, backend, and storefront

* **When to use:** Adding product-description formatting or editor capabilities.
* **How:** Preserve `description.desc_ru/desc_en/desc_kz` as strings through CRM payloads, backend mapping, `product_description_i18n.content_md`, public DTOs, and storefront rendering. Add formatting at the CRM authoring and storefront rendering edges; do not add a migration or change DTO shapes unless the stored representation genuinely changes.
* **Why:** Existing plain text/Markdown data benefits immediately and save/reopen/render behavior stays compatible across all locales.

### Fail-closed storefront indexing gate

* **When to use:** Every storefront build, staging rehearsal, or public-domain promotion.
* **How:** Keep `SITE_INDEXING_ENABLED` server-only and require the exact value `true` plus an origin-only HTTPS `NEXT_PUBLIC_SITE_URL`. When either input is missing/invalid, emit `X-Robots-Tag: noindex, nofollow`, page noindex metadata without canonical/alternates/social cards, an empty sitemap, and non-advertising robots. Enable indexing only after domain/ingress/product-owner approval.
* **Why:** A syntactically valid temporary host is not approval to publish it to search engines, and build-time `NEXT_PUBLIC_*` values cannot be corrected later by runtime configuration.

### Catalog URL classification before rendering

* **When to use:** Adding or changing catalog path/query state, pagination, metadata, or links.
* **How:** Classify/normalize with `catalogUrl.ts` before fetching or rendering. Clean category identity is `/catalog/{categoryCode}`; clean `page=n` self-canonicalizes; search/facets/non-default sort are `noindex, follow` with a clean canonical; legacy `categoryCode` query URLs permanently redirect. Seed the client catalog from the server result and expose real anchor pagination.
* **Why:** One URL policy prevents duplicate category identities, client-only empty HTML, contradictory canonicals, and inaccessible script-only pagination.

### Distinguish absence from dependency failure in SSR

* **When to use:** Product/category/catalog server loaders and their metadata generators.
* **How:** Share cached loaders between metadata and page rendering. Call `notFound()` only for confirmed 404/empty out-of-range identity; return an honest retryable, non-indexable state for transient failures. Never invent a generic product/category, substitute a fake successful response, or collapse an upstream failure into 404.
* **Why:** HTTP status, metadata, structured data, and visible UI must describe the same resource state.

### Localized route metadata from real content

* **When to use:** Adding or refining title/description for public Home, Catalog/Category, Product, Brands/Brand, About, Delivery, Payment, or Guarantee routes.
* **How:** Keep route owners on `publicSeoMetadata` and put locale-specific copy/composition in `seoContent.ts`. Static routes use explicit RU/KZ/EN content; category metadata uses the localized API category name; brand metadata uses the configured localized visible description; product metadata reuses `loadProductPageData` through `React.cache`, composes missing brand/model tokens without duplication, and runs real localized description text through `plainSeoText` plus word-boundary shortening. Preserve fail-closed indexing, 404/transient separation, canonical/hreflang, and matching OG/Twitter fields.
* **Why:** Search metadata must describe the current route and real resource in initial HTML without introducing duplicate API requests, fake characteristics, cross-locale leakage, or a parallel SEO framework.

### Truthful structured data and social metadata

* **When to use:** Adding Product/Breadcrumb JSON-LD or Open Graph/Twitter fields.
* **How:** Emit only on approved indexable public states and derive every field from current API/config facts. Validate absolute image/profile URLs, use an existing neutral fallback share image where needed, omit invalid rating/review/social/organization claims, and escape serialized `<` characters. Optional Instagram remains non-interactive until a validated profile URL is configured.
* **Why:** Search/social markup is a public factual claim; fabricated ratings, profiles, availability, or images are worse than omitted fields.

### Accessible disclosure, dialog, and carousel state

* **When to use:** Header/menu disclosures, mobile navigation, lightboxes, carousels, and autoplaying rails.
* **How:** Conditionally mount disclosure content, close on Escape, and restore trigger focus. Use Radix Dialog for modal surfaces so focus trap, scroll lock, outside content suppression, and close focus are owned centrally. Mark only offscreen Embla slides `aria-hidden`/`inert`, subscribe to `slidesInView`, and fall back to `selectedScrollSnap()` when the observer is temporarily empty. The Home hero is the only autoplay exception: it has no visual Play/Pause control, starts automatically only without reduced motion, pauses on whole-carousel mouse hover and keyboard-origin focus, then resumes on leave/blur and drag completion. Keep every other carousel manual.
* **Why:** Hidden controls must not remain tabbable, modal focus must not escape, and a timing gap in Embla visibility must never make the visible product image inaccessible.

### Error semantics and post-mutation focus

* **When to use:** RHF forms, async search/catalog state, or removing an item from cart/favorites.
* **How:** Pair invalid fields with stable error IDs through `aria-invalid`/`aria-describedby`, expose validation errors as alerts, focus the first invalid field, clear cross-field contact errors together, and render loading/error/empty updates through appropriate busy/status/live regions. After removal, focus the next stable item/action or the collection heading/empty-state target.
* **Why:** Visible feedback alone is not announced reliably, and removing the focused element otherwise drops keyboard users at the document root.

### Brand-country contract first

* **When to use:** Any change to supported brands, countries, localized labels, product validation, public filter options, or CRM product fields.
* **How:** Update the forward Liquibase migration and backend `SupportedBrandCountry` contract first; then update CRM reference DTO/types/helpers/forms, storefront canonical route config, filter sanitization, and backend/frontend/migration tests. Verify individual and bulk writes, direct DB rejection, exact RU/KK/EN filters, and safe unsupported query IDs.
* **Why:** The invariant spans persistent identity, request validation, reference options, URL behavior, localization, and UI state; changing one surface creates silent catalog drift.

### Safe 429 cooldown contract

* **When to use:** A public or CRM interaction can be rejected by an abuse policy.
* **How:** Backend returns a correlated safe 429 with both `Retry-After` and `retryAfterSeconds`. Clients prefer the bounded body value, fall back to header seconds/HTTP-date, preserve user input, disable the relevant action for the countdown, localize the state, and never retry writes or credentials automatically.
* **Why:** Makes throttling understandable without amplifying traffic, losing form work, or exposing internal bucket details.

### Product recommendation contract

* **When to use:** Whenever product-detail alternatives, ranking inputs, candidate accessibility, or recommendation card fields change.
* **How:** Update `ProductRecommendationResponse`, `ProductRecommendationRepository`, `ProductRecommendationService`, the public controller route, frontend endpoint/controller/type, `ProductRecommendations`, backend/frontend regression tests, and REC-001 audit docs together. Preserve stages 1-7, active-category plus localized/RU-name accessibility, current/duplicate exclusion, global in-stock fallback before stage-7 out-of-stock, limit 12, server-side logging, and complete-section omission on empty/failure.
* **Why:** Recommendation behavior spans SQL ranking, public access rules, localization/media/rating hydration, API typing, server rendering, and an absolute customer-visible silence rule.

### CMS contract first

* **When to use:** When making a public page region editable from CRM.
* **How:** Update Liquibase, Java entity/service/schema/DTO/controller, CRM types/editor schema/preview, public TypeScript types/source selection, cache tags/revalidation, image versioning, and page rendering together. Protect `/api/crm/cms/**` as ADMIN-only and keep `/api/public/cms/**` read-only.
* **Why:** CMS spans persistence, storage, security, public rendering, CRM editing, localization, and seeded defaults; changing only one side creates blank pages or uneditable content.

### Public review and CRM moderation contract

* **When to use:** Whenever review fields, statuses, rating summaries, or moderation actions change.
* **How:** Update the Liquibase table/constraints, JPA entity/repository/service, public create/approved-list DTOs, product detail/card DTO aggregates, protected CRM DTO/controller routes, public TypeScript API/types/components, CRM client/types/page, all three locale sets, tests, and project docs together. Guest POST remains public; every `/api/crm/reviews/**` route remains ADMIN/MANAGER protected.
* **Why:** A review crosses persistence, public visibility, product-card aggregates, security, moderation UI, and localization; changing only one surface silently corrupts the lifecycle.

### Public request and CRM processing contract

* **When to use:** Whenever request fields, statuses, submission triggers, or CRM processing actions change.
* **How:** Update the Liquibase table/constraints, `CustomerRequest` entity/repository/service, public create DTO/controller, CRM DTO/controller routes, public endpoint builders/API types/dialog UI, CRM client/types/page, RU/KZ/EN public and CRM locale sets, validation/security rules, tests, and docs together. Public POST remains unauthenticated and minimal; every `/api/crm/requests/**` route remains ADMIN/MANAGER protected.
* **Why:** A request crosses public UX, persistence, validation, source attribution, security, CRM operations, audit logging, and localization.

### Product-only quick search contract

* **When to use:** When implementing or changing the shared smart search overlay.
* **How:** Backend returns `ProductQuickSearchResponse` from `/api/public/product/search/quick/{lang}`; frontend mirrors it as `IQuickSearchProduct`, fetches through `PublicApiController.getQuickSearchProducts`, renders only compact product rows/states in `SmartSearch`, and submits full searches through `routes.searchCatalog(query)`.
* **Why:** The approved VYMPEL quick search is a product lookup surface. Query suggestions, category recommendations, and filter carry-over belong outside this overlay.

### Manual DTO mirror

* **When to use:** Whenever changing Java DTOs returned by public endpoints.
* **How:** Update Java DTO classes under `vympel_back/src/main/java/com/shop/vympel/dtos`, then update TypeScript interfaces under `vympel_front/src/api/types`.
* **Why:** There is no generated shared API client, so mismatches are easy to introduce silently.

### Product marketplace links contract

* **When to use:** Whenever product DTOs, forms, or product data displays change.
* **How:** Treat `kaspiUrl` and `wildberriesUrl` as first-class optional product fields, but canonicalize every nonblank write through backend `services/marketplace/MarketplaceUrlPolicy` and enforce nullable canonical values in the database. Kaspi and Wildberries product imports retain their canonical product-specific URLs; keep the exact historical Wildberries seller root accepted only for legacy/catalog-link records. Return links in public and CRM product DTOs and mirror them in frontend TypeScript types. Public product CTA rendering must use frontend `MARKETPLACE_LINKS` directly and send the existing `MARKETPLACE_CLICK` analytics event, so stale payload values can never become customer navigation.
* **Why:** Marketplace links remain part of the product contract, while customer transitions must always use the two approved store destinations across backend data, CMS, CRM, and storefront rendering. Whenever product-specific link policy expands, the matching database check constraint must change in a new forward migration or Apply will appear correct but normal Save will fail.

### CRM bulk creation contract

* **When to use:** When adding or changing marketplace-style product batch creation.
* **How:** Keep the backend endpoint as `POST /api/crm/products/bulk`, with `categoryId`, shared `common` fields, and `rows`. Compose each row into `ProductCreateRequest` and delegate to the existing product creation service so SKU generation, names/descriptions, category links, and detail validation stay centralized. Return `createdCount`, `failedCount`, created ids/SKUs, and row-level errors.
* **Why:** Batch creation must not fork product persistence rules or silently fail an entire batch for one bad row.

### Product popularity analytics contract

* **When to use:** When CRM needs demand analytics or promotion recommendations.
* **How:** Public frontend sends `VIEW`, `FAVORITE`/`UNFAVORITE`, `ADD_TO_CART`, and `REMOVE_FROM_CART` events to `POST /api/public/analytics/products/events`; CRM reads `GET /api/crm/analytics/products/popularity?period=&lang=` and toggles promotion through `PATCH /api/crm/analytics/products/{id}/promotion`.
* **Why:** Public interaction events, protected aggregation, and promotion controls cross backend, public frontend, CRM types, CRM routes, and docs.

### CRM auth contract

* **When to use:** When adding CRM routes or backend endpoints.
* **How:** Keep `/api/crm/auth/login`, `/refresh`, and `/logout` public at the security-filter level, but require trusted Origin/Referer for cookie-authenticated refresh/logout. Login requires an enabled `ADMIN` or `MANAGER`; access JWT parsing requires issuer/audience/type/jti/iat/exp; `JwtAuthFilter` reloads current database roles. Protect other `/api/crm/**` endpoints with backend roles and render CRM pages through `ProtectedShell`.
* **Why:** CRM security must exist on both frontend routes and backend endpoints; frontend redirects alone are not protection.

### CRM optional text search branching

* **When to use:** When adding optional CRM text search over products, users, or other tables.
* **How:** Trim search in the service layer, route null/blank search to a non-search repository method, and call a separate type-safe search query only for nonblank text. Avoid `:search is null or lower(...) like ...` for PostgreSQL text search.
* **Why:** Nullable parameters inside JPQL text expressions can be bound ambiguously and PostgreSQL may infer `bytea`, causing errors like `function lower(bytea) does not exist`.

### CRM optional date filter branching

* **When to use:** When adding optional date filters to PostgreSQL-backed JPQL/native queries, especially analytics aggregates.
* **How:** Branch before the query: call a no-date repository method when the filter is absent, and call a separate `createdAt >= :since` method when the filter is present. Do not leave `:since is null or field >= :since` in SQL/JPQL joins.
* **Why:** PostgreSQL can fail with `could not determine data type of parameter $N` for nullable untyped timestamp parameters.

### CRM user-management contract

* **When to use:** Whenever CRM user-management backend fields or UI changes.
* **How:** Mirror Java DTOs in `vympel_crm/src/shared/api/types.ts`, update `crmApi` methods, keep UI strings in `messages.ts`, expose users pages only through `ProtectedShell adminOnly`, and keep backend `/api/crm/users/**` ADMIN-only.
* **Why:** User-management changes span DTOs, security, audit events, and frontend route visibility.

### CRM product photo upload contract

* **When to use:** Whenever product photo upload, previews, or media response handling changes in the CRM.
* **How:** Upload files with multipart `files` to `POST /api/crm/products/{id}/images?lang=`, return `ProductResponse` with refreshed `images`, validate the same decoder-proven JPEG/PNG/GIF MIME+extension set and 10 MB limit on both sides, and keep the frontend API client using `FormData` without setting a JSON `Content-Type`. Do not advertise WebP until the backend decoder validates it.
* **Why:** Product media already lives in MinIO/S3 through `ObjectStorageService`; duplicating upload/storage logic or inventing a second media DTO would create contract drift.

### CRM reference option labels

* **When to use:** When rendering CRM product selects for backend dictionaries such as mechanism, gender, material, glass type, stone inlay, brand, or collection.
* **How:** Treat `id` as the submitted value, keep `code` as a stable internal identifier, and render a localized/readable `name`. For product characteristics, CRM currently displays Russian names even when the UI locale differs; backend references and frontend `messages.ru.products.characteristicLabels` both protect against raw enum display.
* **Why:** Admins should see readable labels like `Механический` or `Минеральное`, while backend IDs/codes remain stable for persistence and SKU generation.

### Public API base URL includes prefix

* **When to use:** When adding frontend public API endpoints.
* **How:** Keep `BASE_API_PUBLIC` and `NEXT_PUBLIC_BASE_API_PUBLIC` pointed at the backend `/api/public` base, then endpoint builders should append only the rest of the public path.
* **Why:** Existing frontend methods construct URLs as `base + endpointPath`.

### Category-specific product details

* **When to use:** When changing product create/edit/read flows across backend, CRM, and public product pages.
* **How:** Backend `ProductServiceImpl` validates and persists only the detail block allowed by the category profile, rejects mismatched detail payloads, and blocks cross-profile category edits unless a migration path is implemented. CRM `ProductForm` should start creation with category selection, show and submit `watchDetails` only for wristwatch profiles, `interiorClockDetails` only for interior clocks, and no wristwatch-only fields for accessories. Public product DTO/type mirrors must include nullable detail blocks.
* **Why:** A single generic product form can serve multiple product families only if category-specific detail contracts stay aligned on both sides.

### Public catalog filter/search contract

* **When to use:** When changing public catalog listing, search, sort, or filters.
* **How:** Keep `/api/public/product/catalog/{lang}`, `/api/public/product/filters/{lang}`, and `/api/public/category/all/{lang}` in sync with `IProductListParams`, `ICatalogFiltersResponse`, and `ICategory`. Metadata includes backend-owned `source` values and counts; frontend must not fake counts. Search is global when no category is supplied, resets filters on submit, and can use backend fuzzy matching through `pg_trgm`. Category selector state should use `categoryCode` in the catalog URL and clear stale filter params. Frontend catalog requests should pass query params through `catalogFilterParams.ts` so blank/null/undefined values and removed aliases are not sent as active filters.
* **Why:** The public UI must preserve reloadable filter state while backend remains responsible for product matching, counts, and category-specific options.

### Brand page catalog/search behavior

* **When to use:** When changing brand pages, brand dropdown links, catalog links from brand pages, or header search.
* **How:** Brand page catalog links should use `/catalog?brand={backendBrandId}&page=1` when the id can be resolved from catalog filter metadata. Header search from a brand page must keep using the global catalog search route with only `search` and `page=1`, clearing brand state unless a future scoped-search feature is explicitly designed.
* **Why:** Brand navigation is a route/copy concern, while product filtering belongs to the existing catalog query contract.

### Canonical public brand inventory and locale copy

* **When to use:** When changing `/brands`, brand filter counts, or static brand description/history copy.
* **How:** Build the all-brands route from `PUBLIC_BRANDS` in registry order and join matching backend filter metadata only for counts. A disabled option means zero matching catalog products, not a disabled public brand route. When metadata is unavailable, keep every brand and omit counts. Keep brand description/history as explicit RU/KZ/EN translations of the approved source copy, select current locale first, then deliberately fall back to RU; never copy the RU value into every locale field.
* **Why:** Catalog filter availability and public brand discoverability are different contracts, and fake locale entries make navigation appear translated while leaving stale Russian content.

### Locale contract verification

* **When to use:** Before changing locale-sensitive API calls, backend language enum values, or frontend locale values.
* **How:** Verify `vympel_back` `Language` enum, Liquibase language checks, and `vympel_front/src/i18n/routing.ts` together.
* **Why:** Frontend uses `kz`; backend `Language.KZ` stores `kk` and accepts both `kk` and `kz`, while database checks use `kk`.

### Repeatable CMS collection with an exact fallback boundary

* **When to use:** When a public section should be editor-managed as an ordered list but must remain populated before CMS content exists.
* **How:** Model each item as an ordinary typed `cms_block`, reuse the page-owned sort/status/media/audit/revalidation lifecycle, and resolve published usable items first. If the resolved CMS list is non-empty, render only that list; if it is empty, render the complete static fallback set. Never append fallbacks to a partial CMS list.
* **Why:** Editors get normal CRUD/order/publish behavior without a parallel persistence system, and the public page cannot show duplicates or a hybrid list whose source of truth is unclear.

### Backend-authoritative social URL policy

* **When to use:** When CMS stores a third-party post/reel link that becomes a public external anchor.
* **How:** Parse and canonicalize at the backend trust boundary using an exact HTTPS host/path/id allow-list; force the required link type/open behavior. Mirror the parser in CRM for immediate feedback and storefront for defense in depth, but never rely on either client as authorization.
* **Why:** String-prefix checks accept fake hosts and encoded-path tricks, while one canonical stored form makes output, testing, and auditing predictable.

### Transactional creatable reference values

* **When to use:** A CRM product select needs an inline “+ Добавить” path for an allow-listed dictionary.
* **How:** Keep IDs as form values, POST localized `{ ru, kz?, en? }` to `/api/crm/references/{type}`, normalize duplicates across every locale, serialize equivalent concurrent names with transaction-scoped PostgreSQL advisory locks, and commit the new option plus CRM audit in one transaction. In React, use the shared `CreatableReferenceFields` dialog, guard submit synchronously, merge the response with a functional reference-cache update, and select it through the same RHF/form-state setter in the same batch. Marketplace previews may resolve existing options but must never call this mutation path.
* **Why:** This prevents case/spacing races, unaudited dictionary writes, stale option lists, and full-page reloads while preserving the form library as the single source of truth.

### Normalized multi-value watch features

* **When to use:** Persisting, importing, bulk-overriding, clearing, or rendering “Особенности часов”.
* **How:** Reuse `watch_feature` plus `watch_details_feature`; accept a bounded list of positive IDs, validate every active row, deduplicate through the relation key, and replace the owner’s relation set transactionally. `null`/omission preserves the request contract where applicable, while an explicit empty list clears inherited or saved values. Public DTOs return localized feature objects and the storefront joins only their names.
* **Why:** A relation table supports zero/one/many values, referential integrity, localization, clean clearing, and future querying without comma-separated uncontrolled text.

### Map reliable Kaspi leaf-function labels conservatively

* **When to use:** Kaspi exposes functions as leaf pairs such as `Функции: хронограф` or `Отображение даты: число` instead of one `Особенности часов` list.
* **How:** Route only explicit function labels (`Функции`, date/calendar, chronograph, stopwatch, alarm, backlight and their known English equivalents) to the feature resolver. Resolve the value first; if it is a display form such as `число`, resolve the known label itself. Never select a label-derived feature for explicit negative values (`нет`, `false`, `none`, and equivalents), and leave unknown labels/values unresolved or unmapped. When several leaf pairs resolve, merge IDs without duplicates and preserve their labels in readable preview source text.
* **Why:** Real Kaspi pages nest these leaf rows under aggregate headings; using only synthetic “Особенности часов” fixtures misses valid features, while classifying arbitrary unknown characteristics would pollute the product meaning.

### Promote exact Kaspi model leaves into the normal product field

* **When to use:** Kaspi omits JSON-LD `model`/`mpn` but exposes a leaf characteristic named exactly `Модель`, `Model`, or `Моделі`.
* **How:** Normalize whitespace, collect only those exact labels, and promote the single distinct value into `KaspiParsedProduct.model`; remove the promoted duplicate characteristic from the unsupported list. If exact labels conflict, leave the model unset, retain the source rows, and emit `MODEL_AMBIGUOUS`. Apply the resolved value through the existing trimmed CRM `model` assignment; never strip suffixes or apply fuzzy model equivalence.
* **Why:** Live Kaspi preview/apply fills the ordinary product model used by normal persistence and grouping without guessing between genuinely different model identities.

### Fetch Wildberries card data from constructed first-party endpoints

* **When to use:** When previewing a Wildberries product URL in CRM.
* **How:** Accept only strict HTTPS `/catalog/{positive-id}/detail.aspx` product URLs on the approved Wildberries storefront hosts, canonicalize to the global product page, and construct both the card-v4 catalog URL and the deterministic article-detail CDN path on the backend. Never accept a card/CDN target from the client. Revalidate DNS and every redirect, use direct no-proxy HTTP, enforce one deadline and a combined streaming byte budget across both JSON responses, and keep the destination ID numeric/configured.
* **Why:** The user URL should identify a product, not grant control over server-side network destinations; fixed first-party targets plus shared address policy preserve the Kaspi importer's SSRF boundary.

### Derive Wildberries models only from unambiguous evidence

* **When to use:** Mapping Wildberries card/detail JSON into the ordinary CRM product model field.
* **How:** Prefer one exact `Модель`/`Model` option. Only when no structured model exists, consider a single mixed letter/digit title token with an optional adjacent two-to-four-letter uppercase prefix. Never inspect the Wildberries description for a model. Preserve source spelling and internal spacing, reject multiple distinct candidates, and emit a warning instead of guessing. Prices must come only from one distinct current `sizes[].price.product + logistics` value in KZT minor units; old/basic prices are preview metadata, never a fallback.
* **Why:** Marketplace titles contain sizes, materials, quantities, and marketing codes that can look like models or prices; conservative extraction protects product grouping and pricing from plausible but wrong guesses.

### Normalize Wildberries characteristics before shared dictionary resolution

* **When to use:** Mapping Wildberries detail `options` into category-owned CRM watch fields.
* **How:** Keep the source rows intact for preview, but pass WB-only normalized label/value copies through `WildberriesCharacteristicMapper` before reusing `KaspiCharacteristicMapper`. Map only explicit aliases; accept case size only as a whole millimetre value; normalize unambiguous WR30/50/100/200 forms; split known feature aliases across commas, semicolons, bars, bullets, slashes, and newlines; strip repeated `Комплектация:` prefixes; and never fan generic `Цвет` into strap/dial fields. Report every original row exactly once as mapped, unmapped, or unresolved, including equivalent duplicates and every side of a conflict.
* **Why:** Marketplace vocabularies overlap but are not interchangeable. A source adapter preserves shared exact/alias dictionary matching without hiding source rows, guessing field meaning, or changing Kaspi behavior.

### Keep Wildberries descriptions out of the product form

* **When to use:** Parsing, previewing, displaying, or applying a Wildberries product import.
* **How:** Ignore `details.description`, do not synthesize description text from characteristics, return `descriptionRu=null`, filter any defensive mapped description on the backend and in the WB preview UI, and call the shared apply helper with description assignment disabled. Preserve both non-empty and empty manual RU descriptions. Kaspi continues to import its description through the original path.
* **Why:** Wildberries descriptions frequently concatenate marketing copy and technical characteristics; importing them overwrites curated product content and hides characteristics that need explicit mapping outcomes.

### Share one marketplace preview dialog contract

* **When to use:** Adding or changing a create-only external product preview in CRM.
* **How:** Keep source URL validation, API call, labels, safe errors, and warnings source-specific while reusing the accessible focus-trapped, viewport-bounded dialog shell and RHF apply function. Apply only present/resolved values, preserve the selected category/product type and manual values with no resolution, clear brand-dependent stale fields through the existing path, and leave the ordinary Save action as the sole persistence step. Wildberries must additionally preserve manual `descriptionRu` unconditionally and use the exact localized mapped/unmapped/unresolved/warnings section labels.
* **Why:** Kaspi and Wildberries need consistent keyboard/mobile behavior and form ownership without coupling their trust policies or response-specific URL fields.

## Figma / UI Implementation Patterns

### Pixel-perfect Figma implementation

* **When to use:** When a Figma design, screenshot, exported frame, or visual reference is provided.
* **How:** Study the design first, extract spacing/colors/typography/radius/shadows/assets, implement carefully, then compare the result against the reference.
* **Why:** Prevents "similar but different" layouts and keeps frontend implementation aligned with the approved design.

### About page Figma layout

* **When to use:** When changing `/about`, `AboutPage`, or the About Instagram slider.
* **How:** Preserve the Figma structure from node `263:3266`: standard navigation, full-width `about-us-banner.png`, 68px desktop content gutters, 120px section rhythm, two-column intro, four numbered company cards, manual Instagram carousel using existing `Carousel`/`CarouselDots`, shared cooperation `ContactBanner`, existing `MarketPlaces`, and footer. CMS posts retain the reference card proportions; the exact four static cards render only when no usable CMS post exists. Keep About spacing/sizing in `.about-*` globals rather than arbitrary Tailwind values in TSX.
* **Why:** The page is asset- and rhythm-driven; reusing global tokens and existing shared sections keeps it close to the design while staying maintainable.

### Existing visual system first

* **When to use:** When implementing UI without a new external design reference.
* **How:** Reuse `globals.css` tokens, existing shared components, public assets, and custom icon components before inventing new visual language.
* **Why:** The current catalog UI is already built around a restrained neutral palette, large product imagery, and reusable section/card primitives.

### Two-card marketplace layout

* **When to use:** When rendering the public Kaspi/Wildberries marketplace section on Home, Catalog, About, or another shared surface.
* **How:** Keep one full-width column by default and switch to `md:grid-cols-2` with `md:auto-rows-fr`; anchors and cards need `h-full w-full min-w-0`, identical responsive heights, safe focus rings, and logos rendered through `next/image` with `object-contain`. The whole card is the single link; the visual CTA stays inside it as non-nested content.
* **Why:** The two remaining cards fill the container evenly on desktop, stack cleanly on phones, preserve keyboard access, and cannot retain a blank third-card slot or create horizontal overflow.

### Public brand page layout

* **When to use:** When changing `/brands/[brandSlug]`, `BrandPage`, brand navigation, or brand banner/product sections.
* **How:** Use `Navigation`, `Text`, `Heading`, existing `GoodCard` through the client `BrandProductsGrid`, and `--spacing-brand-*`/`--leading-brand-copy` globals. Keep breadcrumbs at 20/300, title uppercase 64px centered, description 18px/33px centered, brand banner at responsive 573px, history title 24px, catalog link 20/500 with `ArrowRight`, `Новинки` as Judson 34px, product cards at 270px with 67px/44px gaps, and catalog banner at responsive 487px.
* **Why:** Brand pages are reference-driven and should align with the task screenshots without duplicating product card or navigation behavior.
* **Mobile rule:** Brand titles must use `.brand-page-title` or an equivalent viewport-safe rule so long uppercase names never overflow or create horizontal scroll. Mobile brand banners must stay full-width/almost full-width and visually tall; do not return to contained thumbnail-strip banners.

### Brand banner asset mapping

* **When to use:** When adding brand images or debugging missing brand banners.
* **How:** Map public assets in `brandPages.ts` rather than inline JSX. Current mappings follow `{Brand}_brand_banner` and `{Brand}_catalog_banner` where assets exist; `Rhythm` and `Royal_london` currently fall back to their brand banners because matching catalog banner files are missing.
* **Why:** Centralized mapping keeps missing assets from breaking builds and makes the fallback explicit.

### CRM admin visual system

* **When to use:** When adding or changing CRM screens.
* **How:** Use `vympel_crm/src/app/globals.css` `--crm-*` tokens, local `Text`, `Heading`, `Button`, and `Field` primitives, white/near-black neutral surfaces, compact table/form typography, and dashboard density inspired by the storefront. Add reusable CRM values to tokens before using them in components.
* **Why:** CRM should feel like Vympel but remain a practical admin tool, not a random external admin template.

### CRM CMS editor with preview

* **When to use:** When adding or changing editable CMS block types or fields.
* **How:** Keep `/cms` admin-only and RHF-backed. Read field visibility from `cmsBlockSchemas`: blocks without text show no title/subtitle/description inputs; non-image/non-link types hide those groups. Show only the default image initially, then reveal optional KZ/EN/mobile uploads from a localized toggle. Each slot uses the existing multipart upload, preview, and remove flow. Preview must follow the current block type/CRM locale and offer desktop/mobile mode when a mobile variant exists.
* **Why:** Admins need to see what each block will look like before publishing, and CMS editing should stay inside the existing CRM visual system.
* **Instagram specialization:** On `about`, keep repeatable `INSTAGRAM_POST` items in their own localized section with image, exact post/reel URL, RU/KZ/EN alt text, sort/status, preview, and existing publish/order/delete actions. Exclude this type from the generic add-block dropdown so invalid cross-page Instagram blocks are not suggested.

### Product detail Figma layout

* **When to use:** When changing `src/screens/ProductPage` or `src/components/ProductPage`.
* **How:** Preserve the Figma/task structure: hero with rounded controls, localized search-only toolbar, localized breadcrumbs, 181x181 desktop thumbnails, a 475x502 desktop clickable main image with localized zoom dialog, right summary block, five localized info tabs including reviews, description/specs two-column layout, related products, and localized dark contact CTA. The public product summary no longer contains the screenshot's Kaspi/Wildberries pill purchase buttons; price-to-cart/request spacing is exactly the shared 28px token, while static Kaspi/Halyk payment badges remain.
* **Why:** The approved product page design depends on exact image proportions, vertical rhythm, and the gallery-summary relationship.

### Product details tabs task tokens

* **When to use:** When changing `ProductInfoTabs`, `ProductDescription`, `ProductSpecs`, or `ProductReviews`.
* **How:** Keep tab labels as `Text as="span"` with `bodyXl`/regular/primary/`leading-none`, use `gap-product-tabs-gap` as the responsive minimum gap for the five-tab row, use desktop `justify-between` to distribute extra width, use `gap-product-tab-underline-gap` for the 50px text-to-underline distance, and keep the active underline as a 4px `border-product-tab-underline` element whose width comes from the shrink-wrapped tab text on the shared bottom divider. Description text and spec values use `bodyLg`/light/primary/`leading-none`; spec labels use `bodyLg`/medium/primary/`leading-none`; spec rows use `gap-product-spec-row`; bottom links use `bodyLg`/medium/`productSecondary` with `mt-product-details-links-offset`, and the two description bottom links use `--spacing-product-description-link-gap: 50px` on desktop. Warranty, delivery, and order/payment tabs must render localized info blocks with 20px body text, 30px paragraph gaps, 40px top margin before the arrow link, and `routes.guarantee()` / `routes.delivery()` / `routes.payment()` via the project `Подробнее` + arrow style.
* **Why:** The product details tabs design is token-driven, and using full-width active underlines, arbitrary text sizes, raw hex colors, raw labels, or the old four-tab-only 225px spacing breaks the current five-tab task contract.

### Product reviews inside product tabs

* **When to use:** When changing public product reviews, rating summary, or product detail tab behavior.
* **How:** Keep `ProductReviews` rendered only from `ProductInfoTabs` as the fifth Reviews tab. Pass the first approved review page from `ProductPage` into the tabs; do not render a second reviews section below the tabs. Keep the existing RHF rating/text form, localized validation/state copy, toasts, approved-only list, and moderation hint. Put compact localized rating/text/sort controls above the review list, fetch subsequent pages client-side with abort handling, reset page to 1 when controls change, and scroll only to the review list top on review page changes. On desktop, make only the left summary/form block sticky with `lg:sticky lg:top-product-review-sticky-top lg:self-start`; the grid must remain `overflow-visible` with `lg:items-start`, otherwise sticky can fail because stretched grid items leave no sticky travel distance. Below `lg`, keep the reviews tab stacked and static so it does not overlap cards or create horizontal overflow.
* **Why:** Reviews are part of the product-detail tab interaction now; duplicating the block outside tabs confuses the layout, and desktop sticky behavior should help long review lists without hurting mobile usability.

### Connect banner task tokens

* **When to use:** When changing `ContactBanner` or the product-page contact CTA.
* **How:** Use `/contact_banner.png` through `next/image` with `object-cover`, localized title/button/side text, `Heading` for the title, `Text` for CTA and side copy, and `Button variant="connectBanner" size="connectBanner"` for the CTA. Keep task spacing in `globals.css` as `--spacing-connect-banner-*`, colors as `--color-connect-*`, and preserve localized newlines in banner titles so desktop wraps according to the design.
* **Why:** The banner has unusually specific paddings and button dimensions; keeping them as named tokens prevents one-off Tailwind values and keeps future product-page QA measurable.

### Product page search-only toolbar

* **When to use:** When editing the product detail hero toolbar.
* **How:** Keep filters and sorting out of the product page toolbar. Use `ProductSearchForm variant="product"`, which delegates to shared `SmartSearch`, keeps the 500px inline form, 24x24 search icon, 90x34 dark submit button, localized labels, `text-2xs` input/button text, merged active dropdown, quick product results, and catalog redirect behavior.
* **Why:** The product detail UI correction task explicitly prioritizes search as the only toolbar control.

### Zoomable product gallery

* **When to use:** When product images should be inspected in detail.
* **How:** Sort structured product images with `isMain` first and `sortOrder`/id as the stable fallback. Use the local shadcn/Embla `Carousel` for the main product slider with `loop` enabled when multiple images exist, and keep one selected index as the source of truth for the main carousel, active thumbnail, desktop thumbnail window, mobile thumbnail rail, and lightbox. Render only carousel slides in the constrained main frame; never map every product image into full-size page-flow media. Desktop thumbnails should be moderately large, vertical, height-bounded to the main image, dark/project-accent active instead of red, and scroll/window by two items near the rail edges. Render up/down thumbnail controls only when the thumbnail count exceeds the visible rail. Mobile thumbnails should become a small horizontal scroll rail below the single large carousel image. The main carousel and fullscreen dialog both support previous/next browsing, looping, Escape/backdrop/close button dismissal, and Embla swipe where practical. A missing or broken URL must render `ProductImageFallback` at the same dimensions instead of fake artwork, and the no-photo state must not open the lightbox.
* **Why:** The gallery follows saved order, cards and detail start from the explicit main image, thumbnails never overflow the hero area, slider/lightbox state stays synchronized, and broken media does not collapse layout or leak a browser broken-image icon.

## Common Mistakes - DO NOT REPEAT

### ❌ Enabling storefront indexing only in the runtime env

* **What happened:** Turning `SITE_INDEXING_ENABLED` on is not enough at runtime: `next.config.mjs` `headers()` bakes `X-Robots-Tag: noindex` at build time and Home/About (`revalidate=30`) are prerendered with noindex meta. The first indexing rehearsal also returned 500 on every page.
* **Root cause:** Indexing is a build-time decision; and with indexing on, `readSiteIndexingPolicy` requires an HTTPS `NEXT_PUBLIC_SITE_URL` at runtime, while compose defaults it to `http://localhost:3200`.
* **Fix:** Build with the Release Images `site_indexing_enabled=true` input and set `NEXT_PUBLIC_SITE_URL` to the approved origin in the rehearsal jobs and the VM env.
* **How to avoid:** Change indexing only via a new image; verify with `deployment/scripts/verify-public-indexing.sh`.

### ❌ Issuing a Let's Encrypt certificate while a stale AAAA record exists

* **What happened:** certbot for `vympel.kz` failed with 404: validation went over IPv6 to the previous host `2a00:5da0:1000::112`.
* **Root cause:** Let's Encrypt prefers AAAA; the VM has no IPv6. After deletion at ps.kz, `ns1.ps.kz` lagged `ns.ps.kz` by a zone serial for some minutes.
* **Fix:** Delete the AAAA record, wait until both `ns1.ps.kz` and `ns.ps.kz` return the same SOA serial and no AAAA, then rerun certbot.
* **How to avoid:** Before certbot, check A and AAAA on every authoritative nameserver, not on a public resolver.

### ❌ Reading lazy JPA associations in a non-transactional public read (and `Optional.orElse(proxy.getX())`)

* **What happened:** On staging every accessory product page (`GET /api/public/product/{lang}/{id}` for ACCESSORIES) returned 500 `INTERNAL_ERROR`; the storefront only logged `ApiError ... status: 500` and showed the "product unavailable" state. Backend log: `LazyInitializationException: Could not initialize proxy [Material#9] - no session` in `AccessoryDetailService.materialDto`.
* **Root cause:** `spring.jpa.open-in-view=false` and `ProductServiceImpl.getPublic` is not transactional, but `AccessoryDetailService.getByProductIdOrNull` had no `@Transactional`, so the LAZY `caseMaterial`/`insertMaterial`/`color` proxies were detached. `.orElse(material.getCode())` is evaluated eagerly, so it touched the proxy even when the i18n name existed. Watch/interior detail services already used read transactions; only accessories failed.
* **Fix:** `@Transactional(readOnly = true)` on `getByProductIdOrNull` and `orElseGet(material::getCode)`. Regression: `AccessoryDetailPublicReadIntegrationTest` (Testcontainers, deliberately without a test transaction — a `@Transactional` test hides this bug).
* **How to avoid:** Any service method that maps LAZY associations to DTOs must own a read transaction; use `orElseGet` for fallbacks that touch entities. Test public reads outside a test transaction.

### ❌ Piping a deploy script into `ssh ... bash -s` that calls `docker compose run`

* **What happened:** The 052422c staging rollout stopped silently right after `compose run --rm --no-deps migrate`; the app recreation never ran.
* **Root cause:** `docker compose run` attaches stdin, so it consumed the remainder of the script that bash was reading from the piped stdin.
* **Fix:** Re-ran the second half with every compose/docker call redirected `< /dev/null` (`.cache/deploy-052422c/deploy-apps.sh`).
* **How to avoid:** In stdin-fed remote scripts always use `compose run -T ... < /dev/null` (or copy the script to the VM and run it as a file). Also pass `--project=vympel-staging` to `gcloud compute os-login ssh-keys add`.

### ❌ Single-backslash regex escapes in Java written through a shell heredoc

* **What happened:** `CrmBrandService` was generated through a Bash heredoc and the doubled backslashes in `\\p{M}` / `\\s+` arrived single. `\p` failed compilation, but `\s` is a legal Java 15+ escape (a space), so `"\s+"` silently meant "space followed by plus".
* **Root cause:** Shell quoting layers rewrote backslashes.
* **Fix:** Rewrote the regexes with the Edit tool.
* **How to avoid:** Author Java sources containing regex escapes with Write/Edit, and grep new files for single backslashes before compiling.

### Sizing the mobile hero frame by viewport height and padding the contained image

* **What happened:** A correct 9:16 mobile banner showed light backdrop bands on all sides: 16px from image padding, and roughly 26px per side on a ~400x760 phone because the frame height was `clamp(430px, 76svh, 680px)`, giving it about a 0.65 ratio.
* **Root cause:** Frame width follows the viewport width while its height followed the viewport height, so no single banner ratio could fill it on every phone; `object-fit: contain` plus padding then letterboxed even matching assets. Rounding an `object-fit` image box also cannot round the letterboxed picture.
* **Fix:** Below 640px the frame uses `aspect-ratio: 9 / 16` with a landscape-only `max(430px, 100svh)` cap; the foreground image drops padding and uses auto width/height with `max-width/max-height: 100%`, so its box equals the visible picture and takes `--radius-2xl`.
* **Concentric radius:** A rounded child inset inside a rounded frame uses inner radius = outer radius − inset (never plus); with the inset at 0 the image radius equals the frame radius.
* **How to avoid:** Measure the frame and image boxes on several phone sizes (375x667, 360x800, 400x760, 430x932) and in landscape with a 9:16 test image and a wide fallback before changing hero sizing.

### Hiding first-screen content from a hydration-time effect

* **What happened:** A JS entrance for content that is already visible would paint the server HTML, hide it when `useGSAP` runs after hydration, and then animate it back.
* **Root cause:** Server-rendered markup is visible before client JavaScript exists; layout effects only run after that first paint.
* **Fix:** `HomeMotion` skips every target for which `ScrollTrigger.isInViewport` is true at setup. The hero and benefits use CSS keyframes (`.home-motion-hero-intro`, `.home-motion-intro`) with `animation-fill-mode: backwards`, so they start from the very first paint and hand control back to inline GSAP styles afterwards.
* **How to avoid:** JS reveals are only for content below the fold. First-screen entrances must be CSS-driven and gated by `prefers-reduced-motion: no-preference`.

### Hiding pending reveals with visibility or leaving them invisible to keyboard and print

* **What happened:** `autoAlpha` (opacity plus `visibility: hidden`) removes not-yet-revealed links from the tab order; an opacity-only reveal can still leave a focused small link invisible because focus scrolling may not cross the `top 88%` start.
* **Root cause:** Scroll reveals assume pointer scrolling, not focus, find-in-page or printing.
* **Fix:** Hide with opacity only, keep a pending-reveal map and complete the reveal on bubbling `focusin` for the focused element and its ancestors. A print rule forces `[data-motion]`, stagger children and inner layers visible with `!important`.
* **How to avoid:** Every new hidden-until-scroll target must be registered with the pending map and covered by the print rule.

### Pairing an in-out clip wipe with an out-eased image settle at the same start

* **What happened:** The image scale settle (`power4.out`) finished almost entirely while the `power4.inOut` clip-path was still nearly closed, so the settle was invisible.
* **Root cause:** An in-out curve barely moves in its first quarter, whereas an out curve does most of its work there.
* **Fix:** Start the settle at `HOME_MOTION.settleDelay` (0.35s) inside the same timeline.
* **How to avoid:** Sample `style.clipPath` and `style.transform` together over time before accepting layered timings.

### Clearing search while applying catalog filters

* **What happened:** Applying a price/brand filter deleted `search`; ordinary-browsing canonicalization then removed explicit `priceAsc` too.
* **Root cause:** The filter submit handler treated a refinement as a new search.
* **Fix:** Preserve search and sort when applying filters; reset only page and the edited facets.
* **How to avoid:** Browser-test search + explicit priceAsc + page 2 -> apply price bounds -> page 1; verify the search/sort/bounds survive the next pagination link.

### Treating a generated SKU collision as a duplicate product

* **What happened:** Same-model variants with different colors and images shared all legacy SKU inputs, so the second valid product was rejected as “Product already exists.”
* **Root cause:** The SKU builder does not encode every product characteristic, but create logic assumed its output was a complete product-identity key.
* **Fix:** Preserve the readable base for the first product and add a bounded collision suffix for later records, with length and service regression tests.
* **How to avoid:** Keep SKU uniqueness and product semantic identity separate; do not block a valid independent record merely because a lossy generated label collides.

### Sending host-only object-storage URLs through the Next image optimizer

* **What happened:** Variant DTOs contained valid MinIO URLs and the main gallery rendered, but every new selector thumbnail fell back in the Docker test stand.
* **Root cause:** Next's server-side optimizer resolved `localhost:9100` inside the storefront container, while direct browser media access correctly resolves the host-published port.
* **Fix:** Follow the product gallery pattern and set dynamic object-storage selector images to `unoptimized`, retaining the on-error fallback.
* **How to avoid:** Reuse the established dynamic-media loading path and verify actual `naturalWidth` in the containerized browser, not just API JSON or mocked markup.

### Promoting the current variant or stacking selected-state borders

* **What happened:** The backend ranked the request anchor before its siblings, so the same model family reordered on every route; selected CSS also combined a border with a ring/shadow and produced a heavy or doubled frame.
* **Root cause:** Request-relative selection state was mixed into canonical data ordering, and multiple visual primitives owned the same selected boundary.
* **Fix:** Rank the bounded backend projection only by product ID ascending, let both UIs render that order unchanged, and make exactly one token-backed border own selection. For keyboard focus, replace that border with one inset outline rather than layering another outer frame.
* **How to avoid:** Test every sibling as the current anchor and assert the same href/ID sequence; assert selected, hover, focus, no-shadow, and object-contain behavior in both storefront and CRM.

### Assuming Kaspi model is always present in structured product JSON

* **What happened:** The live page exposed `Модель: TL4247HM R` as a specification leaf; preview listed it as unsupported and Apply left the normal model input blank.
* **Root cause:** The parser populated model only from JSON-LD `model`/`mpn` and did not promote an exact characteristic label.
* **Fix:** Promote one unambiguous exact localized model leaf, preserve conflicts as unresolved, and cover both paths in parser tests plus live preview/apply verification.
* **How to avoid:** Test the real marketplace DOM shape as well as synthetic JSON-LD fixtures, and keep exact-label scalar promotion separate from category-specific characteristic mapping.

### Blocking a noindex page in robots.txt

* **What happened:** Cart and Favorites emitted `noindex,nofollow` but robots.txt also disallowed those URLs.
* **Root cause:** Crawl prevention and index prevention were treated as interchangeable controls.
* **Fix:** Keep user-facing private-state pages crawlable so bots can read their noindex, while excluding them from sitemap/canonical/alternate graphs; keep genuine API/internal/admin protections separate.
* **How to avoid:** Test robots and page metadata together. A crawler cannot process a noindex on a URL it is forbidden to fetch, and robots.txt is not access control.

### Treating a valid canonical origin as production-indexing approval

* **What happened:** The public temporary sslip.io host allowed crawling, published a 75-URL sitemap, and self-canonicalized because `NEXT_PUBLIC_SITE_URL` was syntactically valid.
* **Root cause:** URL construction and release authorization shared one implicit configuration signal.
* **Fix:** Add a server-only fail-closed indexability flag that is explicitly enabled only for the approved permanent origin; prefer ingress protection for staging and otherwise provide readable global noindex with no sitemap inventory.
* **How to avoid:** Never infer search-release approval from `NODE_ENV=production` or an origin string, never hardcode the temporary/final host, and test staging/default/production configurations independently.

### Publishing independently generated hreflang sets

* **What happened:** next-intl's automatic HTTP `Link` header exposed route token `kz` and root x-default while the route-owned HTML correctly exposed `kk` and `/ru`.
* **Root cause:** Middleware and Metadata API independently owned the same alternate graph.
* **Fix:** Disable the automatic middleware alternate header when tested HTML metadata is authoritative, or generate every surface from one mapping if HTTP headers are operationally required.
* **How to avoid:** Inspect actual headers and initial HTML together; preserve public `/kz` paths while language tags remain standards-correct `kk`.

### Accepting legacy catalog spellings at runtime after normalization

* **What happened:** Historical misspellings such as `pierre-ricaude` and `apella` remained accepted by route/config compatibility even after canonical values existed.
* **Root cause:** Data migration and runtime compatibility were treated as separate permanent policies instead of one bounded transition.
* **Fix:** The forward supported-domain migration owns clear alias normalization, while public routes and runtime reference APIs expose only the six canonical brands.
* **How to avoid:** Search migrations, backend enums/services, CRM reference types, storefront routes, tests, and CMS links together; keep aliases only inside the one forward normalization changeset and its tests.

### Treating brand country as independent product form state

* **What happened:** CRM create/edit/bulk forms allowed country selection separately from brand, permitting crafted or stale mismatched payloads.
* **Root cause:** The UI modeled a database invariant as two unrelated editable fields.
* **Fix:** Derive localized country from the selected brand in render/payload helpers and enforce the same mapping in individual/bulk backend writes and deferred DB constraints.
* **How to avoid:** When one reference functionally determines another, submit the canonical derived ID and validate server-side; do not maintain a second editable or effect-synchronized state variable.

### ❌ Removing the NProgress node without clearing its status

* **What happened:** A locale switch tore down the localized layout and removed `#nprogress`, but a pending NProgress trickle callback recreated the bar and left it stuck near completion.
* **Root cause:** `NProgress.remove()` removes DOM only; NProgress 0.2.0 keeps its numeric `status`, so already-scheduled trickle work remains active.
* **Fix:** The navigation controller clears `NProgress.status` before `remove()` during teardown and also cancels project-owned timers.
* **How to avoid:** Route all teardown through `resetNavigationProgress()` and keep the controller regression test that advances pending timers; never call bare `NProgress.remove()` as lifecycle cleanup.

### Scattering marketplace destinations and dormant marketplace copy

* **What happened:** Store URLs were duplicated as broad marketplace homepages, while Ozon remained in a card, benefit text, info-page lists, product tab copy, and all three public locale files.
* **Root cause:** Navigation, localized copy, CMS external targets, and persisted product URLs were not governed by one explicit two-marketplace policy.
* **Fix:** Keep the approved Kaspi/Wildberries destinations in frontend `MARKETPLACE_LINKS` and backend `MarketplaceUrlPolicy`, normalize persisted/CMS values with a forward-only migration, reject Ozon CMS writes, and test both public CMS resolution and backend URL policy.
* **How to avoid:** For any marketplace change, search source/config/locales/CMS/data migrations together; never add a marketplace anchor outside the central config or nest a button/link anchor inside the clickable card.

### Changing only a static CMS fallback when the database owns the active image

* **What happened:** Page components had correct local fallback filenames, but published CMS blocks could continue selecting an older media row before the fallback was considered.
* **Root cause:** `cmsImageSources` deliberately prioritizes locale-specific CMS media over source-code fallbacks.
* **Fix:** Change the page fallback and add a forward-only migration that seeds the new `PUBLIC_PATH` media and assigns every relevant desktop/mobile locale slot on the exact CMS block.
* **How to avoid:** For CMS-backed asset replacement, inspect both the component fallback and the active `cms_block.media*` data flow; never assume changing one string guarantees the deployed image.

### Letting Java negotiate h2c with the local Next.js revalidation webhook

* **What happened:** A signed CRM CMS mutation saved successfully but returned `FAILED_RETRY_SCHEDULED`; Java reported `HTTP/1.1 header parser received no bytes` even though signed host requests and container DNS/HTTP reachability succeeded.
* **Root cause:** Java `HttpClient` attempted its default clear-text HTTP/2 upgrade against the internal Next.js HTTP endpoint, which closed the connection before response headers.
* **Fix:** Force `HttpClient.Version.HTTP_1_1` in `PublicCmsCacheInvalidationService` and log only the safe exception type/message before scheduling a retry.
* **How to avoid:** For internal plain-HTTP Next.js webhooks, test the real container-to-container signed request and pin HTTP/1.1; a host-only request does not prove the Java client path.

### Starting a named log volume as a non-root backend user

* **What happened:** The non-root backend image could not create rolling log files on a newly created named volume.
* **Root cause:** Docker initialized the mounted volume as root while the application runs as UID 10001.
* **Fix:** Run the finite `backend-logs-init` service as root to chown only `/app/logs`, then require its successful completion before backend startup.
* **How to avoid:** Any writable named volume mounted into a non-root image needs an explicit bounded ownership initializer or pre-provisioned permissions.

### Treating container and browser URLs as interchangeable

* **What happened:** Internal service URLs and browser-visible media links could point at the wrong host or port.
* **Root cause:** `localhost` means the current container inside Docker, while Compose service names are not resolvable by the host browser.
* **Fix:** Use service DNS/internal ports for backend dependencies (`postgres`, `redis`, `minio`, `public`) and published localhost ports for browser API/media URLs. `storage.s3.endpoint` and `storage.s3.public-endpoint` are separate contracts.
* **How to avoid:** Classify every URL as container-to-container, host-to-container, or browser-to-container before writing Compose or frontend build arguments.

### Assuming a checked-in npm lockfile is clean-installable on Linux

* **What happened:** Docker `npm ci` failed even though developer `node_modules` existed locally.
* **Root cause:** The committed lockfiles were inconsistent with their manifests/platform-resolved dependency graph.
* **Fix:** Regenerate the lockfile from the current manifest, verify `npm ci --dry-run`, then prove a clean Linux Docker build. Never copy host `node_modules` into an image.
* **How to avoid:** Treat `npm ci` in an empty environment as the lockfile contract; local incremental installs are not equivalent evidence.

### Using the generic category catalog as product recommendations

* **What happened:** The product page fetched newest products only from the source category, then showed visible empty/error/retry UI when rare categories had no alternative.
* **Root cause:** Recommendation fallback and accessibility rules were composed in the frontend instead of owned by a bounded backend contract.
* **Fix:** Use `GET /api/public/product/{lang}/{id}/recommendations`, the seven-stage backend ranking, and `ProductRecommendations`, which returns `null` for empty/failure results.
* **How to avoid:** Never call `getProductsList` to implement the product-detail recommendation rail, and never use `states.similar.empty*` / `states.similar.error*` or retry controls on that surface. Keep tests proving full wrapper omission.

### Blocking normal dialog outside-click close or causing page shift

* **What happened:** Ordinary popup forms could feel stuck, and opening a dialog could shift the page horizontally when scroll lock changed the scrollbar width.
* **Root cause:** Custom overlay/scroll-lock behavior was used where the Radix/shadcn Dialog primitive already provides outside-click, Escape, content-click containment, focus handling, and close-button behavior.
* **Fix:** Use `src/components/ui/dialog.tsx` for ordinary public form dialogs and keep global `html { scrollbar-gutter: stable; }`. Do not add negative margins or prevent `onInteractOutside` unless the dialog is intentionally destructive.
* **How to avoid:** Normal popups/forms should close on outside click and Escape; destructive confirmations can use `AlertDialog` and explicit cancel/confirm actions.

### Request CTAs bypassing DB and CRM

* **What happened:** A public "Оставить заявку" or question CTA could redirect out to WhatsApp or stay as a visual-only button, leaving no durable request for staff to process.
* **Root cause:** The CTA was treated as navigation instead of a fullstack request lifecycle.
* **Fix:** Submit through `POST /api/public/requests`, persist `customer_request` with status `NEW`, pass a descriptive source value, and process in CRM `/requests` through protected status/comment/cancel endpoints with localized loading/success/error states.
* **How to avoid:** Any future request/lead form must update public API/types/UI, backend DTO/entity/service/controller/migration, CRM API/types/page, localization, security, and docs together.

### Trusting client-provided page size

* **What happened:** Public and CRM pageable endpoints accepted arbitrary `size` values.
* **Root cause:** Controllers passed Spring `Pageable` directly into services without a project cap.
* **Fix:** Use `PageableUtils.cap(...)` at the controller boundary; public product list/catalog reads cap to 60, and CRM product/review/user/activity reads cap to 100.
* **How to avoid:** Every new pageable endpoint must choose an explicit max size before it reaches repository queries.

### MIME-only upload validation

* **What happened:** Product/CMS uploads trusted MIME type and original filenames too much.
* **Root cause:** Upload validation did not require matching extensions, did not cap product batch count, and used original filenames in object keys.
* **Fix:** Validate MIME plus extension, enforce 10 MB per file and 10 files per product upload, generate UUID object keys, and keep original names only as sanitized metadata.
* **How to avoid:** Treat frontend validation as UX only. Server-side `ObjectStorageService` is the authoritative upload gate for all admin/CRM/CMS media.

### Frontend upload limit larger than Spring multipart limit

* **What happened:** CRM and `ObjectStorageService` accepted 10 MB images, but Spring multipart configuration still used its smaller framework default, so ordinary photos could be rejected before the controller/storage service ran.
* **Root cause:** File limits were aligned only in frontend validation and service code, not at the HTTP multipart parser.
* **Fix:** Set `spring.servlet.multipart.max-file-size` to `VYMPEL_MULTIPART_MAX_FILE_SIZE` (10 MB default) and `max-request-size` to `VYMPEL_MULTIPART_MAX_REQUEST_SIZE` (101 MB default), while keeping controller `consumes = multipart/form-data`.
* **How to avoid:** Any upload-limit change must be updated in CRM validation, `ObjectStorageService`, Spring multipart configuration, and environment documentation together.

### Printing backend stack traces

* **What happened:** Unexpected API errors could call `printStackTrace()`.
* **Root cause:** Error handling mixed local debugging with API response behavior.
* **Fix:** Use `GlobalErrorHandler` with structured `ApiErrorResponse`, log unexpected failures through SLF4J, and return generic internal-error text to clients.
* **How to avoid:** Never add `printStackTrace()` in controllers/services. Use `log.warn` or `log.error` with useful context and keep response messages stable.

### Logging secrets or raw HTTP payloads

* **What happened:** Request bodies, authorization headers, JWTs, passwords, refresh tokens, and storage/database credentials can enter logs through convenient debugging statements or exception text.
* **Root cause:** Dynamic values were treated as harmless diagnostic context, and masking was assumed to replace field selection.
* **Fix:** Log only safe identifiers, counts, statuses, action/entity context, and request IDs; route formatted output through `SensitiveDataMaskingLayout`.
* **How to avoid:** Never log raw request/response bodies, query strings, headers, tokens, secrets, or password-bearing DTOs. Run the masking tests and a generated-log secret grep after logging changes.

### Bypassing controlled logging with console output

* **What happened:** `EntityReferenceMapper` contained raw `System.out.println` calls, which bypassed levels, request context, file routing, rotation, and masking.
* **Root cause:** Local debugging output was left in a production mapping path.
* **Fix:** Remove raw console calls; use SLF4J only when the event is operationally useful and safe.
* **How to avoid:** Search backend source for `System.out`, `System.err`, and `printStackTrace` before finishing observability work.

### Returning errors without a correlation key

* **What happened:** Security/JWT and controller-advice errors used different JSON shapes and could not always be matched to one server request.
* **Root cause:** JWT rejection wrote an ad hoc response outside `GlobalErrorHandler`, and no outer filter owned a request ID.
* **Fix:** `RequestCorrelationFilter` owns `X-Request-Id`; `GlobalErrorHandler.writeSecurityError` and every `ApiErrorResponse` reuse it.
* **How to avoid:** New filters/entry points must use the shared safe error writer and must never invent a second error JSON format.

### Rendering suggestions or categories in header quick search

* **What happened:** The reference screenshot includes query suggestions and category lists, but this project task explicitly asked not to show them.
* **Root cause:** Copying the whole marketplace reference pattern would conflict with the VYMPEL requirement.
* **Fix:** Keep `SmartSearch` product-only: empty/loading/no-results/error states, compact product rows, and a show-all catalog action.
* **How to avoid:** Before editing smart search, verify whether the task allows suggestions/categories. For the current VYMPEL overlay, do not add suggested queries, recommended categories, or category panels.

### Separating smart search input from its dropdown

* **What happened:** A margin between the active input and dropdown made the search feel like two unrelated pieces, and the header row could still show sibling items around the active search.
* **Root cause:** The dropdown was offset below the input, and active search positioning only widened the search box instead of covering the containing row.
* **Fix:** Use shared `SmartSearch` variants with a stable host-owned overlay root, a centered visible frame capped at 66%/760px for home and 70%/760px for catalog/product, a `bg-primary-bg` mask, zero dropdown offset, bottom border removed from the active input, and top border removed from the dropdown.
* **How to avoid:** Never add `mt-*` spacing between active search input and panel. Let the root cover and mask its own row, but keep the visible desktop search surface centered, bounded, and directly connected to its panel.

### Reintroducing manual form state after RHF migration

* **What happened:** Earlier public/CRM forms mixed local `useState` input values with submit handlers.
* **Root cause:** Forms were added before RHF became the project-wide standard.
* **Fix:** Use `react-hook-form` for form values, `useWatch` for complex conditional UIs, and `Controller` for custom inputs. Keep localized validation helpers and payload helper functions unless the API contract is intentionally changing.
* **How to avoid:** Before adding a form field, check whether it belongs in an existing RHF form object. Do not add parallel local input state for the same value.

### Hardcoding frequently changed public content after CMS

* **What happened:** Home hero slides, banner images, About intro/cooperation content, and similar marketing regions used to be hardcoded in page components or locale JSON only.
* **Root cause:** The project did not have a protected CMS contract yet.
* **Fix:** Put frequently changed public regions in CMS blocks and render them through `PublicApiController.getCmsPage` plus fallback content.
* **How to avoid:** Before hardcoding a new banner, slider, button link, or page text, decide whether admins should edit it from CRM. If yes, add a CMS block/key and seed current content.

### Mapping long product descriptions into short title columns

* **What happened:** `ProductDescriptionMapper` copied `description.desc` into `ProductDescriptionI18n.title`, so descriptions longer than 255 characters failed during JPA flush with a generic transaction error.
* **Root cause:** One source field was mapped into `title`, `shortText`, and `contentMd` without respecting their semantics or lengths.
* **Fix:** Map description copy only to `contentMd`; leave legacy short fields null, validate request lengths before persistence, and unwrap transaction-level Bean Validation into a clean `VALIDATION_ERROR`.
* **How to avoid:** Product name/title belongs in `product_i18n.name`; long copy belongs in `product_description_i18n.content_md`. Never solve this by enlarging the short title column.

### Fake product artwork for missing media

* **What happened:** Empty product galleries displayed `/clocks.png`, while cards/search/cart showed unrelated text in blank image boxes.
* **Root cause:** Each surface invented its own fallback instead of treating an empty media list as real product state.
* **Fix:** Remove the fake URL and reuse localized `ProductImageFallback` on every product-image surface.
* **How to avoid:** A product image must come from `ProductResponse.images`/`imageUrl`; missing media must remain visibly missing.

### Catalog popovers inheriting the wrong width/anchor

* **What happened:** Category menus spanned an unrelated ancestor, filter labels clipped inside a trigger-width panel, sort options wrapped into one-word columns, and active search covered breadcrumbs.
* **Root cause:** Absolutely positioned surfaces used `w-full` without a correctly positioned root or explicit desktop width.
* **Fix:** Let `.catalog-toolbar-shell` own desktop geometry: category/filter/sort panels use the full white card width and active catalog search animates inside the same card coordinate system.
* **How to avoid:** Verify compact toolbar geometry at 900, 1000, 1024, 1100, and 1280px, including icon-search clearance and the accessory second row; then verify the full 1440px row has real space between the last control and search. Check open attached panels at 1024-1439px and the white card/panel X/width at 1440px. Never assume `w-full` refers to the desired container or hide a collision by clipping text.

### Letting transient carousel interaction stop autoplay permanently

* **What happened:** Home hero autoplay behavior was split between a manual Play/Pause control, root handlers, and Embla interaction state; drag, resize/reInit, or pointer-click focus could leave autoplay stopped with no reliable recovery.
* **Root cause:** DOM event state was treated as permanent intent, pointer-origin focus was not distinguished from keyboard focus, and reInit could destroy an active drag's pending pointer-up listener.
* **Fix:** Remove the visual control and centralize lifecycle authority in `useCarouselAutoplayLifecycle`: mouse hover and keyboard-origin descendant focus pause, pointer-origin focus does not outlive the pointer interaction, the shared Carousel's non-tabbable programmatic root-focus fallback is ignored, pointer-up resumes after drag, reInit clears stale drag state, visibility restoration reasserts the current policy, and cleanup owns every Embla/media/document listener plus pending animation frames and `plugin.stop()`.
* **How to avoid:** Test repeated hover cycles, pointer-click -> focus -> mouseleave, pointer-down without focus -> later keyboard focus, keyboard focus retention, touch/mouse drag, reInit during an active drag, reduced-motion changes, visibility restoration, multiple instances, and unmount cleanup. Keep modality tracking on bubbling `onKeyDown`; a consumer `onKeyDownCapture` would overwrite the shared Carousel's ArrowLeft/ArrowRight handler because its props are spread last.

### Mixing partial CMS Instagram data with static cards

* **What happened:** A naive item-level fallback could append static cards after one or two CMS posts, producing duplicates and ambiguous ordering.
* **Root cause:** Fallback was applied per item instead of at the collection boundary.
* **Fix:** Resolve all usable published CMS posts first; use the CMS list when non-empty, otherwise return exactly four static non-linked cards.
* **How to avoid:** Test zero, one, and multiple CMS blocks explicitly and assert that a non-empty CMS list contains no fallback IDs.

### Validating Instagram links with string prefixes

* **What happened:** Prefix or broad-host validation can accept `instagram.com.evil.example`, userinfo, ports, encoded slashes, extra path segments, or unsupported Instagram surfaces.
* **Root cause:** URL security was treated as display validation instead of a backend trust boundary.
* **Fix:** Parse with `URI`/`URL`, require HTTPS, exact approved host, no userinfo/port, and exact `/p/{id}` or `/reel/{id}` path; strip query/fragment into one canonical `www.instagram.com` form.
* **How to avoid:** Keep positive and adversarial cases aligned across backend, CRM, and storefront parsers; backend rejection remains authoritative.

### Showing every CMS field for every block type

* **What happened:** Image-only banners displayed text/settings inputs and backend validation required translations/alt text for every locale regardless of block capability.
* **Root cause:** The editor and service used scattered type checks instead of one capability schema.
* **Fix:** Keep CRM `cmsBlockSchemas` and backend `CmsBlockSchema` aligned; conditionally render/submit fields and clear unsupported values server-side.
* **How to avoid:** Any new CMS type must define all capabilities before its form or validation is implemented.

### Letting static banners outrank CMS blocks

* **What happened:** Saved CMS blocks existed, but public pages could keep rendering static/preloaded banner data because filtering or fallback logic was stricter than the real CMS contract.
* **Root cause:** Public components treated a narrow hardcoded block-key prefix or default CTA link as more authoritative than the published CMS block.
* **Fix:** Render CMS data first. Home hero accepts published `HERO_SLIDER` blocks for the `home` page, `ContactBanner` can suppress its default WhatsApp CTA when an existing CMS block has no valid link, and static assets/copy are fallback only.
* **How to avoid:** When a public region is CMS-backed, check the saved page/type/status contract before adding static config filters or default props that can mask valid CMS content.

### Recreating CMS translations during update

* **What happened:** PATCH `/api/crm/cms/blocks/{id}` could fail with duplicate key `uk_cms_block_translation_block_lang` for an existing `(block_id, lang)` such as `(3, ru)`.
* **Root cause:** The service cleared `block.getTranslations()` and added new `CmsBlockTranslation` objects for every language instead of updating the managed rows already attached to the block.
* **Fix:** Normalize request languages, reject duplicate aliases, and upsert translations by `(blockId, lang)` in place. Optional KZ/EN/mobile image variants update `cms_block` media foreign keys and never create additional translation rows.
* **How to avoid:** Re-saving the same CMS block must be idempotent. Do not clear and re-add translation entities unless the task explicitly defines deletion semantics and tests the Hibernate flush order against the unique constraint.

### Caching CMS-backed public pages

* **What happened:** Saved/published CMS content could remain invisible because a public route or server fetch reused static/cached output.
* **Root cause:** CMS had no explicit tag/invalidation contract, so stale frontend output, public backend cache, and image URL cache behavior were easy to confuse.
* **Fix:** Use short tagged Next cache entries (`cms`, `cms:{pageKey}`), persist a durable page-key outbox job with each CMS mutation, deliver it after commit to the protected public `/api/revalidate` route, return explicit partial-success `publicCacheRefresh` state, and version CMS image URLs from media/block timestamps.
* **How to avoid:** Do not add `force-static`, permanent fetch cache, or new static banner fallbacks to CMS-backed regions. Keep the cache contract explicit and verify both the write response and the public fetch path when CMS edits do not appear.

### Creating a separate CMS media storage path

* **What happened:** CMS image upload could easily fork a second storage service or store full URLs directly.
* **Root cause:** Product media already had object-storage behavior, but CMS media has different metadata and seeded public assets.
* **Fix:** Reuse `ObjectStorageService`, store uploaded CMS objects under the `cms/` path, and use `cms_media.storage_type` to distinguish `PUBLIC_PATH` seed assets from `OBJECT_STORAGE` uploads.
* **How to avoid:** Do not add a new S3 client, bucket config, or full-URL storage column for CMS media. Extend the existing storage service and document the media storage type.

### Rendering CMS text as trusted HTML

* **What happened:** Rich editable content can tempt a direct HTML render path.
* **Root cause:** CMS fields are admin-managed text, but the public storefront currently has no sanitizer/rich-text policy.
* **Fix:** Render CMS title/subtitle/description/button text as escaped React text and preserve formatting only through normal text wrapping/newlines where the component supports it.
* **How to avoid:** Do not use `dangerouslySetInnerHTML` for CMS fields unless a sanitizer, allowed-markup contract, and tests are introduced first.

### Rendering product Markdown as raw HTML

* **What happened:** Product Markdown markers were shown literally, while enabling raw HTML directly would have created an XSS path from database content.
* **Root cause:** The product description used escaped text plus `whitespace-pre-line`, with no Markdown parser or approved HTML policy.
* **Fix:** Use the established React Markdown/unified pipeline, an explicit allowed tag/attribute/protocol schema, `script`/`style` stripping, safe React link rendering, and adversarial server-render tests. Parse raw HTML only to support sanitized `<u>`.
* **How to avoid:** Never render product copy with arbitrary `dangerouslySetInnerHTML`, never trust CRM authorship as sanitization, and keep storefront/CRM preview schemas aligned.

### Capturing textarea refs in render-time toolbar descriptors

* **What happened:** The CRM editor passed local Windows lint but the Linux release gate's `react-hooks/refs` analysis rejected `toolbarActions.map(...)` because each descriptor stored a callback that closed over the textarea ref through `applyEdit`.
* **Root cause:** Ref-using event behavior was embedded in data consumed during render, so React's compiler-aware lint could not prove that the ref was accessed only after user interaction.
* **Fix:** Keep toolbar descriptors to an action id, label, visual, and active state; dispatch the id from `onClick` into the ref-using edit function.
* **How to avoid:** Arrays mapped during render must remain data-only when their behavior eventually accesses a ref. Run the same CI lint after editor changes, even if another local environment reports clean output.

### Calling array methods on unnormalized API data

* **What happened:** `ProductReviews` could crash at runtime with `Cannot read properties of undefined (reading 'length')` when the reviews response was missing or arrived as a legacy array/new paginated shape instead of the assumed Spring `Page.content` shape.
* **Root cause:** Render code read `reviewsPage.content` and then called `.length`/`.map` without first normalizing the response to a safe array.
* **Fix:** Normalize API data with `normalizePageResponse` or another explicit mapper before rendering; use safe derived arrays such as `reviewItems` for `.length`, `.map`, `.filter`, and `.reduce`.
* **How to avoid:** Components must never call `.length`, `.map`, `.filter`, or `.reduce` on API data before normalizing it to a safe default value. Paginated API responses must be normalized before rendering, especially when supporting both legacy array and current page shapes.

### Leaving scroll triggers measured against an old page height

* **What happened:** Reusing `HomeMotion` below the catalog grid would hide marketplaces/benefits until scrolled past their start, but after a filter shrinks the grid those sections move up while ScrollTrigger keeps the old start positions, so they could stay at opacity 0 (start beyond the new maximum scroll).
* **Root cause:** ScrollTrigger re-measures on window resize/load, not on DOM height changes, and the motion root stays mounted across same-route query navigations.
* **Fix:** `HomeMotion` observes `document.body` with a `ResizeObserver` and calls `ScrollTrigger.refresh()` after `HOME_MOTION.refreshDelay` (200ms); the observer is disconnected in the same matchMedia cleanup.
* **How to avoid:** Any hidden-until-scroll target below content whose height changes on the client (filters, pagination, streamed sections, lazy images without fixed boxes) must rely on that refresh; verify by changing filters/page and scrolling to the bottom.

### Over-animating public storefront controls

* **What happened:** Search/category/filter interactions can become jumpy or inconsistent when each component invents its own timing and transforms.
* **Root cause:** One-off transition classes and immediate hover state switches do not match the VYMPEL dropdown/search surface.
* **Fix:** Use `transition-vympel*` tokens, preserve stable panel dimensions, animate opacity/translate/radius subtly, and add small hover intent only where it prevents submenu flicker.
* **How to avoid:** Do not animate every element. Limit motion to interactive state changes and rely on the global `prefers-reduced-motion` override.

### Sorting unavailable products by raw stock quantity

* **What happened:** It is tempting to add `stockQuantity DESC` before selected sort to push stock-zero products down.
* **Root cause:** Raw stock quantity is not the same as an availability bucket; it reorders available products by quantity before price/newest/name sorting.
* **Fix:** Use a computed backend availability bucket (`ACTIVE` and `stockQuantity > 0`) before the selected sort, as implemented in `PublicProductQueryService`.
* **How to avoid:** For any public product list, keep ordering conceptually as `available_bucket ASC, selected_sort, id DESC`; never solve out-of-stock placement only in frontend.

### Importing GoodCard directly into server pages

* **What happened:** A server-rendered brand page imported `GoodCard` directly, and `next build` failed during page data collection with a React `createContext` runtime error.
* **Root cause:** `GoodCard` uses `use-intl` hooks and is normally consumed by client components such as catalog/carousel UI.
* **Fix:** Keep server-side data fetching in the page/screen, then pass products into a small client component such as `components/BrandPage/BrandProductsGrid` that renders `GoodCard`.
* **How to avoid:** When a shared component imports client hooks but lacks its own `"use client"` directive, do not import it directly into an async server screen; wrap it at the nearest interactive/client boundary.

### Dead public internal links or guessed catalog params

* **What happened:** Header/footer/home/banner/product/cart/favorites surfaces can drift into placeholder `"/"` links, old `/catalog/...` path links, or guessed filter values.
* **Root cause:** Link destinations were spread across components instead of using one route/query helper, and semantic links like men's watches need backend filter values, not display text.
* **Fix:** Use `src/config/routes.ts` helpers for internal public routes, contact links, marketplace links, product links, category links, and semantic catalog presets. Remove unavailable navigation items instead of pointing them at unrelated pages.
* **How to avoid:** Before adding a visible link or CTA, verify the real route/filter exists; category links must reset `page=1`, search links must clear category/filter params, and brand catalog filters must use the backend brand option value resolved from filter metadata.

### Silent or misleading local cart/favorite feedback

* **What happened:** Public product actions can appear successful even when localStorage writes fail, a product is unavailable, or an item is already in cart.
* **Root cause:** UI handlers treated storage helpers as fire-and-forget actions and duplicated toast copy directly inside components.
* **Fix:** Return explicit mutation statuses from `localProductStorage.ts`, branch on those statuses in product/cart/favorite handlers, and show localized feedback through `useProductActionToasts`.
* **How to avoid:** Never show success toasts or send analytics until a storage mutation reports success; unavailable and already-in-cart states need their own user-visible outcomes.

### Default Next fallback for localized public 404s

* **What happened:** Unknown localized storefront URLs could fall through to the framework's generic not-found presentation instead of the project-styled page.
* **Root cause:** A localized `not-found.tsx` alone may not cover every App Router unmatched route shape in this project.
* **Fix:** Keep a localized unknown-route fallback under `src/app/[locale]` that renders the shared `EmptyState` with localized 404 copy and route-helper actions.
* **How to avoid:** Verify unknown localized URLs directly after changing route structure, and keep not-found copy under `states.notFound`.

### CRM FormData requests sent as JSON

* **What happened:** The CRM fetch helper originally set `Content-Type: application/json` whenever a request had a body, which would break multipart image uploads by removing the browser-generated boundary.
* **Root cause:** JSON and multipart bodies were not distinguished in the shared CRM API client.
* **Fix:** Detect `body instanceof FormData` and let the browser set the multipart `Content-Type`; only stringify and label non-FormData bodies as JSON.
* **How to avoid:** For every CRM upload endpoint, use `FormData` through `crmApi` and never set a manual multipart `Content-Type`.

### CRM mutations failing silently

* **What happened:** Some CRM mutations updated inline state or showed inline errors only, so successful and failed backend writes did not have one consistent global feedback pattern.
* **Root cause:** There was no shared CRM notification surface or safe backend error helper.
* **Fix:** Add `NotificationProvider`, call `useNotifications` from mutation flows, and route errors through `getCrmErrorMessage`.
* **How to avoid:** Every new backend mutation in CRM must have a localized loading/disabled state plus success and error feedback.

### Rating aggregates including unmoderated reviews

* **What happened:** A naive product-rating query can count pending, rejected, or deleted submissions before moderation.
* **Root cause:** Visibility status was treated as a UI concern instead of part of the aggregate query.
* **Fix:** `ProductReviewRepository.findRatingSummaries` filters `ProductReviewStatus.APPROVED`, and public review reads use the same approved-only rule.
* **How to avoid:** Never calculate or display a product rating from an unfiltered review collection; keep the approved predicate in the repository/service contract and cover it with tests.

### Wide CRM tables widening the mobile page

* **What happened:** The review table had an intentional desktop `min-width`, but the surrounding CSS grid item kept its default intrinsic minimum and widened the entire 390px page.
* **Root cause:** `overflow-x: auto` on the table wrapper was not enough while `.crm-page` and `.crm-panel` still used `min-width: auto`.
* **Fix:** Keep `.crm-page` and `.crm-panel` at `min-width: 0`, cap `.crm-table-wrap` at `max-width: 100%`, and let only the table wrapper scroll.
* **How to avoid:** For every dense CRM table, verify `document.documentElement.scrollWidth === clientWidth` at a mobile viewport; internal table scrolling must never become body scrolling.

### CRM optional search nullable parameter inferred as bytea

* **What happened:** CRM product search generated PostgreSQL `ERROR: function lower(bytea) does not exist` from a JPQL query that mixed `:search is null` with `lower(... like concat('%', :search, '%'))`.
* **Root cause:** The searchable columns were text (`product.model`, `product.sku`, `product_i18n.name`), but the nullable query parameter let PostgreSQL infer an ambiguous parameter type.
* **Fix:** Normalize search in `ProductServiceImpl.getAllForCrm`; call `findAll(pageable)` for null/blank search and call `searchForCrm(search, pageable)` only for nonblank text. Remove the nullable parameter branch from the JPQL search query.
* **How to avoid:** Do not call `lower()` on ambiguous nullable parameters or non-text columns; split blank and nonblank search paths or cast/bind text safely.

### CRM characteristic selects showing raw enum codes

* **What happened:** CRM product create/edit selects displayed raw values such as `MECHANICAL`, `MEN`, `MINERAL`, and `SWAROVSKI`.
* **Root cause:** `CrmReferenceService` was returning each dictionary `code` as the option `name`, so the frontend rendered the raw backend identifier.
* **Fix:** Resolve feature names through the existing `*_i18n` repositories with Russian `Language.RU`; keep `code` in the response separately, and keep frontend fallback labels in `messages.ru.products.characteristicLabels`.
* **How to avoid:** Never set CRM reference option `name` to `code` unless the code is already the intended display text. Selects should submit IDs and display localized/readable names.

### User-management without backend admin enforcement

* **What happened:** CRM can hide user-management navigation from non-admins, but hidden links alone would not secure endpoints.
* **Root cause:** Client routing is not authorization.
* **Fix:** Protect `/api/crm/users` and `/api/crm/users/**` with `ADMIN` in `SecurityConfig` and `@PreAuthorize("hasRole('ADMIN')")`.
* **How to avoid:** Every user-management create/edit/role/status endpoint must be admin-only on the backend, validated, and audit logged.

### Disabled users still authenticating with existing tokens

* **What happened:** The existing JWT flow trusted token claims and did not check `users.enabled`, so a blocked user could keep using a still-valid access token.
* **Root cause:** Stateless JWT validation did not consult current user access status.
* **Fix:** `AuthServiceImpl.login` rejects disabled users and `JwtAuthFilter` rejects tokens for missing or disabled users.
* **How to avoid:** When adding account blocking, check both login and token authentication paths.

### Locale value drift

* **What happened:** The frontend locale enum uses `kz`, while backend `Language.KZ` stores `kk` and database language checks use `kk`.
* **Root cause:** Locale values are manually duplicated across frontend, backend, and migrations.
* **Fix:** Before locale-related changes, decide whether the API should continue accepting both `kz` and `kk`, and keep persisted language values aligned with database checks.
* **How to avoid:** Treat locale values as an API contract and update both sides together.

### Hardcoded local secrets and service config

* **What happened:** The base `application.yml` historically contained usable local database, JWT, MinIO, and origin fallbacks, so a non-local process could start insecurely.
* **Root cause:** Developer convenience and deployment configuration shared one default profile, with no early environment audit.
* **Fix:** Move usable values to explicit local/test profiles, keep placeholder-only `.env.example` files, and fail non-local startup before bean creation when configuration is blank/weak/placeholder/local/insecure.
* **How to avoid:** Never restore a usable secret/service fallback in base config or exempt production by combining it with `local`; document and test every new sensitive property in the startup validator.

### Trusting forwarding headers from every peer

* **What happened:** A client-controlled forwarding address can create arbitrary source buckets when applications read `X-Forwarded-For` without checking the direct peer.
* **Root cause:** Forwarded headers were treated as identity rather than untrusted input supplied through a specific ingress boundary.
* **Fix:** `ClientAddressResolver` accepts a bounded chain only from configured numeric proxy CIDRs and otherwise uses the direct peer.
* **How to avoid:** Never read `X-Real-IP`, `Forwarded`, or `X-Forwarded-For` ad hoc in controllers/services; update and test the one resolver and deployment CIDR allow-list.

### Per-instance production rate limits

* **What happened:** A memory-only counter would multiply effective capacity by instance count and reset independently during deploys.
* **Root cause:** Local implementation simplicity does not provide shared atomic production semantics.
* **Fix:** Non-local startup requires Redis and `RedisRateLimitStore` uses one atomic Lua increment/expiry operation; memory state is capped and profile-restricted.
* **How to avoid:** Do not describe local counters as global, add unbounded identity maps, or add non-atomic Redis get-then-set logic.

### Limiting after persistence or automatically retrying 429 writes

* **What happened:** A limiter placed after controller/service work still consumes database resources, while automatic client retries amplify abuse and can duplicate mutations.
* **Root cause:** Throttling was treated as display-only error handling instead of an admission-control boundary.
* **Fix:** Source/global checks run in the early filter; account/contact/content checks run after semantic validation but before repositories; clients preserve input and wait for the server cooldown without auto retry.
* **How to avoid:** Tests must verify no filter chain/repository call after rejection and must assert a single user-initiated request per write attempt.

### Acknowledging malformed analytics as a duplicate

* **What happened:** Deduplication could return `tracked=false` before analytics metadata validation, so a malformed repeated event could be acknowledged as if it were valid.
* **Root cause:** Validation and normalization ran after the duplicate admission check.
* **Fix:** Parse the event type and validate/sanitize metadata before product lookup, deduplication, or persistence; reuse the sanitized map for the saved entity.
* **How to avoid:** Assert malformed duplicate-shaped requests fail validation and make zero product, limiter-dedup, and repository calls.

### Clearing CRM access state when refresh is throttled

* **What happened:** A refresh response such as 429 cleared a still-valid access token and emitted a session-expired event.
* **Root cause:** The refresh catch path treated every transport/API failure as authentication invalidation.
* **Fix:** Clear the client session only when refresh returns 401; preserve access state for 429, network failures, and 5xx so the caller receives the actionable failure.
* **How to avoid:** Test refresh 401 and refresh 429 separately, including stored token and session-expired event counts.

### Raw or high-cardinality limiter telemetry

* **What happened:** Logging raw IP/email/contact/key material or attaching it to metric tags would create a privacy leak and unbounded telemetry cardinality.
* **Root cause:** Diagnostic detail was confused with safe operational visibility.
* **Fix:** HMAC identities stay inside the store key, logs expose only configured policy/outcome/correlation with sampled aggregate counts, and metric tags are bounded policy/event enums.
* **How to avoid:** Never log limiter identities/keys or add request/account/source values as metric labels.

### Assuming frontend tests exist

* **What happened:** Earlier sessions assumed either that no frontend tests existed or that a conventional test command existed without checking each app.
* **Root cause:** The public and CRM apps have independent scripts and test inventories.
* **Fix:** Both apps now have finite Vitest commands; public also has typecheck and production-status scripts. Read each `package.json` and report exact file/test counts.
* **How to avoid:** Never infer test availability from framework conventions or from the sibling app.

### Assuming new app dependencies are installed

* **What happened:** The new `vympel_crm` app initially could not run `npm run lint` because it had its own `package.json` but no `node_modules`.
* **Root cause:** The repository has sibling apps, not a workspace with shared dependencies.
* **Fix:** Run `cd vympel_crm && npm install` for CRM before CRM lint/build.
* **How to avoid:** Treat every sibling frontend app as independently installed unless a workspace tool is added.

### Assuming Spring Boot 4 has a com.fasterxml ObjectMapper bean

* **What happened:** Injecting `com.fasterxml.jackson.databind.ObjectMapper` into `CrmActivityService` failed the Spring context test.
* **Root cause:** This Spring Boot 4 setup did not expose that bean type.
* **Fix:** Keep CRM activity metadata serialization local/simple unless a project-approved JSON mapper bean is introduced.
* **How to avoid:** Run backend context tests after adding service constructor dependencies and prefer existing project beans.

### Raw UI text and raw token drift

* **What happened:** Product page components previously contained hardcoded Russian strings, raw aria labels, `text-[...]` sizes, placeholder arbitrary sizes, and raw hex colors.
* **Root cause:** Figma values were implemented directly inside TSX instead of being promoted into locale files and global tokens.
* **Fix:** Move user-facing text to `src/messages/*.json`, render it with `next-intl`, add reusable values to `globals.css` / `TextVariants`, and use `Text`/`Heading`.
* **How to avoid:** For every touched component, run a focused `rg` check for Cyrillic UI strings, raw hex values, `text-[...]`, and `placeholder:text-[...]`.

### Product spec country from wrong field

* **What happened:** Product spec rows can be tempted to display `product.brand.name` as the country because both are available in the product page data flow.
* **Root cause:** The frontend brand type mirror was missing the backend `country` list even though `BrandResponse` exposes it.
* **Fix:** Mirror the backend brand contract with `IProductBrand.country?: string[] | null` and render the localized country row from `product.brand?.country`, joined safely after filtering empty values.
* **How to avoid:** When a product spec value looks like reference data, verify the backend DTO before reusing a visually similar field.

### Filtering brand country as a product field

* **What happened:** Country-like filter names can look like product characteristics, but brand/manufacturer country is stored on the brand relation, not on `product`.
* **Root cause:** Product, brand, and detail characteristics are all exposed as catalog filters, so it is easy to route every filter key through `Product`.
* **Fix:** Brand/manufacturer country belongs to Brand, not Product. Product country filters must join through `Product -> Brand -> brand_country -> Country`; expose it in public catalog metadata as one `country` filter labeled `Страна`, and do not add duplicate public filters such as `Страна` plus `Страна бренда`. Removed country aliases such as `brandCountry` must be cleaned from frontend URLs and ignored by backend request parsing.
* **How to avoid:** Before adding a country filter or CRM country field, inspect whether the country is a brand/manufacturer attribute or an existing product-detail attribute such as `interior_clock_details.production_country_id`.

### Treating wristwatch details as product fields

* **What happened:** Wristwatch detail filters can show zero counts or fail to filter when metadata is built from dictionary tables or assumed `Product` fields instead of the actual detail rows in the selected category scope.
* **Root cause:** Wristwatch characteristics such as mechanism, gender, case material, strap material, glass type, stone inlay, and case size are owned by `watch_details`, connected to products by `watch_details.product_id`.
* **Fix:** Generate public wristwatch filter options from distinct values in `watch_details`, calculate counts through `Product -> watch_details`, and apply selected detail filters through `EXISTS`/joins against `watch_details`.
* **How to avoid:** Never add wristwatch characteristic filters as direct `Product` paths like `root.get("mechanism")`; always start from the real `WatchDetail` entity/table.

### Treating filter metadata as active filters

* **What happened:** Catalog product loading can collapse when backend/frontend logic treats every available metadata key as an active product filter.
* **Root cause:** Metadata is for rendering options, but product-listing queries should only use values explicitly selected by the user.
* **Fix:** Normalize query params in `ProductPublicController`, `ProductCatalogService`, and frontend `catalogFilterParams.ts`; ignore empty arrays, blank strings, null/undefined placeholders, and missing keys before building specifications or request URLs.
* **How to avoid:** Never loop metadata into product filtering. Only selected, parsed values should create base product, country, `watch_details`, or `interior_clock_details` predicates.

### Windows shell codepage corrupting locale JSON

* **What happened:** Adding Cyrillic/Kazakh strings through a PowerShell heredoc into `node` can write `????` into `src/messages/*.json` because the shell codepage mangles non-ASCII source text before Node sees it.
* **Root cause:** The JSON files are UTF-8, but literal non-ASCII text embedded in a shell command can be transcoded by the Windows console layer.
* **Fix:** Prefer `apply_patch` for locale JSON edits. If a structured script is unavoidable, use Unicode escape sequences in the script source and validate with `node -e` by reading the JSON values.
* **How to avoid:** After editing RU/KZ messages, run a quick JSON/value check instead of trusting PowerShell `Get-Content` output, which can also show existing mojibake.

### Connect banner heading clipping on mobile

* **What happened:** The exact 60px desktop heading can clip or overflow on 390px screens because the longest Russian word is wider than the tokenized content area.
* **Root cause:** Grid/flex children need `min-w-0` and responsive typography to let text fit inside the banner while preserving the desktop Figma size.
* **Fix:** Keep desktop heading at `text-5xl`/60px, use existing `text-4xl` on the narrow mobile layout, and keep `min-w-0`, `break-words`, and `whitespace-pre-line` on the heading.
* **How to avoid:** Browser-check both desktop and mobile after contact-banner changes; verify no horizontal overflow and that heading/side copy right edges stay within the section.

### Assuming root-level workspace commands

* **What happened:** Frontend and backend are separate sibling apps with no root package manager or workspace tool.
* **Root cause:** The repository is not configured as a monorepo workspace.
* **Fix:** Run commands from `vympel_front` or `vympel_back` explicitly.
* **How to avoid:** Do not run npm or Gradle commands from the repo root unless a root-level script is added later.

### Using dev servers or watch commands as final checks

* **What happened:** An interrupted responsive QA pass left a local `next start -p 3100` Node process listening on port 3100, making the run appear stuck or extremely long.
* **Root cause:** Long-lived server commands and readiness probes were treated like ordinary verification commands.
* **Fix:** Stop the specific leftover process/port when it belongs to the interrupted check, then use bounded checks such as `npm run lint` and `npm run build`. If a PowerShell `Start-Process` attempt fails because the environment contains duplicate `Path`/`PATH` keys, do not keep retrying launch variants during a finite-check task.
* **How to avoid:** Do not use `npm run dev`, `next dev`, `next start`, `Start-Process` server probes, Vite watch, Jest watch, or other long-lived servers/watchers as final verification checks unless the user explicitly requested a bounded managed render check.

### Restarting interrupted Codex work from scratch

* **What happened:** Broad UI tasks can span many files, and restarting after interruption risks overwriting already completed responsive work or user changes.
* **Root cause:** Continuing from memory without inspecting the current diff and changed files.
* **Fix:** First inspect `git status`/`git diff` in the actual app worktree, identify completed/incomplete/risky pieces, and continue only unfinished work. If Git metadata is unavailable in the workspace, inspect the task-relevant changed files and generated finite-build output directly instead of pretending a diff was available.
* **How to avoid:** For interrupted runs, write a short recovery plan before coding and never revert unrelated changes.

### Fake CRM price or stock defaults

* **What happened:** CRM price/stock inputs can appear correct while actually showing fallback values if local input state or DTO mapping does not use the fetched backend product fields.
* **Root cause:** Numeric inputs make it tempting to default missing values to `0`, and stale controlled state can survive after product data changes.
* **Fix:** Use backend `ProductResponse.price` / `stockQuantity` directly from canonical `product.price` / `product.stock_quantity`, explicitly map entity price from `BigDecimal`, render missing values empty, and replace/resync the row from mutation responses before refetching the list.
* **How to avoid:** Never show hardcoded prices or fallback stock in CRM product tables; after a quick mutation, update the row from the returned product and refetch the product list.

### Nullable date filter in analytics query

* **What happened:** CRM analytics failed in PostgreSQL with `could not determine data type of parameter $2` when the optional period date was absent.
* **Root cause:** The aggregate query used a nullable timestamp parameter inside a join predicate: `:since is null or e.createdAt >= :since`.
* **Fix:** Split the repository into an all-time aggregate query without `:since` and a dated aggregate query with `e.createdAt >= :since`; branch in `ProductAnalyticsService` before calling the repository.
* **How to avoid:** Optional date filters should be applied by service branching, criteria/specification building, or explicit typed casts, not ambiguous nullable SQL parameters.

### Product recommendations exposing empty or failure UI

* **What happened:** The product page requested only the current category, removed the current product, and rendered visible empty/error states. Rare categories and accessories therefore showed forbidden "no similar products" copy.
* **Root cause:** Recommendations were composed from the generic catalog in the frontend instead of a backend-owned staged algorithm.
* **Fix:** Implement a bounded, deduplicated, locale-aware multi-stage recommendation endpoint. Render the section only when at least one item exists; silently omit it for catalog-wide exhaustion, timeout, or failure.
* **How to avoid:** Treat recommendation fallback and silent terminal behavior as an API/UI contract with backend, frontend, and E2E tests for rare categories and a one-product catalog.

### Clearing a valid CRM session on HTTP 403

* **What happened:** A correctly forbidden ADMIN-only request made by a MANAGER clears the entire CRM session.
* **Root cause:** The shared client handles 401 authentication failure and 403 authorization denial identically.
* **Fix:** Implemented in Step 3: clear or refresh only on 401/verified token failure. Preserve the session and dispatch localized forbidden feedback on 403; admin-only navigation and direct routes share tested permission helpers.
* **How to avoid:** Test 401 and 403 separately for every shared auth client; never infer token invalidity from a role denial.

### Issuing refresh tokens without a refresh lifecycle

* **What happened:** The backend returned a 14-day refresh token in JSON, the CRM stored it in `sessionStorage`, but no refresh, rotation, revocation, reuse-detection, or server logout path existed.
* **Root cause:** Token issuance was treated as complete authentication rather than a stateful credential lifecycle with storage and replay threats.
* **Fix:** CRM refresh is now cookie-only and inaccessible to JavaScript; server-side hashed sessions rotate on use, revoke families on replay, revoke on role/status changes, and expire through retention cleanup. The client has one single-flight refresh and one retry.
* **How to avoid:** A refresh credential is not complete until issuance, storage, CSRF protection, consumption, concurrency, rotation, replay, logout, role/status invalidation, cleanup, and finite tests are designed together.

### Retrying refresh recursively or once per failing request

* **What happened:** A naive interceptor design could send one refresh per simultaneous 401 or re-enter itself when `/refresh` also returns 401.
* **Root cause:** Refresh was modeled as an ordinary authenticated API request with no shared in-flight state or retry bound.
* **Fix:** `refreshPromise` is module-scoped; all concurrent 401 callers await it, refresh/login/logout bypass retry, and each original request retries exactly once.
* **How to avoid:** Test concurrent 401s, refresh 401, retried-request 401, and network failure with exact request counts.

### Using validation/persistence exceptions for expected not-found flow

* **What happened:** Missing products returned 400 and unknown categories could return 500.
* **Root cause:** Services throw `IllegalArgumentException` or JPA `EntityNotFoundException`, while the global handler maps them to validation or database-failure statuses.
* **Fix:** Missing product/category/brand/review/request/user/CMS and reference lookups now use `ResourceNotFoundException`, mapped to a safe 404 envelope with request ID and INFO logging. Persistence and unexpected failures remain 500/ERROR.
* **How to avoid:** Keep 400 validation, 401 authentication, 403 authorization, 404 absence, and 500 unexpected-failure semantics distinct in handler/service tests; never globally remap `IllegalArgumentException` to 404.

### Rendering localized 404 content after streaming starts

* **What happened:** Unknown paths and missing product/category/brand pages rendered localized not-found content but returned HTTP 200.
* **Root cause:** The locale-wide `loading.tsx` created a streaming boundary and dynamic screens decided absence only after descendant async work, after the response could be committed.
* **Fix:** Remove the locale-wide loading boundary, resolve existence in each route owner, and call `notFound()` only for a confirmed absence before rendering descendants.
* **How to avoid:** Production-server tests must assert both HTTP status and localized body content for ru/kz/en, valid pages, and a simulated temporary backend 500 that must not become 404.

### Uploading CMS media without an ownership or cleanup lifecycle

* **What happened:** CMS block replacement/deletion left unreferenced media rows and objects; 7 orphan rows were found in the audited database.
* **Root cause:** Upload exists, but reference-aware deletion and garbage collection do not.
* **Fix:** The reusable-media model now queries every desktop/mobile locale slot, normalizes all FKs to `SET NULL`, marks detachments after commit, provides ADMIN reference/dry-run/cleanup endpoints, and uses locked grace/retry lifecycle state with storage-first deletion. The Step 5 dry run found 5 currently eligible candidates among 24 rows; it intentionally deleted none because object/public/CRM proof was unavailable.
* **How to avoid:** Design create/replace/delete/rollback/GC together for every storage-backed feature. Never delete a row referenced in any slot, bypass grace, garbage-collect `PUBLIC_PATH`, or remove the DB row before object deletion succeeds.

### Assigning final ordered positions in one flush

* **What happened:** Directly swapping final product-media or CMS sort values can violate a unique constraint before every row reaches its final value.
* **Root cause:** SQL updates are checked row by row even when the final set would be unique.
* **Fix:** Serialize on the owning product/page, clear dependent main flags when needed, flush collision-free temporary values, then flush canonical final positions.
* **How to avoid:** Treat ordered collections as one owner-scoped transaction and test simultaneous reorder requests against PostgreSQL.

### Calling public CMS revalidation directly inside the content transaction

* **What happened:** A cache HTTP failure could be confused with save failure, and a process crash between commit and an after-the-fact call could lose immediate freshness.
* **Root cause:** Content persistence and a remote HTTP side effect do not share an atomic transaction.
* **Fix:** Persist a deduplicated page-key outbox job with the CMS mutation, deliver after commit, retry transient failures durably, and return separate `contentSaved` and cache-refresh status fields. Authenticate fixed allow-listed payloads with timestamped HMAC; never accept arbitrary paths/tags.
* **How to avoid:** Treat revalidation as an idempotent durable side effect. Keep 30-second ISR as a safety net, require deployment secrets/URL, and show pending/not-configured/permanent outcomes as localized partial-success warnings.

## Testing Patterns

### Warm-image investigations require request-set and document-timing evidence

* A cold DOM can already contain lazy images that never become cold network requests. Priming only the frozen request set does not warm those undiscovered URLs. In the accepted ten-reference data, primed URLs had zero completed warm network transfers, while offscreen legacy product cards caused most additional warm bytes. Record DOM presence, network discovery, cache/304/body/partial outcomes, initial/final priority, clipped visibility and element/LCP timelines separately.
* A browser's effective connection classification can alter native-lazy discovery without changing bandwidth throttling. Separate read-only 4G/3G controls on the same live state reproduced 5 versus 13 image requests for product 56 and 8 versus 16 for KZ product 46. Historical effectiveType was not captured, so do not retroactively assert it caused every old difference. Keep diagnostic treatments separate from matched release measurements.
* Compare document TTFB before changing image priority. Cached High-priority LCP images can still appear late because HTML arrives late. Document TTFB includes network/server time; it does not isolate a particular backend fetch. In the inspected normal desktop warm cohort, image load-to-render median stayed near 40 ms while document TTFB increased.
* A strict `cold cacheHits === 0` gate can falsely reject a long autoplay observation: an image downloaded earlier in the same cold navigation can legitimately be reused from cache when its slide returns. Preserve the failure and distinguish it from cache present before navigation. The separate diagnostic v2 admits reuse only after a distinct same-URL HTTP200 network completion in that same frozen navigation; missing, failed or later first responses still reject. Four record controls passed. The accepted benchmark source was **not** patched; future adoption needs review and a fresh complete protocol.
* Public product image DTO `id` maps to the media row, allowing a read-only public owner review. Public galleries/CMS cannot prove absence of private or unpublished references. Existing local cwebp 1.6.0 artifacts may inform explicit estimates, but cannot substitute for exact deployed 1.2.2 manifest output. No encoding or live authorization follows from a shortlist. [Evidence and proposals](tasks/warm-investigation-2026-11-05/REPORT.md)

### Reproducible real-data pagination stand

* **When to use:** User explicitly requests a persistent local demo and end-to-end proof of database pagination/search.
* **How:** Use `scripts/pagination-stand/stand.ps1` and its README. Never source deployment env files. Bind DB/backend/frontend to dedicated loopback ports, migrate only the marked disposable DB, and resolve reference IDs from migrated codes. Seed via guarded SKU upserts outside production Liquibase; assert IDs, counts, translations and categories, then traverse every API/browser page. Reapply seed and compare snapshots to prove idempotence. Compare ordering membership for every explicit sort.
* **Why:** Fixture HTTP mocks cannot prove database filtering/ranking. Keep the full regression suite on its separate disposable `pagination_test` database (55439) so its fixtures cannot alter the delivered 100-product demo (55440).
* **Search gotcha:** A phrase containing Vympel also matches every `VYMPEL-PAG-DEMO-*` SKU under existing token matching. Use `Orion Atlas` (26 matches) to discriminate exact/model/prefix/contains ranking, and separately test exact SKU. Do not change matching to accommodate test data. Explicit sorting remains availability-first, so assert price/date monotonicity separately in each availability group.
* **Windows/Next gotchas:** Build a source copy without `.env` or the user's AGENTS/CLAUDE files. A node_modules junction outside Turbopack's inferred filesystem root fails; adjust only the disposable config root to encompass both. Use the generated standalone server with copied public/static assets. In Windows PowerShell 5, native stderr under ErrorAction Stop can abort on ordinary build diagnostics; collect output and test the native exit code explicitly. Print status as strings/JSON before `exit` to avoid deferred formatter output being lost. Launch pg_ctl with separate redirected handles: PostgreSQL children can otherwise keep the caller output pipeline open after the script exits. Verify pg_isready because PowerShell can expose a null process ExitCode after WaitForExit.
* **Frontend-only changes:** Use `stand.ps1 RefreshFrontend` to build beside the running copy and switch only Node after a successful build; keep the database/backend and existing products untouched. Use `verify.mjs --skip-seed` plus a separate `PAGINATION_EVIDENCE_DIR` for read-only UI regression evidence. After browser reload, allow network/hydration to settle before immediately exercising Back/Forward; an SSR-selected marker alone is not proof that client history handlers are ready. Use a fresh browser page for exact history.length deltas: Chromium caps long-session history at 50 entries.
* **Process safety:** Record PID + creation time + owned command-line directory. Verify these before stopping Java/Node; stop PostgreSQL only through the marked data directory. Restart was exercised with data preserved. Leave the stand alive only when the user requests it; ordinary tests remain finite. Shared installed dependencies mean dependency updates require rebuilding/restarting the stand.
* **Evidence/limits:** `local-stand/REPORT.md` records real DB/API/browser proof at 320/390/768/1024/1440 and all locales. Browser navigation can cancel product prefetch RSC streams, producing Next server "destination stream closed early" diagnostics; navigated product pages returned 200 and no pageerror occurred. Do not describe that as a clean server log. Docker unavailable means 21 container cases skipped plus one intentional external-database case; PG18 does not establish PG16 parity. Next critical/Zod high audit objects remain identical to saved main baseline.


* Pagination/search evidence (2026-10-24): `docs/tasks/catalog-brand-pagination-search-order/REPORT.md`; 227 storefront tests; browser checks at 320/390/768/1024/1440 verify a single active item, unique numeric links, 44px targets, no document overflow, page contents, history/reload, keyboard activation and sort/reset. Optional finite browser gate: `PAGINATION_BROWSER=true` with `PLAYWRIGHT_MODULE` pointing to an installed Playwright entry, then `npm run test:production-status`. Browser traffic is intercepted to the same disposable API fixture as SSR.
* `CatalogSearchOrderingIntegrationTest` executes actual PostgreSQL Criteria ranking and counts, multi-locale names, expensive unavailable exact matches, stable disjoint pages, explicit sorts and unchanged match sets. Measure SQL count at the ID-query boundary (ID select + count = 2) rather than comparing whole-request cold/warm category contexts. Full suite on disposable PostgreSQL 18: 329 passed, 22 skipped because Docker was unavailable (21) or external database rehearsal disabled (1). No live database was used.
* Ark 5.39.3 added 46,411 raw static JS bytes in the same production build environment (1,324,705 -> 1,371,116); the existing 1.65 MiB budget was unchanged. Audit against an untouched main lockfile confirmed identical pre-existing Next critical and Zod high findings; a successful feature gate is not a clean dependency audit.

* Catalog improvements: `CatalogImprovementsIntegrationTest` uses disposable fixtures, all 15 creatable reference paths, 20 detail-column dependency cases plus feature joins, database discount bounds, media ownership, audit persistence and CMS revalidation. `CrmAuthLifecycleIntegrationTest` checks real HTTP validation and preserved RBAC. Enable `app.cms.public-revalidate.enabled=true` in the transaction-scoped banner test to verify actual queue insertion; default test profile intentionally disables it.
* Final release verification on 2026-10-17 used Java 17, a dedicated disposable PostgreSQL 16 loopback database and working Docker/Testcontainers. The full suite discovers 345 tests: 344 pass, only `Step7ExternalDatabaseRehearsalTest` skips because no real external database is authorized. `ProductDiscountMigrationTest` adds prior-schema/populated-data/checksum/bounds/idempotence proof. Liquibase changes JDBC auto-commit mode; restore it before independent expected constraint failures or later assertions will only see an aborted transaction. Do not report skipped tests as passed.
* Git Bash runs the finite `deployment/rehearsals/published-manifest-contract.sh` and `liquibase-history-compatibility.sh` on Windows. The first consumes the newly appended Liquibase boundary.
* CRM total JS measured 1.514896 MiB after the coordinated controls; the narrow total budget is now 1.53 MiB (previous documented baseline 1.494857 MiB / 1.51 MiB). The final release pass also updates security-blocking dependencies; final builds still pass these same limits. Re-measure before relying on this observation.
* On this machine, the locked unrelated D: BitLocker volume prevents sandbox/CUA/Node REPL initialization. Approved PowerShell shell execution works. For this task, a fresh headless Edge profile plus local CDP allowed bounded production-build screenshots without accessing personal browser state. Python edits must use `python -X utf8` and explicit UTF-8 file reads/writes; preserve original line endings on untouched files.

* **How to verify supported catalog-domain changes:** Run the full Java suite including `SupportedCatalogMigrationTest`, `SupportedCatalogDomainServiceTest`, `InteriorClockDetailServiceImplTest`, and `ProductBulkCreationServiceTest`; run both frontend typecheck/lint/Vitest/build gates; then rehearse old backend -> representative aliases/unsupported graph -> new backend -> second startup on disposable PostgreSQL 16. Browser-check exact EN/RU/KZ filters, linked brand/country availability, CRM create/edit/bulk read-only derivation, and API rejection of unsupported/mismatched individual and bulk payloads.

* **How to run all tests:** No single full-project test command is configured; run backend tests with `cd vympel_back && .\gradlew.bat test`, public frontend tests with `cd vympel_front && npm run test`, and CRM tests with `cd vympel_crm && npm test`.
* **How to run frontend tests:** `cd vympel_front && npm run test` and `cd vympel_crm && npm test` run finite Vitest suites.
* **How to verify product Markdown:** Run storefront `npm run test -- src/components/ProductPage/ProductDescription/index.test.tsx`; run CRM `npm run test -- src/shared/markdown/editorTransforms.test.ts src/features/products/ProductForm.test.ts`; then run both full lint/typecheck/test/build gates, full plus production-only npm audits, and clean pinned-Linux Docker dependency-stage builds.
* **How to verify real public 404 responses:** Run `cd vympel_front && npm run build`, then `npm run test:production-status`. The finite script owns ephemeral mock/Next processes, asserts status and rendered content for valid and missing routes in ru/kz/en, checks a temporary backend 500 is not converted to 404, and verifies both ports close during cleanup.
* **How to verify storefront accessibility/SEO changes:** From `vympel_front`, run `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:security`, an indexing-enabled production `npm run build`, `npm run test:production-status`, `npm run test:budgets:ci`, and `npm run test:sharp-security`. The production-status matrix verifies RU/KZ/EN rendered HTML, route-specific title/description, favicon 200/ICO, product marketplace-anchor absence, the named 28px summary spacing token, clean catalog/product links, legacy redirects, self-canonical/hreflang, matching OG/Twitter, private noindex behavior, missing/out-of-range 404, and transient failure as non-404. For bounded browser checks, hold the script with `BROWSER_VERIFY_HOLD=true`, use Chromium/axe at 320/375/768/1023/1280, test keyboard/Escape/focus return/modal trapping/tabs/autoplay/reduced motion, then stop the exact process. Axe `incomplete` results are limitations, not passes.
* **How to verify CMS changes:** Run backend tests with `cd vympel_back && .\gradlew.bat test`, public test/lint/typecheck/build, and CRM test/lint/build. `CmsMediaCleanupTransactionServiceTest` covers references, grace, retry, object-then-row success, and stale claims; `RefreshSessionMigrationTest` covers all six slots; `CmsMediaDryRunIntegrationTest` proves a configured-DB dry run does not change row count. Public signature/allow-list/targets and CRM partial-success mapping have Vitest coverage. A bounded production Next probe should assert 200/401/409 and close its exact port. Browser-check authenticated `/cms` only when a managed stack exists; never delete dry-run candidates merely to make a test pass.
* **How to verify About Instagram CMS:** Run `InstagramPostUrlPolicyTest` and `CmsServiceImplTest`, storefront `instagramPostUrl` / `aboutInstagramPosts` / accessibility-regression tests, CRM `instagramPostUrl.test.ts`, and the full three-app gates. Against an isolated local stack, perform create -> unsafe update rejection -> valid update -> reorder -> publish/public read -> unpublish/public read -> delete, reuse an existing media row where possible, and delete the disposable block in `finally`. Browser-check desktop/mobile About cards, swipe/dots, lazy images, new-tab attributes for CMS links, no old text pill, and exact four-card fallback when CMS has zero posts.
* **How to verify carousel autoplay policy:** Search the complete storefront carousel inventory and assert only `HomePage/bannerCarousel/autoplay.ts` imports Embla Autoplay. Browser-check automatic slide advance, no Play/Pause control, whole-carousel hover pause for longer than the 5-second delay, mouseleave resume, arrow/dot/manual drag followed by resumed autoplay, touch drag recovery, keyboard-focus pause, pointer-click focus followed by leave, and reduced-motion suppression. About, Brands, product rails/recommendations, and gallery must remain manual. Run the lifecycle unit suite to cover reInit-during-drag, visibility restoration, instance isolation, listener removal, animation-frame cancellation, and final plugin stop.
* **How to verify Step 7 DB integrity:** Run `STEP_7_DATABASE_PREFLIGHT.sql`, the full Java suite, and the PostgreSQL 16 `RefreshSessionMigrationTest`. Before live migration, restore a current dump to a disposable database and opt in `Step7ExternalDatabaseRehearsalTest` with its three `STEP7_REHEARSAL_*` environment variables; force execution because the target URL is external state. Verify live changelog/lock/constraints/invariant counts afterward.
* **How to verify audit/security/optimization passes:** Use finite checks only: backend `.\gradlew.bat test` with Java 17, public `npm run lint` and `npm run build`, and CRM `npm run lint` and `npm run build`. Do not use `dev`, `start`, or watch commands as final verification.
* **How to verify server logging:** Run `cd vympel_back && .\gradlew.bat test`; the context test validates `logback-spring.xml`, and focused tests validate request ID reuse/generation, response headers, MDC cleanup, safe error payloads, masking, and dedicated security/CRM logger calls. Confirm all four current files exist under `APP_LOG_DIR`, grep generated logs for injected test secrets, and inspect the XML for daily+size rolling, retention, and total-size caps. Do not start a long-running server as the final logging check.
* **How to verify public responsive work safely:** Use bounded commands such as `cd vympel_front && npm run lint` and `cd vympel_front && npm run build`; do not use dev servers, `next start`, or watch commands as final checks. Responsive source/render review must include very small widths such as 320px.
* **How to verify shared search changes safely:** Run `cd vympel_front && npm run lint`, `npm run typecheck`, and `npm run build`. Use only a bounded managed production preview when explicit responsive browser measurements are required, stop the process afterward, and never treat `dev`, `start`, or watch commands as final verification.
* **How to run backend tests:** `cd vympel_back && .\gradlew.bat test`.
* **How to verify Kaspi import:** Run backend `KaspiUrlGuardTest`, `KaspiProductParserTest`, `KaspiCharacteristicMapperTest`, `KaspiProductImportServiceTest`, `SecureKaspiPageFetcherTest`, `CrmProductControllerKaspiTest`, `WatchProductCharacteristicsMigrationContractTest`, `CrmReferenceMutationServiceTest`, `WatchDetailServiceImplTest`, `MigrationVerificationRunnerTest`, `LiquibaseChangeBoundaryTest`, `MarketplaceUrlPolicyTest`, and `RateLimitFilterTest`; then run the full backend suite and `bootJar`. Run CRM `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`, including sanitizer-shaped preview text, creatable-reference success/cancel/double-submit/conflict paths, category isolation, and failed/repeated imports. Run storefront specs tests plus its full gates. Build the local stack and verify the guarded migration against PostgreSQL. In a real authenticated browser, import an actual Kaspi product and confirm both aggregate fields and live leaf pairs (`Функции: хронограф`, `Отображение даты: число`) map; Apply must select the corresponding features while unknown/negative values remain unresolved. Verify only the modal body scrolls, header/footer remain visible, horizontal overflow is zero, created reference options auto-select without reload, save/reopen preserves all fields, and the public product page shows populated values while omitting empty ones.
* **How to verify Wildberries import:** Run backend `WildberriesUrlGuardTest`, `SecureWildberriesProductFetcherTest`, `WildberriesProductParserTest`, `WildberriesCharacteristicMapperTest`, `WildberriesProductImportServiceTest`, `CrmProductControllerWildberriesTest`, `CrmProductControllerKaspiTest`, `WildberriesProductSourceLinksMigrationContractTest`, `KaspiCharacteristicMapperTest`, and `MarketplaceUrlPolicyTest`, then the complete Java 17 suite and `bootJar`. Run every CRM test containing Wildberries coverage, then `npm test -- --run`, `npm run lint`, `npm run typecheck`, and `npm run build`. Keep automated payloads in sanitized fixtures; any real-card probe must be a temporary, read-only smoke check and must not become an always-online test. In the real create form, confirm both marketplace actions remain available after category selection; Wildberries preview must show the exact RU main/mapped/unmapped/unresolved/warnings sections, every source characteristic must have exactly one outcome, and Apply must retain category/product type plus both empty and non-empty manual RU descriptions while populating only resolved non-description fields. Invalid centimetre case size must stay blank, generic color must not populate two targets, conflicting water values must remain unresolved, and no request may create a product or dictionary row before the normal Save action.
* **How to capture fresh backend release evidence:** If `gradlew test` reports `UP-TO-DATE`, rerun the finite suite with `gradlew test --rerun-tasks`; a cached task result is useful locally but is not a fresh pre-release execution record.
* **Where frontend tests live:** Public frontend tests live beside source under `vympel_front/src/**/*.test.ts(x)`; CRM auth tests live at `vympel_crm/src/shared/api/client.test.ts`, `shared/auth/permissions.test.ts`, and `shared/i18n/messages.test.ts`.
* **Where backend tests live:** `vympel_back/src/test/java`; abuse coverage is under `security/ratelimit`, `security/config/NonLocalSecurityConfigurationValidatorTest`, `security/GlobalErrorHandlerTest`, `services/PublicWriteAbuseProtectionTest`, `controllers/CrmAuthLifecycleIntegrationTest`, and container-backed `security/ratelimit/RedisRateLimitStoreIntegrationTest`.
* **Mocking approach:** Backend uses Mockito for service contracts and real JWT parsing; the finite CRM auth integration test uses a random-port Spring server, configured PostgreSQL, unique test users, and deterministic cleanup. CRM Vitest uses an in-memory sessionStorage/EventTarget plus deterministic fetch responses to assert concurrency and request counts.
* **How to verify SEC-001/SEC-002:** Run the full Java 17 backend suite; public test/lint/typecheck/build/production-status; CRM test/lint/build. Rate-limit coverage must include exact concurrent capacity, strict concurrent local-store cardinality, TTL/reset, two independent Redis clients, trusted/untrusted/malformed forwarding chains, direct backoff-store failures, login backoff, endpoint mapping, safe correlated 429/503, and zero downstream persistence after rejection. Startup coverage must include local/test exemptions, mixed-profile failure, rejection of a disabled non-local limiter, every required non-local configuration family, no-value-leak assertions, and one valid production-like pass.
* **How to verify CRM-001/AUTH-001:** Run backend full tests, CRM `npm test`, `npm run lint`, `npm run build`, and `npm audit --json`. The backend integration sequence must prove login -> me -> refresh -> old-token replay/family invalidation -> MANAGER 403 -> same-session me -> role/status revocation -> logout -> rejected refresh, plus trusted-origin enforcement and fixture cleanup.
* **How to verify REC-001:** Run backend full tests, public `npm run test`, touched-file ESLint, `npm run typecheck`, and `npm run build`. For finite live verification, start the built backend jar on a temporary port, call the public recommendation endpoint for products 28/43/44/45, assert non-empty/unique/current-excluded/ACTIVE/in-stock-first results, then stop the exact process and confirm the port is closed.
* **How to verify API-001:** Run the Java 17 backend suite. `GlobalErrorHandlerTest` asserts 400/401/403/404/500 plus request ID and response safety; `ResourceNotFoundServiceTest` and `ProductServiceImplTest` cover representative entity absence. A bounded jar check may assert valid=200, malformed=400, unauthenticated=401, missing=404, zero expected-404 matches in `error.log`, exact-process termination, closed port, and removal of task-owned logs.
* **How to run the evidence-backed full-system audit checks:** See `docs/tasks/vympel_full_system_audit/TEST_MATRIX.md`, `STEP_4_SECURITY_ROLLOUT.md`, and the audit probe summaries. The Step 5 delta is backend 31 suites / 123 tests plus focused read-only dry run, public 9 tests plus lint/typecheck/build and signed production-route probe, and CRM 17 tests plus lint/typecheck/build. Runtime visual viewport certification and destructive live orphan reconciliation remain explicitly blocked and must not be reported as passed.

## Debugging Tips

* Scroll-motion verification: when the desktop app's Browser pane is hidden, the page runs as a background page and GSAP's ticker does not advance, so reveals look stuck. Measure with headless Edge/Playwright instead (`docs/tasks/storefront-motion-2026-11-06/verify-motion.mjs`): count targets hidden in the first viewport, hidden after a full scroll pass, reduced motion, JavaScript disabled, overflow and buffered layout shifts. Inline `opacity: 1` left by SplitText and Embla's own track `transform` are not hidden content.
* Known: the home Philosophy copy shifts layout once (CLS ~0.04 at 390 px) when SplitText wraps it in `home-motion-line-mask`; measure buffered layout shifts at 390 px whenever `data-motion="lines"` is added (About intro measured 0).
* Scroll-motion timing in the desktop app's Browser pane is only meaningful while the pane is shown: a hidden pane throttles `requestAnimationFrame` (tweens appeared to update roughly every 800ms). Disable scroll restoration (`history.scrollRestoration = 'manual'`) and scroll to the top before reloading, otherwise restored positions put targets in the viewport and correctly skip their reveals. Programmatic `element.focus()` does not fire `focusin` while the browser window lacks focus; dispatch a bubbling `FocusEvent('focusin')` to test the pending-reveal handler.

* If frontend product/category requests return empty or null, check that `BASE_API_PUBLIC` or `NEXT_PUBLIC_BASE_API_PUBLIC` is set and includes `/api/public`.
* If backend startup fails schema validation, inspect the Liquibase changelog order and the PostgreSQL database state because Hibernate uses `ddl-auto: validate`.
* If backend startup fails before the Spring banner with a Logback configuration error, inspect `logback-spring.xml` class names and properties first; `VympelApplicationTests.contextLoads` is the finite reproduction.
* If an API error cannot be found in server logs, compare the response `X-Request-Id`/body `requestId` with the `requestId=` MDC field across `application.log` and `error.log`; security failures belong in `security.log`, while committed CRM/admin actions belong in `crm-actions.log`.
* If server logs disappear after restart/deploy, verify `APP_LOG_DIR` is writable and persistent. The local-only backend Compose profile does not persist production logs; a deployed container must mount `/app/logs`, while a managed service should use a protected persistent path such as `/var/log/vympel`.
* If sensitive text appears in logs, remove the unsafe log argument first, then extend `SensitiveDataMasker` and its tests as defense in depth. Never solve it by hiding the whole log category.
* If product cards fail to render because images are missing, check that MinIO is running, the bucket exists, media rows exist, and `ObjectStorageService.getFirstLinkByProductId` can find media for each product.
* If browser requests are blocked, check `VYMPEL_CORS_ALLOWED_ORIGINS` / `app.cors.allowed-origins`; localhost origins exist only in the explicit local/test profiles, while non-local startup requires exact HTTPS non-wildcard origins.
* If deployed startup fails before beans are created, inspect the property name reported by `NonLocalSecurityConfigurationValidator`; values are intentionally omitted. Do not bypass it by combining `local` with another profile because mixed profiles remain non-local.
* If rate-limit behavior differs behind an ingress, verify the application's direct peer belongs to `VYMPEL_TRUSTED_PROXY_CIDRS`, the configured CIDRs are numeric network ranges, and the proxy sends a bounded `X-Forwarded-For` chain. Do not add controller-specific header parsing.
* If login backoff produces an unexpected 500 during Redis trouble, verify retry/block/reset operations still pass through the `RateLimitService` store-failure wrapper; direct store calls must use the same bounded metric/logging and fail-closed exception as admission checks.
* If CRM browser requests are blocked, check backend CORS config and remember CRM dev uses `http://localhost:3001`.
* If CRM protected pages loop back to `/login`, inspect the access-token `sessionStorage` key, `/api/crm/auth/me`, then the credentialed `/api/crm/auth/refresh` response and refresh cookie scope. The refresh token must never be visible in Web Storage or JavaScript.
* If a MANAGER is logged out after opening an ADMIN-only area, inspect `crmFetch`: HTTP 403 must preserve the valid session; only 401/verified token failure should clear or refresh it.
* If several expired requests trigger several refresh calls, inspect the module-scoped `refreshPromise`; every 401 caller must await the same promise, and `/auth/refresh` must bypass normal retry logic.
* If local refresh works but production does not, verify HTTPS, `VYMPEL_CRM_REFRESH_COOKIE_SECURE=true`, cookie path `/api/crm/auth`, exact `VYMPEL_CORS_ALLOWED_ORIGINS`, and that CRM/API remain same-site for `SameSite=Lax`.
* If a public product page shows a recommendation empty/error state, inspect `ProductPage` for generic same-category catalog composition. The permanent contract is a backend multi-stage fallback and silent omission only when no valid alternative exists or recommendation work fails.
* If recommendations unexpectedly return `[]`, correlate the server error log by product/locale, check `VYMPEL_RECOMMENDATION_QUERY_TIMEOUT_MS`, then run the three repository steps independently: source profile, ranked IDs, and batch cards. Do not add per-card fallback queries; fix the bounded projection/accessibility condition.
* If a missing public resource becomes 400/500, inspect the thrown exception before changing the global handler. Expected absence must use the domain 404 path, not `IllegalArgumentException` or JPA persistence failure handling.
* If CMS storage grows after block replacement/deletion, query all main/localized/mobile media references before deleting anything; unreferenced rows require reference-aware DB and object-store cleanup with a grace period.
* If a blocked CRM/admin user still appears authenticated, check both `AuthServiceImpl.login` and `JwtAuthFilter`; both must reject `users.enabled=false`.
* If `next build` reports `useSearchParams() should be wrapped in a suspense boundary` for static pages, check client components mounted from `src/app/[locale]/layout.tsx`; wrap the search-param-using subtree in `<Suspense fallback={null}>`.
* If CRM product search fails with `lower(bytea)`, inspect whether optional search is being passed as nullable into JPQL. Blank/null search should branch to `findAll`, and nonblank search should use a separate text query.
* If CRM product selects show enum codes, inspect `/api/crm/references` first. Characteristic options should have readable Russian `name` values, collections should have localized `name`, and `code` should remain separate.
* If a newly created CRM collection does not appear in the product form, verify the POST `/api/crm/collections` response, `collection_i18n` rows for `ru/en/kk`, and whether the returned option was merged into `references.collections` with the correct `brandId`.
* If CRM product photo upload fails before `CrmProductController`, compare `VYMPEL_MULTIPART_MAX_FILE_SIZE`/`VYMPEL_MULTIPART_MAX_REQUEST_SIZE` with the CRM and `ObjectStorageService` 10 MB/10-file contract. Then check MIME plus extension, browser multipart payload name `files`, `/api/crm/products/{id}/images`, MinIO availability, bucket config, and whether `media.url` stores object keys rather than full URLs.
* If product image upload succeeds but the card/gallery does not update, inspect structured `ProductResponse.images`, `media.position`, `media.is_main`, `ObjectStorageService.getFirstLinkByProductId`, the CRM product-list invalidation event, and broken-URL fallback before adding a placeholder image.
* If a newly created product is missing from the CRM table, confirm the unfiltered request has no implicit status, the response is no-store and sorted `createdAt DESC`, reset the UI to page zero, verify the product mutation dispatched `notifyProductListChanged`, and search by its numeric ID/name/model/SKU/brand/category. DRAFT products must remain visible; there is no backend product-list cache to restart.
* If minimal CRM product creation fails, compare `ProductForm.validateForm` with `ProductCreateRequest` and `ProductServiceImpl`: only category, RU name, model, price, stock, and brand are essential. Check that empty optional details are omitted/null rather than converted to id `0`.
* If product creation reports `ProductDescriptionI18n.title` max 255, inspect `ProductDescriptionMapper`; descriptions must map only to `contentMd`, never `title`.
* If product description text overlaps characteristics, inspect `min-width: 0` on the details grid/children and `.product-long-copy`; changing database lengths does not fix layout overflow.
* If catalog dropdown labels clip or search covers breadcrumbs, inspect `.catalog-toolbar-shell`, `.catalog-toolbar-panel-wide`, and the active catalog `SmartSearch` root before changing label text. Every desktop category/filter/sort panel must match the white card X/width and start at its bottom edge; inactive search must keep the 19px top/38px right card offsets and open its connected result panel below.
* If CRM CMS image upload fails, check the selected file MIME type plus extension, size, browser multipart payload name `file`, `/api/crm/cms/media/upload`, MinIO availability, bucket config, and whether `ObjectStoragePath.CMS` stores new uploads under `cms/`.
* If a CMS block update fails with duplicate key `uk_cms_block_translation_block_lang`, inspect whether the backend is upserting existing `CmsBlockTranslation` rows by normalized `(blockId, lang)` and whether the CRM payload contains only one translation object per language. `kz` and `kk` are the same DB language and must not both be submitted.
* If a CMS block does not appear publicly, check page `ACTIVE`, block `PUBLISHED`, expected `pageKey`/`blockKey`/`type`, `sortOrder`, and locale mapping (`kz` -> DB `kk`); then verify `PublicApiController.getCmsPage` uses tags `cms`/`cms:{pageKey}`, the CRM mutation response includes `publicCacheRefresh`, and `/api/revalidate` has a matching `CMS_REVALIDATE_SECRET`.
* If CMS image variants do not appear or an old image survives replacement, inspect `mediaId`/`mediaKzId`/`mediaEnId`/`mobileMediaId`/`mobileMediaKzId`/`mobileMediaEnId` in the CRM payload and response, the corresponding `cms_block` foreign keys, media `createdAt`, block `updatedAt`, and `cmsImageSources` versioned fallback order. All variants must reuse `cms_media` and the existing upload endpoint.
* If a public CMS link does not render, inspect both backend validation and `cmsContent.ts`: external links must be valid `http` or `https` URLs, internal links must start with `/` and not `//`, and semantic link types such as `BRAND_PAGE`, `CATALOG_CATEGORY`, `PRODUCT_PAGE`, and `CATALOG_FILTER` must resolve through `routes`.
* If Home or About becomes visually empty after CMS edits, restore the seeded block/media rows or rely on the static fallback path; public CMS integrations should never remove the existing localized message/static asset fallback.
* If CRM mutation feedback shows a technical Java/SQL message, route the caught error through `getCrmErrorMessage(error, localizedFallback)` before displaying it.
* If a pending/rejected/deleted review appears publicly or changes the product rating, inspect both `findAllByProductIdAndStatusOrderByCreatedAtDesc` and `findRatingSummaries`; both must use `APPROVED`.
* If CRM review filters match model/SKU but not localized product names, inspect the `ProductI18n` subquery in `ProductReviewService.getForCrm`.
* If a CRM review table causes mobile body overflow, inspect `.crm-page`, `.crm-panel`, and `.crm-table-wrap` containment before shrinking columns or removing data.
* If catalog sort looks wrong, remember that backend maps sort aliases to entity fields in `ProductPublicController.mapToProductSort`.
* If out-of-stock products appear before available products in any public list, inspect whether that endpoint uses `PublicProductQueryService`. Public ordering must happen before pagination as availability bucket first, then selected sort.
* If CRM product quick-edit values look stuck after a successful backend mutation, inspect `ProductRow` local state synchronization and whether `ProductResponse.price`/`stockQuantity` are present in the list response. Blank inputs must not be converted to `0`.
* If CRM analytics fails with `could not determine data type of parameter`, inspect optional date filters in JPQL/native SQL and split null/non-null query paths before adding casts.
* If product edit shows the same text in all language fields, verify `ProductResponse.productName` and `ProductResponse.descriptionTranslations`; CRM should hydrate edit fields from full translations, not from the localized display `name`/`description`.
* If a bulk product row ignores a characteristic override, compare the row payload with `ProductBulkCreationService` merge logic. Row override values should win over common defaults before calling `ProductService.create`.
* If public analytics tracking causes visible product UI failures, move the failure handling back into the tracking helper/API client. Product view/favorite/cart analytics should fail closed and never show public errors.
* If promotion recommendations include out-of-stock products, inspect `ProductAnalyticsService.isPromotionRecommended` and `ProductServiceImpl.updatePromotion`; public out-of-stock-last behavior and the backend promotion guard should stay aligned.
* If public catalog fuzzy search errors on `similarity` or `pg_trgm`, verify that Liquibase changelog `2026-06-19-01-catalog-filters-and-search.xml` ran and the PostgreSQL extension/indexes exist.
* If smart search hammers the backend, shows stale rows, or updates after closing, inspect `SmartSearch` debounce and `AbortController` cleanup first. Queries shorter than 2 characters should never call the backend, and retry should use the current normalized query.
* If smart search visually separates from the dropdown or home/catalog/product siblings stick out while active, inspect host root and visible frame separately: home/product roots stay absolute and host-sized, desktop catalog uses `.catalog-toolbar-shell`, home centers at no more than 66%/760px, catalog/product center at no more than 70%/760px, catalog search keeps 19px top and 38px inactive right card placement, and the panel connects directly under the input without margin or a double border. Verify host geometry is identical before and after opening.
* If an interrupted UI QA run seems stuck, check for a leftover bounded-test server port/process before continuing, stop only the known task-owned process, and resume from the current source/docs state. Do not rerun a failed `Start-Process` command or replace finite verification with another long-running launch attempt.
* If catalog/category/filter hover looks jumpy, search for `hover:translate-*` or hover-only `font-semibold` in catalog controls and replace it with `.catalog-hover-trigger` / `.catalog-hover-label` underline motion.
* If catalog filter option counts are zero for populated related characteristics, verify the filter key source mapping in `ProductCatalogService`: wristwatch keys should generate options and counts from `watch_details`, interior keys should use actual `interior_clock_details` rows, and the public `country` key should use `brand_country`.
* If catalog products disappear when no filters are selected, inspect whether URL/query cleanup is passing empty keys as active filters. Empty arrays, blank strings, `null`, `undefined`, and `[]` must be removed before request generation and ignored again in backend filter parsing.
* If wristwatch filters are empty even though products have `watch_details`, inspect `product_category` links. Legacy products with `watch_details` and no `interior_clock_details` should be in wristwatch category scopes; migration `2026-06-19-02-normalize-watch-detail-categories.xml` fixes the known interior/floor mismatch.
* If `/api/public/product/catalog/{lang}` returns `400` with `Product not found with id ...` after a filter is applied, compare with a simple `brand=...` query before blaming the filter. `ObjectStorageService.getFirstLinkByProductId` currently throws the same bad-request error when a listed product has no media row.
* If accessories show wristwatch filters, full filter drawers, child-category routing, or cramped gender chips in the primary mobile row, inspect `CatalogPage`, `AccessorySplitControls`, `Catalog`, and `catalogCategories.ts` first. Accessories should hide `CatalogFilters`, keep `categoryCode=ACCESSORIES`, ignore stale full-filter params, and use the second-row `Все` / `Женские` / `Мужские` segmented control backed by one optional `gender` query value.
* If favorite/cart state does not update across product cards, header, and pages, inspect `localProductStorage.ts` subscriptions and storage keys `vympel:favorites` / `vympel:cart` before adding component-local state.
* If the Favorites or Cart page freezes or refetches endlessly after localStorage hydration, inspect whether snapshot refresh writes unchanged data, whether metadata refresh bumps `updatedAt`, and whether effects depend on unstable arrays/objects instead of primitive id keys.
* If favorite/cart toasts show the wrong outcome, inspect the mutation status returned from `localProductStorage.ts` before the toast call. Components should not assume writes succeeded or that add-to-cart can always increment an existing item.
* If cart quantity can exceed stock, inspect `getAvailableStock`, `canIncreaseCartItem`, and the `stockLimit` mutation result in `localProductStorage.ts` before changing CartPage controls.
* If WhatsApp checkout cannot be created, inspect whether CartPage has refreshed product snapshots with `sku`; catalog-added items may need the product-detail refresh before `cartCheckout.ts` can include the article/SKU line.
* If a public empty/error page looks unlike the storefront, check whether it uses `EmptyState`/`ErrorState`, `states.*` localization, and the state/toast tokens in `globals.css` instead of local markup.
* If a localized unknown route renders custom 404 content but returns HTTP 200, inspect streaming boundaries first. Keep `[locale]/[...notFound]/page.tsx` calling `notFound()`, resolve dynamic product/category/brand existence in the route owner, and do not add a locale-wide `loading.tsx` above that decision. Re-run `npm run build && npm run test:production-status`; visible copy alone is not proof.
* If category selection keeps old filters, inspect `CategorySelector` URL cleanup and `CatalogFilters` metadata cleanup; category changes should remove previous price/filter/page params and reload through `categoryCode`.
* If a public link opens the homepage, an old path-style catalog route, or an unfiltered catalog, inspect `src/config/routes.ts` first and replace local href construction with `routes.*` or `catalogLinks.*`.
* If interior clock products fail create/edit validation, confirm the selected category is treated as an interior profile and that CRM submits `interiorClockDetails` instead of `watchDetails`.
* If CRM create/edit rejects a detail block, compare the selected category profile from `CatalogCategoryProfileService` with the payload: wristwatches accept only `watchDetails`, interiors accept only `interiorClockDetails`, and accessories/generic categories accept neither.
* If `next dev` shows stale `next-intl` messages after editing `src/messages/*.json`, verify with `npm run build` and, for browser QA, use the existing dev server after restart or a temporary `next start` from the fresh build on another port. A running `next dev` can hold `.next/dev/lock`.

## Code Style & Conventions

### Frontend

* Path aliases: Use `@/*` for imports from `src/*`.
* Pages: Keep route files under `src/app/[locale]` thin; compose page UI in `src/screens`.
* Components: Use PascalCase directories/files with `index.tsx` for feature components.
* Styling: Use Tailwind utility classes and semantic tokens from `globals.css`.
* Localization: All new user-facing text must be added to localization first and rendered through localization keys.
* Public links: Use `vympel_front/src/config/routes.ts` for public internal routes, catalog/category/filter hrefs, contact links, marketplace links, and product/brand helpers instead of hardcoded `"/"`, `"#"`, `/catalog/...`, `/product/...`, or `/brands/...` strings in components.
* Typography: Use `Text` for normal text and `Heading` for headings; use `Text as="span"` for inline control text.
* Tokens: Reusable font sizes, colors, placeholder sizes, and typography values must live in `globals.css` / global tokens before component use.
* shadcn UI: Use project-local shadcn source components from `src/components/ui`; style their surfaces with VYMPEL semantic tokens instead of leaving raw default foreground/background styling when the component is user-visible.
* Fetching: Use `PublicApiController` for public API calls, not ad hoc `fetch` calls in many components.
* Public CMS: Use `PublicApiController.getCmsPage` with Next tags `cms` and `cms:{pageKey}`, short `revalidate`, backend-triggered `/api/revalidate`, `cmsImageSources`, and `CmsResponsiveImage`; valid CMS content wins and static localized messages/assets remain subordinate fallbacks.
* About Instagram: Use `resolveAboutInstagramPosts` for the all-or-nothing CMS/fallback collection boundary and `canonicalInstagramPostUrl` only as storefront defense in depth. CMS cards must be lazy, localized, new-tab/noopener/noreferrer links; fallback cards are not links.
* Catalog query params: Use `src/utils/catalogFilterParams.ts` to normalize catalog search/filter values and keep `categoryCode`, paging, sorting, search, and price controls out of active filter objects.
* Favorites/cart storage: Use `src/services/localProductStorage.ts`; do not call `localStorage` directly from cards, header, product page, favorites page, or cart page.
* Product action feedback: Use `src/hooks/useProductActionToasts.ts` for favorite/cart toasts and branch on `localProductStorage` mutation statuses before showing success, warning, or error copy.
* Product reviews: Use `PublicApiController`, RHF, localized `product.reviews.*` validation/state copy, `RatingStars`, `DropdownSelect` for public review sort/filter controls, and ordinary escaped React text rendering. Public review lists are normalized through `normalizePageResponse`, 15 per page, backend-filtered to approved reviews, and controlled by localized sort/rating/text filters. Keep URL params as `reviewPage`, `reviewSort`, `reviewRating`, and `reviewText`; changing filters/sort resets `reviewPage` to 1 and should not trigger repeated endless fetching. Do not add an unauthenticated review to the visible list before CRM approval. If adding per-star rating distribution, extend the backend approved-summary contract first; never calculate distribution from only the current paginated review page.
* Public request forms: Use `CustomerRequestButton`/`CustomerRequestDialogProvider`, localized `requestDialog.*` copy, RHF validation, and `PublicApiController.createCustomerRequest`. Require email or phone, trim values, pass `source`, disable while submitting, close/reset only on success, and keep messages escaped text.
* Public state UI: Use shared `EmptyState` and `ErrorState` for no-data, not-found, and retryable public-page errors instead of one-off empty text or raw exception messages.
* Client interactions: Add `"use client"` only for components/hooks that need browser APIs, local state, or navigation hooks.
* CRM app: Keep user-facing CRM text in `vympel_crm/src/shared/i18n/messages.ts`; use `useI18n`, `Text`, `Heading`, `Button`, `useNotifications`, and global `--crm-*` tokens instead of raw strings or component-local design values.
* CRM request UI: Keep request processing under `vympel_crm/src/features/requests`, call only `crmApi` methods, and pair every status/comment/cancel mutation with a loading spinner, disabled peer actions, success toast, and `getCrmErrorMessage` error toast.
* CRM admin-only UI: Use `ProtectedShell adminOnly` for `/users` routes and hide admin-only navigation based on `/api/crm/auth/me` roles.
* CRM CMS UI: Keep CMS editing under `vympel_crm/src/features/cms`, mirror DTOs in shared API types, call endpoints through `crmApi`, drive field visibility from `cmsBlockSchemas`, keep optional media variants collapsed by default, preview every type without unsupported empty placeholders, and surface `publicCacheRefresh` warnings without treating the saved CMS write as failed.
* CRM About Instagram UI: Keep `INSTAGRAM_POST` creation inside the About-only social section, canonicalize before submit, force `EXTERNAL_URL`/`NEW_TAB`, preserve all three alt translations, and reuse existing CMS mutation/order/status/delete feedback rather than a parallel client.
* CRM product selects: Render reference option `name` and submit the option `id`; keep any fallback enum labels in localization dictionaries, not inline JSX.
* CRM product profile helpers: Reuse `vympel_crm/src/features/products/productCategoryProfile.ts` for category profile and product type derivation in single and bulk product forms.

### Backend

* Controllers: Use Spring REST controllers with route prefixes such as `/api/public/...`, `/api/auth/...`, `/api/admin/...`.
* Services: Define service interfaces where existing patterns do, then implement with `*ServiceImpl`.
* Persistence: Use Spring Data repositories under `db/repositories`.
* DTO mapping: Prefer MapStruct mappers over manual response assembly when the mapping fits; service methods currently fill some localized and storage-derived fields after mapping.
* Validation: Request DTOs can use Jakarta validation and controller methods can use `@Valid`.
* CRM endpoints: Keep protected CRM routes under `/api/crm/**`, validate request bodies with `@Valid`, and return consistent `ApiErrorResponse` errors through `GlobalErrorHandler`.
* Logging: Use SLF4J with `DEBUG` for local-only detail, `INFO` for important system/business events, `WARN` for rejected/suspicious non-fatal events, and `ERROR` with the exception for unexpected failures. Never use `System.out`, `System.err`, `printStackTrace`, raw request bodies, authorization headers, or token/password DTOs.
* Error correlation: Every error response and security entry point must preserve the `RequestCorrelationFilter` request ID; frontend error objects may retain it for support but public UI must not display stack traces or raw technical messages.
* CRM/admin action logs: Important product/CMS/review/user/collection/image mutations must call `CrmActivityService` with actor/entity context. Keep arbitrary sensitive payloads out of metadata; the sanitized file action is emitted only after the audit transaction commits.
* Review persistence: Keep the review status/author enums aligned with Liquibase checks, trim optional text in the service, reject markup characters at validation, and soft-delete through `DELETED`.
* Customer request persistence: Keep `CustomerRequestStatus` aligned with Liquibase checks, validate contact fields in both DTO/service and DB contact constraint, reject markup characters, and keep public responses limited to id/status.
* CRM user management: Keep `/api/crm/users/**` ADMIN-only, hash admin-created passwords with `PasswordEncoder`, never return password hashes, use `users.enabled` for block/unblock, and audit create/update/role/status changes.
* CRM collection management: Keep collection create/list endpoints under `/api/crm`, require brandId and three translation objects, store DB language `kk` for the frontend `kz` translation, and audit `COLLECTION_CREATED`.
* CMS management: Keep public reads under `/api/public/cms/**` and admin mutations under `/api/crm/cms/**`; require `ADMIN` for CRM CMS endpoints, validate link/media/text requirements in the service, upsert translations by normalized `(blockId, lang)`, and audit create/update/delete/reorder/publish/unpublish/media-upload actions.
* Instagram CMS policy: `INSTAGRAM_POST` is About-only, image-required, external/new-tab, and must pass `InstagramPostUrlPolicy`; never widen it to arbitrary Instagram/profile/story URLs or trust the CRM parser alone.

### Shared

* API changes: Update Java DTOs, frontend TypeScript types, endpoint builders, API controller methods, and documentation in the same task.
* CRM API changes: Update Java CRM DTOs/controllers and `vympel_crm/src/shared/api/types.ts` / `client.ts` together.
* CMS API changes: Update Java entity/schema/`dtos/cms`, public `CmsTypes.ts`, CRM CMS types/editor schema, public media selection/rendering, Liquibase, tests, and docs together. Translation payloads must be one object per normalized language, while desktop/mobile image variants remain separate media-id fields for each project locale.
* CRM uploads: Use `FormData`, append files under the backend request part name `files`, and let the browser set multipart headers.
* CRM mutations: After quick edits, bulk creation, status/promotion changes, or other product mutations, update local product data from the response or refetch the affected list/analytics view.
* Review contract changes: Update public and CRM DTOs/types/clients together; product list/detail rating fields must continue to represent approved reviews only. Public review query params (`page`, `size`, `sort`, `rating`, `hasText`) must be backend-validated and must always include product id plus `APPROVED` status in the query/specification. CRM review filters can include `hasText` but CRM moderation actions must remain protected and unchanged.
* Request contract changes: Update public and CRM DTOs/types/clients together; public POST accepts only safe contact/request fields and protected CRM request endpoints must remain ADMIN/MANAGER-only.
* Sorting: Keep frontend `ProductSortEnum` values aligned with backend sort alias handling.
* Pagination: Frontend UI pages are one-based; backend Spring pages are zero-based.

## Design System & UI Conventions

* Category banner keys can be long: constrain CMS block grids with `minmax(0,1fr)` and wrap keys anywhere. The 320px browser check caught a 38px overflow before this correction. CRM default preview images are exact copies of the three existing storefront hero fallbacks; keep them synchronized and include `public/` in the runtime image.

* Fonts: Root layout defines CSS variables for Inter, Judson, Montaga, and Montserrat.
* Colors: Prefer semantic classes such as `bg-primary-bg`, `text-text-primary`, `text-text-heading-primary`, and `border-border-default`.
* Radius: Global radius tokens derive from `--radius: 0.750rem`; avoid introducing unrelated radius systems.
* Layout width: Main content commonly uses `max-w-360 mx-auto` with horizontal padding `px-[5.3vw]` and larger breakpoint overrides.
* Responsive public layout: Use `.responsive-page-x`, `.responsive-section-gap`, `.responsive-product-grid`, `.responsive-home-banner-*`, `.responsive-page-banner-image`, `.goods-carousel-*`, `.mobile-bottom-nav-item`, `.product-card-*`, and `.vympel-toast-*` before adding one-off mobile widths. Public mobile support must remain stable at 480px, 390px, 360px, and 320px with no horizontal overflow, clipped critical text, overlapping controls, one-letter columns, or forced desktop layouts.
* Assets: Use existing files in `public/` for banners and catalog imagery; custom icons live in `src/assets/icons`.
* Large mobile banners: Do not force desktop `object-cover` crops when the asset contains important product/text composition. Use contained or controlled aspect mobile strategies for promotional banners, keep main mobile hero banners visually tall/near full-screen, and use a soft background/foreground strategy when a wide baked-text banner must remain readable on narrow phones. The home hero's controlled aspect is 9:16: CMS mobile hero banners should be uploaded at 9:16 (for example 1080x1920) to fill the frame without backdrop bands.
* Loading UI: Catalog cards use `GoodCardSkeleton` and the global `.skeleton` shimmer.
* Product page images: Main product gallery must use the local shadcn/Embla carousel pattern, show one large selected image at a time, and loop when there are multiple images. Never render a vertical stack of full-size images. Keep a stable large desktop image area, moderately larger side thumbnails, clean dark/project-style active thumbnail border, and up/down thumbnail controls that render only when thumbnails overflow and stay within the main image height. Thumbnail lists should scroll/window by two items near edges when many photos exist, the main image must act as a synchronized previous/next slider, and enlarged photos must be browsable in a synchronized lightbox. Mobile uses a large main carousel image first and a small horizontal scroll thumbnail rail. Avoid stretching product photos with `object-cover`. When `images` is empty, render `ProductImageFallback` at the same frame size and omit thumbnails/slider/lightbox - never inject fake product art.
* Product page summary sizing: Title `text-product-title`/`leading-product-title`, gender/category `text-product-meta text-text-product-muted`, price `Text size="h5"`, price-to-cart/request gap `--spacing-product-summary-actions-gap: 28px`, cart button `311x50 bg-button-bg-product` with `Text size="bodyMd"`, favorite button `50x50`, and non-interactive payment tiles `74x74`.
* Product payment badges: Reuse `/kaspiIcon.png` and `/halykIcon.png` as complete branded 148x148 tiles. Keep the existing `size-14 sm:size-[74px]` wrappers and `gap-3 sm:gap-5`, render with `object-contain`, use localized image alternatives, and keep wrappers as static `div` elements without links, buttons, handlers, pointer styling, or focusability.
* Product page localization: Search, gallery aria labels, summary states/actions, tab labels/content, specs labels/units/details labels, related heading, and contact banner copy live under `product.*`; related carousel/card aria labels live under `goodsCarousel` and `good`.
* Public product cards: Pass `status`, `stockQuantity`, `ratingAverage`, and `ratingCount` into `GoodCard`; unavailable cards use `good.outOfStock`, and absent `img` uses shared `ProductImageFallback` rather than a name or fake photo. Cards fill their grid/carousel cell, but the catalog grid owns card width: at 1024px and above it uses exactly three equal columns so a card never stretches beyond one third of the grid and a short row stays left-aligned. Keep favorite/cart/rating/availability behavior readable down to 320px.
* Public empty/error states: Use `EmptyState`/`ErrorState`, localized `states.*` copy, and `--color-state-*`, `--spacing-state-*`, `--shadow-state` tokens for catalog, favorites, cart, product, related-products, and 404 states.
* Public toasts: Sonner styling lives in `src/components/ui/sonner.tsx` and `globals.css` tokens `--color-toast-*`, `--text-toast-action`, `--spacing-toast-*`, and `--shadow-toast`; favorite/cart navigation actions should use concise localized labels like `Перейти`, while favorite removal should show `Отменить` and restore the removed snapshot. Toast text may wrap on mobile but must wrap naturally inside the card, action buttons must be smaller rounded pills, and the surface must not look like a red debug/issues badge unless the toast is a real error.
* Public dialogs: Ordinary form dialogs should use the VYMPEL shadcn/Radix `Dialog` wrapper, close on outside click/Escape/close icon, keep clicks inside content from closing, and rely on `scrollbar-gutter: stable` for no horizontal page shift. Destructive confirmations should use `AlertDialog` with explicit localized cancel/confirm actions. For long modal forms, keep the outer content clipped and put scroll on an inner body; hide or subtly style native scrollbars inside that body so the rounded modal layout stays clean and usable on small-height screens.
* Public destructive dialogs: `AlertDialogContent` supports `closeLabel` and `showCloseButton`; pass a localized close label when the close icon is visible, and keep explicit cancel/confirm buttons for destructive cart actions.
* Public request dialog: Match the request-dialog Figma direction with centered 20px-radius content, desktop 50px x / 40px y padding, 24px/500 title, 16px/400 labels, pill inputs with `#D2D2D2` borders and black focus, full-width `#525252` submit button, responsive mobile padding, and localized success/error/loading states. The phone field uses the Kazakhstan `+7 XXX XXX XX XX` mask and submits normalized `+7XXXXXXXXXX`; email-or-phone validation must still require at least one valid contact method.
* Product details tabs/specs/reviews: Use global product details tokens rather than arbitrary values. The description/spec grid and both children must be `min-width: 0`; administrator-entered description/feature text uses `.product-long-copy` so even unbroken strings wrap inside the column. Characteristic labels/values stay one visual row where possible. Warranty/delivery/payment tabs should use the localized 20px info-block copy and `Подробнее` arrow links to their detail pages. Reviews remain localized, approved-only, and inside the fifth tab.
* Product Markdown: Use `.product-markdown` for paragraph/list/heading/blockquote/link/code rhythm and keep `.product-long-copy` overflow protection. Desktop headings must stay at or below 32px and mobile headings at or below 24px so admin copy cannot overpower the product page.
* VYMPEL scroll motion: home-only; use `HomeMotion` data attributes and the `--ease-vympel-unveil` / `--duration-vympel-reveal|unveil|settle` tokens, never per-component GSAP setups.
* VYMPEL motion: Use `--duration-vympel-fast/base/slow`, `--ease-vympel`, and `transition-vympel*` for search/dropdown/filter/category motion; global `prefers-reduced-motion` must keep motion near-instant for reduced-motion users. Catalog hover must use underline/color motion rather than translate or height-changing effects.
* Product contact banner: Use `/contact_banner.png`, `--color-connect-*`, `--spacing-connect-banner-*`, `Button` `connectBanner` variant/size, desktop `Heading size="h1xl"`/60px, mobile `text-4xl` fallback for fit, and `Text` colors `connectButton`/`connectSide`.
* About page: Use `/about-us-banner.png` full-width and the existing manual Embla carousel/dots. Published ordered CMS `INSTAGRAM_POST` cards replace the entire static set; only zero usable posts render `/insta-1.webp`, `/insta-2.png`, `/insta-3.webp`, and `/insta-4.webp`. Keep localized `aboutPage.*` strings, `Heading`/`Text`, and `.about-*` globals for section rhythm, company cards, and Instagram sizing. Company cards must be `min-width: 0`, one-column on mobile, and use fixed-size number badges so long headings/body copy wrap inside the card instead of clipping or creating body overflow.
* Public info pages: Use `src/screens/InfoPages` and `src/components/InfoPages` for Warranty/Delivery/Payment-style pages. Body text is Inter 20px/300 with `Text size="bodyLg" weight="light"`, highlights are 500 weight through localized rich text, paragraph spacing is `--spacing-info-paragraph-gap` (30px), and title-to-body gap is `--spacing-info-title-text-gap` (40px). The page wrapper adds no final padding; Footer supplies the 120/96/64px final gap.
* Info page warranty badges: Reuse `WarrantyBadges`; badges have `border-border-default`, 60px vertical padding, 72px desktop gap, 20px icon/text gap, same-size fixed icon circles, centered icons, 22px main text in `headingSecondary`, and 15px muted subtext.
* Info page store block: Reuse `StoreLocationBlock`; `/shop.png` is 1318x940 and should render at the 659/470 ratio without distortion, next to localized contact rows on desktop and stacked on mobile.
* CRM layout: Use a dark tokenized sidebar, white surfaces, compact metric panels, table-first product management, and responsive collapse to a single-column shell below tablet width.
* CRM forms: Use React Hook Form, `/api/crm/references`, localized validation, and existing payload helpers. Product create requires only category/RU name/model/price/stock/brand; keep optional translations/descriptions/details truly optional and never serialize blank numeric ids as `0`.
* CRM Markdown editor: Use `.crm-markdown-editor*` and `.crm-markdown-content`, localized labels in `messages.ts`, wrapping toolbar controls with visible hover/focus/pressed states, Write/Preview modes, a 10,000-character count, and one editor for each RU/EN/KZ product-description field. Do not reuse it for collection/CMS plain-text fields unless their storage/rendering contract is intentionally changed too.
* CRM product lists: Keep unfiltered DRAFT/ACTIVE/ARCHIVED products visible, default newest-first, reset to page zero on search/status changes, and expose page counts plus previous/next controls. Search covers ID/model/SKU/status/brand/category/localized name through backend queries. Use no-store requests/responses plus mutation/focus refetch; never require a server restart to see committed rows.
* CRM collection forms: Inline collection creation in `ProductForm` uses `.crm-form-section`, localized loading/success/error messages, and updates local references so the new collection is immediately selectable.
* CRM product photo forms: Use `.crm-photo-grid`, `.crm-photo-preview`, `.crm-photo-preview__badge`, compact actions, and `--crm-photo-thumb-size`; preview dynamic MinIO/blob URLs with ordinary `<img>` plus an on-error no-photo surface. New products must be created first, uploaded through multipart `files`, then opened at `/products/{id}` so success and retry paths never lose the created record. Reorder, main selection, and deletion always round-trip through backend ownership validation.
* CRM ACTIVE photo policy: If ACTIVE is requested without a persisted main image but selected files exist, persist DRAFT, upload, then activate. Without files, show localized guidance. Disable final-image deletion using persisted server status, map stable backend codes to RU/KZ/EN copy, and do not offer ACTIVE in bulk creation until that flow gains an image phase.
* CRM feedback UI: Global notification toasts live in `NotificationProvider` and should use `--crm-color-success`, `--crm-color-warning`, `--crm-color-danger`, `--crm-space-*`, `--crm-radius-*`, and `--crm-shadow-panel` tokens.
* CRM destructive confirmations: Use shared `ConfirmDialog` for delete/cancel actions in review moderation, request processing, CMS editing, and product-image management. Do not use browser `confirm()` in CRM screens.
* CRM CMS editor UI: Use `.cms-layout`, `.cms-page-button`, `.cms-block-card`, `.cms-editor-section`, `.cms-locale-grid`, `.cms-image-variant`, and `.cms-preview-*`; show only schema-supported groups, keep KZ/EN/mobile uploads behind the variants toggle, and keep desktop/mobile previews in the same workflow.
* CRM review moderation UI: Keep pending count prominent, pending rows visually highlighted, filters RHF-backed and localized, approve/reject/delete buttons disabled with the shared loading spinner during mutations, and delete behind localized confirmation. Dense review tables scroll only inside `.crm-table-wrap`; `.crm-page` and `.crm-panel` must stay `min-width: 0`.
* CRM request processing UI: Keep new count prominent, new rows visually highlighted, filters RHF-backed and localized, the detail panel responsive, admin comments plain text, and status/comment/cancel buttons disabled with the shared loading spinner during mutations. Dense request tables scroll only inside `.crm-table-wrap`; `.crm-page` and `.crm-panel` must stay `min-width: 0`.
* CRM user-management UI: Use `Text`, `Heading`, `Button`, `Field`, `.crm-table`, `.crm-chip`, and `--crm-*` tokens; keep all labels/errors/statuses/roles localized in `messages.ts`.
* Catalog filters: Use `--color-catalog-filter-*` and `--spacing-catalog-filter-*` tokens. Category/filter/sort panels use `.catalog-toolbar-panel-wide` from 1024px and anchor to the compact toolbar/card edge; the full labeled toolbar/search row starts only at 1440px. Phone layouts below 1024px use the shared overlay controller and Radix sheet shell with category tabs, one scrolling options body, safe-area Apply/Reset actions, and native radios for sort. Filter labels use `.catalog-hover-trigger`/`.catalog-hover-label`, but active filter-group state should keep only the border/background outline and suppress the underline through `.catalog-filter-menu-label`. Accessories omit the filter drawer and keep the segmented gender row through 1439px.
* Catalog category selector: Place the desktop category selector left of Filters, use the same trigger text/gap style, fetch backend categories, and show children next to the hovered/focused root rather than flattening all categories. Use hover intent and subtle submenu opacity/translate motion to avoid flicker. On mobile, both the catalog toolbar and bottom navigation open the same provider-owned full-height category flow. Parent categories with children must include an `All products` action for the parent listing. Category row hover must not translate, resize, or change row height.
* Smart search: Use `--spacing-search-overlay-*` tokens and a connected input/panel surface. Home and product keep stable host-owned absolute roots; catalog search is owned by `.catalog-toolbar-shell`. From 768px the catalog frame always uses the 19px top/38px right shell anchor; the inactive state remains icon-only through 1439px and the 430px full field starts at 1440px. Active search stays centered in the same shell. Opening or closing must not change the shared 48px control height, shift breadcrumbs, overlap adjacent controls, or separate the result panel from the input. The catalog variant must derive visibility from `CatalogOverlayProvider`, use explicit close semantics, hide bottom navigation on phone overlays, close competing controls, and restore focus only to the persistent compact trigger. Results are product-only and use `ProductImageFallback` when media is absent.
* Catalog hover: Catalog category selector rows, filter category rows, and filter option labels should use `.catalog-hover-trigger` with `.catalog-hover-label` for underline-only hover/active states. Hover must not translate controls, change row height, or make font weight jump.
* Mobile footer: The phone footer should be purpose-built: centered brand/social/contact block first, then polished centered vertical link groups for Sections and Information using card/pill-like touch rows. Do not force the desktop multi-column footer or raw `FooterList` styling into a compressed phone layout, and keep enough bottom spacing for the fixed mobile nav.
* Cart stock limit UI: Cart quantity plus buttons disable at `stockQuantity`, use shadcn Tooltip around a non-disabled wrapper for the disabled control, and show the subtle localized `cart.stockLimitInline` message under the item.
* Cart destructive actions: Single-item delete and full-cart clear must use VYMPEL-styled shadcn/Radix confirmation dialogs with localized copy and rounded project buttons. Do not use browser `confirm()`.
* WhatsApp checkout: Keep order handoff in `src/utils/cartCheckout.ts`; the article/SKU line belongs at the end of each product item block, after line total, before the next item or order total.
* Favorites page: Use standard `Navigation`/breadcrumbs, 40px top page spacing, `Heading`, existing `GoodCard`, `SectionWithTitle`, and `GoodsCarouselWithImage`; keep the gap before `Похожие товары` on `--spacing-favorites-section-gap` (120px), not an inline magic number. Favorite cards should use `.brand-product-grid.favorites-product-grid` so the reusable 270px card sizing/gaps are preserved while the grid starts from the left edge of the content area instead of centering a short row.
* CRM category-specific specs: Product creation starts with category selection. Wristwatch children inherit optional watch fields; interior-clock categories render optional interior fields including an optional production-country selector limited to the selected brand's canonical country; accessories render optional clasp type, case/insert materials, tri-state insert presence, color, and free-text length. The individual form submits the selected profile's detail object with explicit nulls so clearing the last saved value persists; bulk forms omit empty groups and preserve explicit boolean `false`. Category switching during create clears every previous profile field; edit keeps the existing category locked and the backend blocks cross-profile moves.
* CRM bulk creation UI: Keep the first screen as category selection, then shared common fields, then a dense row table with add/duplicate/remove controls and row-level errors.
* CRM analytics UI: Use compact metric cards and tables for product popularity; period controls should be select/segmented-control style, and promotion actions should be ordinary mutation buttons with loading/disabled states.

### Release-blocking dependencies and unpatched glob recursion

* **When to use:** The mandatory npm high/critical gate blocks an otherwise verified release.
* **How:** Keep Next/eslint-config-next aligned in each app (currently 16.4.3), use Vitest 4.1.12, sharp >=0.35.5, brace-expansion 5.0.12 and source-map-js 1.2.2, then rerun all finite gates. Storefront Zod is 4.6.6 and the CRM lint-tool graph locks 4.6.7. The exact `braces -> npm:@dieub/braces-depth-guard@3.0.3-pn.0` alias is a reviewed derivative, not an upstream fix or audit exemption. Its lockfile integrity and runtime diff were inspected; only parse/AST depth guards were added. App-local `check-glob-security.mjs` resolves micromatch's actual dependency, checks identity/version and tests normal output plus deep string/AST rejection during postinstall. The bootstrap package does not claim OIDC provenance; reviewed artifact/source and compatibility tests are the acceptance basis. Replace it with a reviewed upstream fix when available.
* **Why:** Renaming a package or weakening severity does not establish remediation. Avoid `npm audit fix --force` downgrades and retain strict CI/Docker audits. Next source updates require fresh builds; do not claim compatibility from audit output alone.

## Dependencies - Gotchas

| Package | Version | Area | Gotcha |
| ------- | ------- | ---- | ------ |
| `gsap` / `@gsap/react` | 3.15.0 / 2.1.2 | frontend | Standard "no charge" license: commercial use and all plugins (ScrollTrigger, SplitText) are free since 3.13. Register plugins at module scope of the client component and create everything inside `useGSAP` + `gsap.matchMedia`. SplitText `aria: "auto"` puts `aria-label` on the element and `aria-hidden` on lines, but naming is prohibited on paragraphs, so home copy uses `aria: "none"` and reverts the split on completion; split only after `document.fonts.ready`. GSAP `power4` is the quint curve (`power4.out` = `cubic-bezier(0.22, 1, 0.36, 1)`). The lock entries were added by hand onto `origin/main`'s lockfile and validated with `npx npm@10.9.8 ci --dry-run`, because host npm 11 removed platform `@emnapi/*` records. |
| `next` | 16.1.3 | frontend | App Router params are promises in existing route files; follow local route typing style. |
| `next-intl` | 4.13.2 | frontend | Locale prefixes are mandatory and locale detection is disabled in `proxy.ts`; route prefix `kz` must emit HTML language `kk`. |
| `tailwindcss` | ^4 | frontend | Tokens are mostly declared in `src/app/globals.css`; `tailwind.config.js` is minimal. |
| `@reduxjs/toolkit` | ^2.11.2 | frontend | Store exists but has no reducers yet; do not assume app state is Redux-backed. |
| `vitest` | ^3.2.7 | frontend | Tests run in the Node environment through `npm run test`; path alias `@` is configured in `vitest.config.ts`. On this Windows sandbox, esbuild process spawn may require the existing scoped permission. |
| `browserslist` | 4.28.9 (transitive lock) | frontend/CRM | Keep both lockfiles above the `<=4.28.6` high-severity advisory range. The release gate runs `npm audit --audit-level=high`, so refresh both locks together and rerun clean install, lint, tests, and builds when the advisory database advances. |
| `react-hook-form` | ^7.71.1 public / ^7.80.0 CRM | frontend/CRM | Use RHF for form values. The public app has Zod available; the CRM app currently has no schema resolver, so keep localized validation helpers in the component unless a resolver is intentionally added. |
| `react-markdown` / unified plugins | 10.1.0 / GFM 4.0.1 / breaks 4.0.0 / raw 7.0.0 / sanitize 6.0.0 | frontend/CRM | Product underline requires raw `<u>` parsing, but `rehype-raw` must always be immediately followed by the aligned explicit sanitizer schema. Keep the storefront parser server-side and CRM preview dynamically loaded. Regenerate locks with npm 10.9.8 and prove Linux `npm ci`; Windows-only lock generation can drop required platform-conditional records. |
| `radix-ui` | ^1.6.0 | frontend | shadcn Tooltip imports primitives from the monolithic `radix-ui` package; keep Tooltip styling in `src/components/ui/tooltip.tsx` aligned with VYMPEL tokens. |
| `org.springframework.boot` | 4.0.8 | backend | Build uses Java 17 toolchain; run with the Gradle wrapper. The 4.0.8 dependency management resolves Spring Framework 7.0.9 and Jackson 3.1.x under `tools.jackson.*` (current security override 3.1.7, with the legacy 2.x BOM aligned to 2.21.7); new code must not assume the old `com.fasterxml.jackson.databind` namespace. A Spring bean with more than one constructor must explicitly mark the injection constructor with `@Autowired`. Do not pin older managed Spring/Jackson artifacts around it. |
| `org.apache.tomcat.embed` | 11.0.25 (managed-property override) | backend | Spring Boot 4.0.8 otherwise resolves 11.0.24, which the release image scan rejects for the security-constraint fixes published in 11.0.25. Override only `tomcat.version`, verify all Tomcat embed modules remain aligned through `dependencyInsight`, rerun the full backend suite/JAR, and require the image Trivy gate before publication. |
| `org.jsoup:jsoup` | 1.23.2 | backend | Use only for bounded server-side marketplace HTML parsing after URL/fetch defenses. Prefer JSON-LD Product data, constrain DOM fallbacks, and never treat scraped text as trusted HTML or a reason to create reference data. |
| `spring-boot-starter-data-redis` | Spring Boot managed | backend | Production abuse state uses atomic Lua counter/expiry operations. Redis must be shared, TLS-protected, authenticated/ACL-scoped, monitored, and configured with deliberate persistence/memory/eviction behavior. |
| `logback-classic` | Spring Boot managed | backend | File appenders are configured in `logback-spring.xml`; use project `SensitiveDataMaskingLayout`, valid Logback classes for the managed version, and finite context tests after config changes. |
| `liquibase-core` | managed plus starter | backend | Schema is migration-owned; do not rely on Hibernate auto-DDL. |
| `io.jsonwebtoken` | 0.12.6 | backend | Access and refresh types are parser-separated; every token requires issuer, audience, subject, jti, iat, and exp. Non-local `VYMPEL_JWT_SECRET` is at least 48 high-entropy characters, has no usable base fallback, and must differ from the limiter HMAC secret. |
| `software.amazon.awssdk:s3` | 2.25.0 | backend | Config is S3-compatible MinIO style with path-style access. |
| `next` | 16.1.3 | CRM frontend | The separate `vympel_crm` app has its own install/build/lint lifecycle and runs dev on port `3001`. |
| `vitest` | ^3.2.7 | CRM frontend | Finite Node-environment auth/client tests use an explicit `@` alias in `vitest.config.ts`; esbuild process startup may require running outside the restricted desktop sandbox. |

## Environment & Setup Gotchas

* A PowerShell-only helper can leave `$LASTEXITCODE` null or stale. Validate its actual receipt file and PASS fields explicitly before copying admission evidence or launching an external action. In the 55576ffc release, a missing report-directory copy correctly stopped launch locally before SSH; copying the existing verified off-VM receipt allowed the single remote rollout. Do not infer that a shell exit code of zero means every following command ran.

### Existing GCP staging deployment and verification

* **When to use:** Updating the existing staging VM; see the [2026-11-03 deployment record](deployment/GCP_STAGING_DEPLOYMENT_2026-11-03.md).
* **How:** Verify immutable VM identity and actual resources first. This host has 4 GB RAM and an installed host-ports override, so pass both Compose files and use `--no-deps` for finite migrations and application-only recreation. Compare final persistent container IDs, mounts, ports and limits with the original pre-deployment snapshot. Keep the previous images and exact env for rollback.
* **Backup lesson:** Reject changing live MinIO copies. A bounded backend/MinIO pause produced a consistent copy; verify database restore, object hashes and application reads in an isolated internal recovery project before admission. Keep encrypted off-VM recovery material with its DPAPI-protected key and verified decryption evidence.
* **Verifier mistakes:** `nginx -T` writes configuration to stdout and syntax diagnostics to stderr; compare configuration stdout and check exit status separately. An unbounded `OutOfMemoryError` search falsely matches the normal JVM option `-XX:+ExitOnOutOfMemoryError`; use exception-name boundaries plus Docker OOM state, and test the detector against actual logs and real error examples before deployment. These two mistakes caused unnecessary application rollbacks in this task.
* **Access lesson:** IAP reachability alone does not establish SSH access. Changing `enable-oslogin` alters login policy and required separate explicit approval; scope it to the verified VM and register a key with bounded expiry.
* **Expired-key renewal (2026-11-03):** The two-hour registration expired while the account, POSIX profile, instance OS Login and IAP remained valid. `gcloud compute os-login describe-profile` returns a `loginProfile` wrapper; unwrap it before reading keys or the projection can misleadingly return null. With explicit approval, re-register the existing public key using `--ttl=1h`, verify its fingerprint/absolute expiry, and use a separate IAP tunnel plus pinned host key. Registration belongs to the user profile, not only the `--project` VM; keep all use scoped to the approved instance. Do not change IAM/metadata or silently renew again.
* **Read-only verifier correctness:** Actual installed single-VM service is `storefront`; `public` belongs to another Compose topology. Root reading the deployment-owned checkout needs per-command `git -c safe.directory=/opt/vympel/repository`; do not persist a global exception or misreport an ownership error as source drift. Both errors were corrected locally before admission passed. Compare full private rendered config/env against retained d8 snapshots without printing secrets. The historical MinIO container tag can differ from the configured GHCR mirror while its proven binary/ID remains unchanged; do not recreate a data service to normalize the tag.
* **Backup admission scope:** Fresh read-only checks verified existing dump/archive SHA-256, readable archive contents, historical restore PASS and all 251 bucket files; internal MinIO telemetry metadata is mutable and excluded from live-file equality. The existing d8 backup gate passed the default 24-hour age bound. This is not a newly created backup or automatically valid evidence for another release; candidate activation still needs truthful release-scoped admission and final freshness checks.

* If an upstream support registry stops serving a pinned image, do not bypass the availability gate or silently substitute a new binary. With explicit user authorization, validate cached OCI indexes/child manifests/config/layers against recorded digests, mirror the existing platform content into owned packages and pin the new index. An index limited to available required architectures has a different digest even when each child is unchanged. Ensure packages permit anonymous reads before credential-free CI; see `docs/deployment/MINIO_IMAGE_MIRRORS.md`.

* Spring Boot 4 imports separate `jackson-2-bom.version` and `jackson-bom.version` properties. Security patching must align each family as a BOM (currently 2.21.7 / 3.1.7), retain the correct namespace and rerun backend HTTP/auth/migration tests. A digest-pinned JRE image can still contain old OS packages: explicitly install/upgrade `libbrotli1`, `libssl3` and `openssl` alongside curl, then require the unchanged image vulnerability gate. Ubuntu fixes published after the last release turn an `ignore-unfixed` finding into a blocking one (CVE-2026-111497 in `libbrotli1` stopped the 4a0e1a9 publication gate), so add the fixed package to that list instead of ignoring it.

* After changing native/optional npm dependencies on Windows, validate a clean Linux `npm ci` with the Docker-pinned Node version. Existing node_modules can hide omitted platform/peer lock entries. Repair lock metadata in an empty directory, retain existing versions, and copy every postinstall script into the Docker dependency stage.

* Next.js 16 blocks optimization of images resolving to private/loopback addresses even when `remotePatterns` allows the origin. For this local MinIO stack, storefront `images.dangerouslyAllowLocalIP` is true only when `NEXT_PUBLIC_APP_ENV=local`; staging, production, and unset modes keep it false. Keep `remotePatterns` restrictions and verify an actual `/_next/image` request, not only direct MinIO HTTP.
* When Docker Desktop fails successively on `Docker/run/dockerInference` and `docker-secrets-engine/engine.sock`, preserve both socket directories in the same stopped-Docker cycle before restarting. A partial startup recreates the first socket, so repairing one directory per restart can alternate the errors. The 2026-10-17 recovery renamed only the confirmed runtime directories, kept all volumes/settings, and restored the existing database and media.

* Frontend commands must run in `vympel_front`.
* CRM commands must run in `vympel_crm`.
* Backend commands must run in `vympel_back`.
* Root `compose.yml` is the authoritative local topology. `vympel_back/docker-compose.yml` only includes it for compatibility; do not duplicate service definitions there.
* Root `.env` must live beside root `compose.yml`; Compose loads it automatically, but IntelliJ/Spring Boot and sibling Next processes do not. Keep working values in ignored `.env`, keep root `.env.example` blank/placeholder-only, and use `docker compose config` with assertion-only output to verify resolution without leaking credentials.
* Full Docker and IntelliJ hybrid mode intentionally use different endpoints. Docker backend values are `postgres:5432`, `redis:6379`, `minio:9000`, and `public:3000`; explicit Spring `local` fallbacks are `localhost:5433`, `localhost:6379`, `localhost:9100`, and `localhost:3000`. Runtime environment variables override `application-local.yml`; outside local/test, base configuration remains empty and the validator fails closed.
* IntelliJ Run/Debug Configuration must explicitly set `SPRING_PROFILES_ACTIVE=local`. That is the only required IDE environment entry while the checked local-profile fallbacks are suitable; developers may override any `VYMPEL_*` value in the run configuration without editing committed configuration.
* When rotating the local PostgreSQL credential in root `.env` while reusing `postgres-data`, also alter the existing `vympel_local` role credential before recreating the container; changing `POSTGRES_PASSWORD` does not rewrite an initialized PostgreSQL volume. Never solve this by silently deleting named volumes.
* Local CMS revalidation is a two-process contract: Docker root `.env` passes one server-only value to backend and public containers, while hybrid mode pairs the backend local-profile fallback with ignored `vympel_front/.env`. Never rename it to or mirror it through a `NEXT_PUBLIC_*` variable.
* Local ADMIN bootstrap is opt-in through `VYMPEL_BOOTSTRAP_ADMIN_ENABLED=true` in ignored root `.env`; Compose forwards the four server-only variables only to backend. IntelliJ must receive the same variables explicitly because it does not load root `.env`. Changing the configured password after creation does not rotate or reset the existing account; use the protected CRM user-management flow or an intentional local database action instead.
* Full Docker startup is `docker compose up -d --build --wait`; ordinary cleanup is `docker compose down`. `docker compose down -v` destroys PostgreSQL/Redis/MinIO/log volumes and must remain an explicit manual reset.
* Docker Desktop 4.60.1 can fail before the engine starts when stale Windows AF_UNIX entries under `AppData\Local\Docker\run` or `AppData\Local\docker-secrets-engine` cannot be removed. Stop Docker/WSL, preserve the exact runtime directory by renaming it, and disable the optional Model Runner if the failing component is the inference manager; then restart and verify both client and server versions. Never use factory reset for this symptom because it would discard unrelated Docker state.
* Docker Desktop may serve an ARM64-cached `redis:7.4-alpine` image on an amd64 host. For local Compose and the Redis Testcontainers integration test only, pass `--ignore-warnings ARM64-COW-BUG`; keep production/native Redis protection unchanged.
* While finalizing a brand-new unreleased Liquibase changeset, a long-lived local/test PostgreSQL database may retain an earlier draft checksum. Finalize the file first, then clear only that exact unreleased `databasechangelog` row's checksum so Liquibase records the final value. Never clear or alter checksums for a released/applied history row; released migrations require a new forward changeset.
* Docker defaults are public `3200`, CRM `3201`, backend `8080`, PostgreSQL host `5433`, Redis `6379`, and MinIO API/console `9100`/`9101`. Conventional hybrid npm ports remain `3000`/`3001`; isolated QA may use `3100`/`3101`, but those listeners and their task-owned working copies must be closed during final cleanup.
* The backend container receives the explicit `local` Spring profile plus `postgres:5432`, `redis:6379`, `minio:9000`, and `public:3000`. Never use host-published ports for service-to-service calls.
* Browser-facing API/media values use published localhost ports and public `NEXT_PUBLIC_*` values are compiled during the Next build. CMS/S3/database/JWT/limiter secrets are server-only and must never use `NEXT_PUBLIC_*`.
* Local MinIO client traffic uses `http://minio:9000`; generated browser links use `http://localhost:9100`. The finite initializer creates `dev-backet` idempotently and sets anonymous download only for this local bucket.
* Docker CORS defaults to exact origins `http://localhost:3200` and `http://localhost:3201`; hybrid IDE mode uses `3000` and `3001`. Non-local startup still requires injected exact HTTPS origins.
* Backend needs PostgreSQL at host `localhost:5433/vympel_db` in hybrid IDE mode. Base/non-local startup requires injected non-placeholder `VYMPEL_DB_URL`, username, and password.
* If a clean frontend image fails at `npm ci`, validate or regenerate the owning `package-lock.json`; do not copy host `node_modules` or switch the Dockerfile to an incremental install.
* If backend rolling logs fail with permission denied on a fresh volume, verify `backend-logs-init` completed and `/app/logs` is owned by UID 10001.
* If CMS revalidation returns `REQUEST_FAILED` with `HTTP/1.1 header parser received no bytes`, keep the service URL on Compose DNS and verify `PublicCmsCacheInvalidationService` forces HTTP/1.1; do not bypass the network with `host.docker.internal`.
* Backend logs default to `vympel_back/logs` when the process working directory is `vympel_back`. Set `APP_LOG_DIR=/var/log/vympel` on a managed server or `/app/logs` in a backend container and ensure the service user can write there.
* The local backend Compose profile does not mount production logs; a deployed service must mount its configured `APP_LOG_DIR` independently.
* Log archive defaults are 50 MB per segment, 30 days, and 256 MB per log family. Adjust with `APP_LOG_MAX_FILE_SIZE`, `APP_LOG_RETENTION_DAYS`, and `APP_LOG_TOTAL_SIZE_CAP`, not by editing absolute paths into Logback config.
* `VYMPEL_JPA_SHOW_SQL` and `VYMPEL_JPA_FORMAT_SQL` default to `false`; enable them only for bounded local diagnosis because SQL output is noisy and can reveal business data.
* Recommendation stage-3 price matching defaults to 25% through `VYMPEL_RECOMMENDATION_PRICE_BAND_PERCENT`; each native recommendation query defaults to a 1500 ms timeout through `VYMPEL_RECOMMENDATION_QUERY_TIMEOUT_MS`.
* Catalog/facet and recommendation slow-operation logs default to 500 ms through `VYMPEL_SLOW_OPERATION_THRESHOLD_MS`; tune the deployment value instead of adding request-specific or high-cardinality log/metric labels.
* The frontend public API base URL currently points to `http://localhost:8080/api/public`.
* Immediate public CMS refresh requires both sides: backend `VYMPEL_CMS_PUBLIC_REVALIDATE_ENABLED=true`, `VYMPEL_CMS_PUBLIC_REVALIDATE_URL`, and `VYMPEL_CMS_REVALIDATE_SECRET`, plus public frontend server-only `CMS_REVALIDATE_SECRET` with the same value. Non-local startup fails closed when this contract is disabled/missing/weak; local hybrid mode targets the public app on localhost, while tests disable delivery unless they opt in. Do not use a `NEXT_PUBLIC_*` secret. The durable job handles transient failures and the short tagged cache window remains a safety net.
* CMS media cleanup defaults to a 24-hour grace period, a bounded daily batch, and bounded storage timeouts/backoff. Local/test disable the schedule; use the ADMIN dry-run before any explicit cleanup. A dry-run candidate is evidence of zero DB references at that instant, not permission to delete without environment-specific object/public/CRM confirmation.
* The CRM API base URL is always required through `NEXT_PUBLIC_CRM_API_BASE`; local development supplies it in ignored `vympel_crm/.env`, because even a development-only source fallback can be retained in a production client bundle.
* CRM dev server runs on `http://localhost:3001`; backend CORS must include that origin.
* CRM refresh cookies default to `SameSite=Lax`, path `/api/crm/auth`, and `Secure=true` in base configuration. Local HTTP must explicitly activate Spring profile `local`, whose host-development fallbacks include `Secure=false`. Production must never activate `local`, must use HTTPS, preserve a same-site CRM/API deployment, and use exact non-wildcard CORS origins.
* Non-local abuse control requires `VYMPEL_RATE_LIMIT_STORAGE=redis`, a protected `rediss://` `VYMPEL_REDIS_URL`, an independent strong `VYMPEL_RATE_LIMIT_HMAC_SECRET`, and the exact ingress ranges in `VYMPEL_TRUSTED_PROXY_CIDRS`. Memory mode is local/test only.
* Root `.env.example`, `vympel_back/.env.example`, and `vympel_front/.env.example` contain placeholders/key examples only. Never add deployed secrets to those files, a Dockerfile, Compose environment values, or `NEXT_PUBLIC_*` variables.
* Product uploads default to 10 MB per file and 101 MB per multipart request through `VYMPEL_MULTIPART_MAX_FILE_SIZE` and `VYMPEL_MULTIPART_MAX_REQUEST_SIZE`; keep these aligned with CRM/ObjectStorageService limits.

## Step 8 Durable Security, Privacy, Performance, and Observability Rules

### Test browser response headers as real responses

* **When to use:** Any public/CRM Next configuration, dependency, external origin, static-delivery, or ingress change.
* **How:** Keep the policy in the owning `security-headers.mjs`; run both the unit policy matrix and bounded production server probe against HTML, static chunks, first-party API, and public assets.
* **Why:** Header presence on one HTML route does not prove static/API coverage, production policy, or cleanup.

### Build CSP from measured exact origins

* **When to use:** Adding an API, media host, analytics destination, font, frame, or other browser resource.
* **How:** Add the exact HTTP(S) origin through configuration, stage with `SECURITY_HEADERS_CSP_MODE=report-only`, observe violations, then enforce. Never add `*` or production `unsafe-eval` as a shortcut.
* **Why:** A narrow measured allow-list limits injection/exfiltration without silently breaking required resources.

### HSTS belongs at production HTTPS ingress

* **When to use:** Production TLS deployment.
* **How:** Emit HSTS only at the TLS terminator after every covered subdomain is HTTPS; local HTTP and Next application tests must see no HSTS. Treat preload as a separate approval.
* **Why:** Application code cannot know whether the external request and subdomain estate satisfy HSTS safety.

### Minimize analytics before pseudonymizing it

* **When to use:** Adding or changing product/customer behavior analytics.
* **How:** Persist only necessary business dimensions and time. Do not retain raw IP, full User-Agent, account link, session identifier, or arbitrary metadata when aggregate product/event/time answers the question. An ephemeral limiter/dedup key is not an analytics column.
* **Why:** Hashing unnecessary identifiers preserves linkability and does not satisfy data minimization.

### Enforce retention in bounded code

* **When to use:** Any analytics/audit/event table with a retention promise.
* **How:** Use a configurable cutoff, dry-run count, transaction/advisory lock, bounded delete batches, deletion metric, integration test, and first-deployment rehearsal. Documentation without scheduled enforcement is not a retention control.
* **Why:** Prevents indefinite drift and avoids multiple instances launching unbounded cleanup together.

### Gate static assets and route payloads

* **When to use:** Adding/replacing public images, fonts, or meaningful frontend dependencies.
* **How:** Preserve crops/dimensions, optimize only an explicit repository-owned allow-list, keep runtime uploads separate, run `npm run test:budgets:ci` after both builds, and require a documented exception. Measure representative production route transfer as well as repository bytes.
* **Why:** A small source diff can create a large user download; a tested failure fixture proves the gate can actually reject regression.

### Expose minimal anonymous health only

* **When to use:** Kubernetes/ingress/load-balancer probes.
* **How:** Permit only named liveness/readiness groups, hide details, protect all other Actuator paths, include only dependencies required by the documented availability policy, and restrict probes at the network edge.
* **Why:** Operators get a useful signal without publishing environment/component inventory.

### Scrub first-party client telemetry

* **When to use:** Reporting browser errors, API failures, or Web Vitals.
* **How:** Default to disabled/no-op; use same-origin collection unless a reviewed provider is configured. Remove tokens, cookies, auth headers, emails, phones, IPs, URL queries, passwords, secrets, and form/review/request text; bound payload/message sizes and retention. Do not elevate routine 400/404/429 responses.
* **Why:** Error tools otherwise become a second uncontrolled copy of private input and credentials.

### Preserve real backend request IDs

* **When to use:** Mapping backend failures into public/CRM typed errors, support UI, or telemetry.
* **How:** Prefer structured error `requestId`, fall back to `X-Request-Id`, propagate it through typed clients, and display/report it only for suitable unexpected failures. Never fabricate a support reference.
* **Why:** One identifier joins customer diagnostics to backend logs without exposing bodies or personal identity.

### Sample Web Vitals with normalized routes

* **When to use:** Browser performance telemetry.
* **How:** Capture LCP/INP/CLS/FCP/TTFB with bounded configurable sampling, replace dynamic IDs/queries with low-cardinality route shapes, and measure bundle budgets after telemetry changes. Errors follow separate deduplication and must not be accidentally sampled away.
* **Why:** Prevents metric-cardinality and bundle regressions while retaining actionable field signals.

### Reject unsupported catalog sort tokens

* **When to use:** Public catalog query changes.
* **How:** Map an exact server-owned token allow-list; omitted/blank may use the default, but every unsupported nonempty/case-variant token returns stable 400 `INVALID_SORT`. Keep a deterministic tie-breaker and never bind arbitrary property names.
* **Why:** Silent fallback hides contract bugs and generic sorting exposes internal fields/performance behavior.

### Localize accessible names like visible copy

* **When to use:** Landmarks, icon-only controls, pagination, carousels, search, breadcrumbs, meaningful image alt, dialog/error controls, and shared inputs.
* **How:** Add RU/KZ/EN values to the existing message architecture or require localized props. Do not keep a generic English fallback that can leak after locale switching; decorative images keep empty alt.
* **Why:** Assistive-technology users must receive the active locale without adding unnecessary visible text.

## Step 9 Durable Verification and Release Rules

### Clean audit artifacts by proven ownership, not by filename

* **When to use:** Removing verification copies, test databases, containers, logs, or generated folders from a dirty multi-repository workspace.
* **How:** Read the recovery/final reports first; inventory hidden files, Git boundaries, ignore rules, processes, ports, Docker mounts/volumes, and evidence locations. Hash-compare temporary source copies to working trees while excluding generated caches. Resolve and validate exact filesystem paths before recursive deletion. Remove only containers/volumes/processes whose task ownership is established, then re-audit the active stack and evidence counts. Never run broad Git or Docker cleanup when unrelated state is present.
* **Why:** This workspace has unusable root/CRM Git metadata, heavily dirty backend/public repositories, shared Docker resources, and release evidence beside ordinary runtime logs. Name-only cleanup can destroy application work, data, or proof.

### Preserve evidence through nested Git ignore boundaries

* **When to use:** Runtime logs are generally ignored, but audit logs under `docs/tasks` are repository-owned evidence.
* **How:** Keep generic `*.log` rules inside each application repository to suppress local launch transcripts, and add explicit root exceptions for `docs/tasks/**/logs/**`. Verify the effective rule with `git check-ignore` whenever a usable repository boundary exists.
* **Why:** Parent `.gitignore` files do not govern an independent nested repository, while a broad root log rule can accidentally hide the final evidence packet if root Git is repaired.

### Consolidate nested Git through reversible metadata moves

* **When to use:** Replacing the unusable root plus dirty nested repositories with one clean root baseline while current source and index state must remain recoverable.
* **How:** Inventory every `.git` file/directory outside generated trees with optional Git locks disabled; record branches, remotes, reachable commits, staged/unstaged/untracked counts, and `fsck` results. Choose a unique same-drive backup root outside the workspace, preserve each literal `.git` directory under an app-specific path, prepare reverse mappings and hash/count checks, then request approval immediately before the move. Move metadata only, verify the external copies, and use separate approval gates for root initialization, baseline commit, remote configuration, and push. Build the root `.gitignore` before initialization and keep final-release evidence exceptions after generic log/temp rules.
* **Why:** The working files contain substantially newer uncommitted work than the old histories, the storefront commit is locally unique, and both usable indexes contain staged snapshots plus further unstaged edits. A reversible metadata move preserves every recovery path without forcing old histories or remotes into the requested clean monorepo baseline.

### Start a fresh transaction from after-commit callbacks

* **When to use:** A Spring `TransactionSynchronization.afterCommit` or completion callback needs to read/write repositories.
* **How:** Run the database work through a dedicated `TransactionTemplate` using `PROPAGATION_REQUIRES_NEW`; add a focused regression and a real lifecycle check when the operation also owns object storage.
* **Why:** The original transaction has committed but may still be bound to the thread, so ordinary transactional interception can produce `No active transaction` after a successful HTTP response.

### Build verification copies with the exact runtime environment names

* **When to use:** Isolated Next production builds/runs against a task-owned backend.
* **How:** Public requires both `BASE_API_PUBLIC` and `NEXT_PUBLIC_BASE_API_PUBLIC`; media CSP/rendering requires `NEXT_PUBLIC_MEDIA_ORIGINS`. CRM requires `NEXT_PUBLIC_CRM_API_BASE`. Set them before `next build` because public client values are compiled into the bundle; then verify a real data page, not only the home shell.
* **Why:** A successful build with generic or wrong variable names can silently target the wrong API and make browser/a11y evidence test an error state.

### Audit the complete dependency graph after a security update

* **When to use:** Any frontend framework/security dependency upgrade.
* **How:** Never apply `npm audit fix --force` automatically to a framework application. Inspect `npm ls`/`npm explain`, prefer a supported stable framework update, and use a package-owner-scoped override only when no stable framework release fixes the graph and compatibility is proven. Run clean `npm ci`, the installed-graph assertion, finite tests/build/security gates, `npm audit --omit=dev`, full `npm audit`, and native runtime checks inside the final Linux image. For Next.js `sharp` changes, verify standalone tracing, actual local and allowed-remote `/_next/image` responses, container health, and the configured glibc/musl plus amd64/arm64 package coverage. Document why every transitive override exists and keep Next and `eslint-config-next` aligned.
* **Why:** Production-only auditing can miss advisory-bearing dev/transitive packages, forced fixes can downgrade the framework, and a lockfile-only native-module change can pass on the host while failing in the release container.

### Bridge a security-patched transitive only at its incompatible owner

* **When to use:** A newly patched transitive release is required by the audit gate but changes the export shape expected by an older, still-supported package owner.
* **How:** Scope the npm override to the exact owner/version, keep the secure transitive exact, and run a fail-closed postinstall bridge that verifies both reviewed versions, patches only the known import, and executes a representative API assertion. Copy that bridge into the Docker dependency stage before `npm ci`, then prove clean host and Linux/Alpine installs, lint, tests, builds, and full/production audits.
* **Why:** A global override can make the audit green while silently breaking unrelated consumers. Exact owner/version checks keep the temporary compatibility boundary narrow and force a deliberate review when upstream packages change.

### Refresh advisory-driven patches without broad framework churn

* **When to use:** The immutable-image workflow starts failing an unchanged npm audit gate because newly disclosed advisories affect compatible transitive releases.
* **How:** Confirm publication stopped before registry preflight, inspect each owner with `npm ls`/`npm explain`, and update only compatible patched leaves. The 2026-08-10 remediation moved the reviewed minimatch bridge to `brace-expansion` 5.0.9 and Next's scoped PostCSS override to 8.5.26. The 2026-09-11 remediation aligned Next and `eslint-config-next` at 16.3.4, raised sharp to 0.35.4, and pinned compatible `js-yaml` 4.3.2 plus public-only SVGO 3.3.5; it deliberately left the moderate Vitest advisory for a separately reviewed major upgrade because the release threshold is high. Re-run npm-10 clean installs, both full and production-only audits, the owning tools, production builds, and the complete release workflow before publishing a new SHA.
* **Why:** Advisory data changes independently of application code. A narrow lock/override update preserves the reviewed Next/React contract and prevents either bypassing a security gate or performing an unnecessary framework upgrade.

### Generate frontend lockfiles with the release npm major

* **When to use:** Updating either Next application's lockfile on a workstation whose npm major differs from the `node:22-alpine` dependency stage.
* **How:** Regenerate and clean-install with npm 10.9.8 (the current container version), then require the Linux Docker/build-only gate before publication. Preserve platform-conditional optional peer records such as `@emnapi/core`, `@emnapi/runtime`, and the nested `@swc/helpers`; do not accept a host-only `npm ci` as proof.
* **Why:** A newer host npm can normalize those records away while still passing a normal Windows `npm ci`. npm 10 in the Linux dependency stage then rejects the lockfile as out of sync before application build, as runs `31380881311`, `33892249035`, and `33892249075` demonstrated. After any security-only lock refresh, run a clean disposable Linux Node 22/npm 10 install before committing.

### Keep package managers out of standalone Next runtime images

* **When to use:** Building the storefront or CRM production image from the shared pinned Node Alpine base.
* **How:** Keep npm in dependency/build stages only. In the runtime stage, upgrade the fixed Alpine `libcrypto3`/`libssl3` packages, remove `/usr/local/lib/node_modules/npm` plus the npm/npx launchers, then copy the standalone app and run it as `node`. Validate the final image with the release workflow's Trivy `os,library` HIGH/CRITICAL policy; an application-level `npm audit` does not cover base-image tooling or OS packages.
* **Why:** The standalone server needs `node`, not a package manager. RC.12 showed that unused bundled npm dependencies and stale base OpenSSL packages can block publication even when both application production audits are clean.

### Run accessibility scans against configured real data

* **When to use:** Release accessibility verification for catalog/product/admin views.
* **How:** Build with the real isolated API origins, open representative localized data routes, then run axe and manual keyboard/focus/heading/landmark/overflow/alt checks. Retain earlier failing scans as defect evidence and rerun after every semantic fix.
* **Why:** Error/empty pages can pass while real product-card heading order or labeled rating markup still fails.

### Map route locale separately from HTML language

* **When to use:** Setting `<html lang>` for the legacy `/kz` route.
* **How:** Use `toHtmlLanguage`: `kz` maps to ISO language `kk`; `ru` and `en` map directly. Keep route URLs unchanged and test all supported values.
* **Why:** Route compatibility and standards-correct document language are separate concerns.

### Keep screenshot extensions consistent with capture bytes

* **When to use:** Browser automation returns raw screenshot bytes.
* **How:** Inspect the magic bytes and store JPEG as `.jpg` or PNG as `.png`; update the screenshot index after any normalization.
* **Why:** Some browser capture APIs return JPEG even when a `.png` path is supplied, which can confuse renderers and evidence tooling.

### Treat staging readiness and production approval separately

* **When to use:** Closing a full-system verification task.
* **How:** Allow **READY FOR STAGING** only when no Must-fix application issue remains. Keep migration-history drift, TLS/HSTS/Redis/backups/alerts, real CMS revalidation, and SEO decisions as explicit production conditions with owners/checklist items.
* **Why:** Local correctness evidence cannot prove deployment infrastructure or authorize an unattended production rollout.

### Keep frontend image configuration split by visibility

* **When to use:** Building standalone storefront or CRM images for a target environment.
* **How:** Compile only browser-visible API/media/environment/release values through `NEXT_PUBLIC_*`; keep internal SSR URLs and CMS revalidation HMAC server-only. Rebuild the frontend image whenever a compiled public origin changes.
* **Why:** Next.js embeds public values at build time, while secrets in a public variable become browser-readable.

### Run migrations as a finite release job

* **When to use:** Deploying backend replicas from an immutable image.
* **How:** Start the same backend image once with Liquibase enabled, scheduling disabled, no published port, and `VYMPEL_MIGRATION_ONLY=true`; verify `databasechangelog`, then close the context and start regular replicas with Liquibase disabled. Keep the normal web application type because this project's `SecurityConfig` requires `HttpSecurity` during context creation. Use new forward-fix changesets rather than editing applied history.
* **Why:** A single bounded migration owner avoids concurrent replica migration races and separates schema failure from application promotion.

### Use one full commit SHA across independent images

* **When to use:** Releasing backend, storefront, and CRM together.
* **How:** Tag all three image boundaries with the same full 40-character Git SHA, record registry digests in the release manifest, and roll applications back only to an explicitly supplied compatible prior SHA.
* **Why:** The deployment is reproducible and auditable without coupling the applications into one image or relying on mutable `latest` tags.

### Prove preview indexing policy on the exact published image

* **When to use:** Publishing a publicly reachable preview/staging storefront on a real domain while search indexing is not approved.
* **How:** Compile and retain `SITE_INDEXING_ENABLED=false` explicitly, record the boolean in per-image metadata and the consolidated manifest, then run `deployment/scripts/verify-preview-indexing.sh` against the exact SHA-tagged runtime on every published platform. Require `X-Robots-Tag: noindex, nofollow`, page noindex metadata, no canonical/alternate/social discovery metadata, no sitemap advertisement in robots, and no sitemap locations. Keep `NEXT_PUBLIC_SITE_URL` only as the preview URL-construction origin; it is not production canonical approval.
* **Why:** A valid `.kz` hostname can be crawled immediately, and build logs or source defaults alone do not prove the immutable image retained the fail-closed policy.

### Match dumped HTTP headers portably in shell gates

* **When to use:** Inspecting headers written by `curl --dump-header` in Linux CI or cross-platform local tests.
* **How:** Treat the line terminator as POSIX whitespace, for example `[[:space:]]*$`; do not use `\r?` with `grep -E`, because GNU ERE does not interpret `\r` as a carriage-return escape. Wrap required matches in explicit `if ! grep ...` diagnostics so a failed immutable-image gate identifies the missing contract.
* **Why:** HTTP header files use CRLF. Windows/MSYS normalization can make a non-portable regex pass locally even though the same exact-image verification fails on Linux runners.

### Bootstrap ADMIN once, then disable it

* **When to use:** A controlled environment has no initial ADMIN.
* **How:** Supply temporary `VYMPEL_BOOTSTRAP_ADMIN_*` secrets externally, enable for one deployment, verify login, disable bootstrap, rotate/remove the secret, and redeploy. Existing ADMIN users must cause no write or password reset; an existing non-admin email is a hard failure.
* **Why:** Idempotence supports restart/concurrency while avoiding a permanent privileged credential rotation mechanism.

### Make CMS delivery retries operation-idempotent

* **When to use:** A signed CMS revalidation request may succeed at the storefront while the backend times out before receiving the response.
* **How:** Preserve the backend operation request ID, re-sign every retry with a current timestamp, and let the storefront return success for the same valid request ID/version/page. Reject reuse of that ID for a different page, and keep timestamp-skew/HMAC validation on every delivery.
* **Why:** A lost response must not turn an already-applied invalidation into a permanent replay failure; the isolated RC rehearsal found this exact boundary.

### Assert concurrent outbox transitions at both edges

* **When to use:** An integration rehearsal observes a durable retry row immediately after the API schedules it while a background worker is polling the same row.
* **How:** At the immediate boundary, accept the documented queued state or its already-claimed processing state with a positive attempt count. At the terminal boundary, still require `SUCCEEDED`, the minimum retry attempt count, and the externally visible freshness result.
* **Why:** Requiring the queued state at one instant races the legitimate worker claim. Accepting only documented adjacent states while retaining the terminal attempt/content assertions proves the retry contract without making runner scheduling part of the contract.

### Fail closed for unrecoverable Liquibase history

* **When to use:** A target database contains an executed changeset whose exact path/body/checksum artifact cannot be recovered.
* **How:** Never invent or rename the changeset and never edit `databasechangelog`. Query the row before migration; require a separate accountable acceptance that exactly matches ID, author, filename, checksum, execution type, and release SHA, or block deployment.
* **Why:** Recreating only the remembered intent can cause checksum drift or duplicate data while hiding an unreviewed production-history condition.

### Treat canonical site origin as compiled public configuration

* **When to use:** Building the public Next.js image with canonical metadata, language alternates, sitemap, or robots.
* **How:** Require origin-only `NEXT_PUBLIC_SITE_URL` at build time and retain the same value at runtime. Generate RU/KZ/EN routes with `kk` as the KZ HTML language, include active public content only, and fail sitemap generation when backend catalog data is unavailable instead of returning a misleading partial success.
* **Why:** Next compiles static metadata into the image, and search-engine discovery must not publish a placeholder domain or incomplete fake sitemap.

### Rehearse destructive operations only in namespaced disposable resources

* **When to use:** Backup/restore, revalidation-failure, and reverse-proxy release proofs.
* **How:** Prefix every container/network/volume/data record with a random RC namespace, resolve exact cleanup targets, use `finally` cleanup, and inventory leftovers. Never prune Docker globally or reuse user-owned databases/volumes.
* **Why:** Release proof can exercise realistic failures without touching the developer's persistent PostgreSQL, Redis, MinIO, or running application stack.

### Parse CI YAML without object deserialization

* **When to use:** Syntax-checking workflow, Compose, and manifest YAML that uses anchors/aliases.
* **How:** Use `Psych.parse_file` for Ruby syntax validation and pinned `actionlint` for GitHub Actions semantics. Do not use modern `YAML.load_file` defaults for this gate because alias deserialization is disabled and rejects valid Compose anchors.
* **Why:** This avoids a remote-only false failure while retaining strict syntax and workflow validation.

### Isolate standalone and reusable CI concurrency

* **When to use:** A component workflow runs on `push` and is also invoked with `workflow_call` from an aggregate gate.
* **How:** Include `${{ github.workflow }}` as well as `${{ github.ref }}` in the concurrency group. Keep cancellation enabled for superseded runs within the same workflow/ref, but do not let the aggregate caller cancel the standalone component evidence.
* **Why:** A ref-only group caused GitHub to cancel all three standalone component runs as soon as Full Release Gate invoked the same workflows.

### Preserve wrapper executable modes in a Windows-authored monorepo

* **When to use:** A script or Gradle wrapper is executed directly on Linux CI after being consolidated or committed from Windows.
* **How:** Verify the Git index mode with `git ls-files -s`; `vympel_back/gradlew` and directly invoked deployment scripts must be `100755`. Use an explicit index mode change when the Windows filesystem cannot represent POSIX execution bits.
* **Why:** The first real Backend CI run stopped at `./gradlew: Permission denied` before any test could execute even though local `gradlew.bat` passed.

### Resolve native commands portably in PowerShell rehearsals

* **When to use:** The same `.ps1` release rehearsal runs in Windows PowerShell locally and `pwsh` on an Ubuntu GitHub runner.
* **How:** Resolve native applications with `Get-Command <name> -CommandType Application | Select-Object -First 1`; prefer the Windows `.exe` name when present and fall back to the portable name. Invoke the single resolved path rather than hardcoding `docker.exe` or `curl.exe`.
* **Why:** Windows-only executable names passed every local rehearsal but failed immediately on the real Ubuntu full-release runner; Ubuntu can also return both `/usr/bin` and `/bin` aliases, so the resolved value must be singular.

### Separate image-build evidence from publication authority

* **When to use:** CI must prove immutable release images build before a registry and credentials are approved.
* **How:** Let relevant `main` changes run the image workflow with non-secret placeholder build URLs and `push=false`; retain GHCR publication only behind `workflow_dispatch`, an explicit boolean input, the reusable same-commit Full Release Gate, and the repository-provided `GITHUB_TOKEN`.
* **Why:** This produces real remote build metadata without accidentally granting a push or coupling validation to a hosting provider.

### Gate GHCR publication on the exact reusable release gate

* **When to use:** Publishing any backend, storefront, or CRM image to the canonical GitHub Container Registry packages.
* **How:** Keep ordinary `main` runs build-only. Accept publication only from `workflow_dispatch` with `publish_images=true` in the canonical repository; run the reusable Full Release Gate first; authenticate to `ghcr.io` with repository `GITHUB_TOKEN`; reject any existing SHA or release tag; apply repository-owned OCI labels; attest the pushed digest; then pull, inspect, and run the exact SHA references before emitting a digest-complete manifest. If a release tag is supplied, require the workflow ref and tag target to match the exact commit. Never move `v1.0.0-rc.1`, publish `latest`, or rely on a custom Actions write token.
* **Why:** Manual intent alone is not proof that the source passed security/component/deployment gates. Binding authorization, Git ref, image tag, registry digest, attestation, and runtime evidence prevents an unverified or silently retagged image from becoming release input.

### Cold-check release support images before application publication

* **When to use:** A release rehearsal depends on third-party database, cache, object-storage, proxy, or initializer images in addition to the three application images.
* **How:** Enumerate every non-application image from the authoritative local Compose topology and inspect the registry for both `linux/amd64` and `linux/arm64` inside the reusable Full Release Gate. Pin vendor images that must remain byte-stable to immutable multi-architecture index digests and verify every Compose topology uses the approved references. MinIO Server uses `quay.io/minio/minio:RELEASE.2025-09-07T16-13-09Z@sha256:14cea493d9a34af32f524e538b8346cf79f3321eff8e708c1e2960462bd8936e`; the Client initializer uses `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z@sha256:a7fe349ef4bd8521fb8497f55c6042871b2ae640607cf99d9bede5e9bdf11727`.
* **Why:** A warm developer cache allowed the unavailable Docker Hub `minio/mc` and `minio/minio` tags to appear healthy, while successive cold post-publication runners failed before application startup after all three immutable application indexes had already been pushed.

### Separate package write and deployment read credentials

* **When to use:** GHCR packages remain private and a deployment host must pull them.
* **How:** GitHub Actions publishes with its short-lived repository `GITHUB_TOKEN`. Deployment hosts use a dedicated external credential with only `read:packages`, passed to `docker login --password-stdin` outside Git/Compose/logs. Public packages require no pull credential but expose image layers to anyone.
* **Why:** A long-lived write token on a server turns a read-only deployment boundary into package-mutation authority and increases credential impact.

### Couple Buildx attestations to registry export

* **When to use:** One image workflow supports both CI-only local loading and later registry publication.
* **How:** Keep provenance and SBOM attestations enabled for the guarded registry-push path; disable them for the `--load` path, which uses Docker's single-image exporter.
* **Why:** Buildx cannot export an attested manifest list through the Docker image loader (`docker exporter does not currently support exporting manifest lists`).

### Prove multi-architecture indexes at the child-manifest boundary

* **When to use:** Publishing one immutable tag for amd64 and ARM64 hosts.
* **How:** Build one OCI index with `linux/amd64,linux/arm64`, read exactly one child digest for each platform from the registry, pull each child by digest, and record index plus child digests. Run separate exact-image Compose rehearsals; on ARM64 require Liquibase/readiness, `os.arch=aarch64`, `process.arch=arm64`, native sharp transforms, and a real Next image-optimization response.
* **Why:** An index digest alone can hide a missing architecture, an attestation-only descriptor, or a platform image that pulls but cannot start.

### Cross-build only architecture-neutral build stages

* **When to use:** A target-platform build spends most of its time in an architecture-independent compiler such as Java/Gradle.
* **How:** Pin only the JAR build stage to `$BUILDPLATFORM` and leave the runtime stage on the implicit target platform. Do not apply this to Next.js dependency/build stages because their standalone output includes target-specific sharp/libvips binaries.
* **Why:** Native Gradle avoids very slow QEMU compilation while the final Temurin runtime still proves the selected amd64 or ARM64 platform.

### Publish frontend ARM64 images on native runners

* **When to use:** A trusted release builds Next.js/Node images for both amd64 and ARM64.
* **How:** Pin Docker's reusable GitHub Builder workflow, distribute `linux/amd64` to `ubuntu-24.04` and `linux/arm64` to `ubuntu-24.04-arm`, publish storefront first, then assemble one signed OCI index per image. Keep QEMU only for bounded post-publication runtime proof.
* **Why:** The RC.3 storefront build ran target-architecture `npm ci` through QEMU, raised target signal 4 (`Illegal instruction`), and hung until cancellation. Native runners exercise the correct npm/sharp packages without relying on CPU emulation during dependency installation.

### Treat a partial multi-repository publication as a failed immutable RC

* **When to use:** Some application repositories receive an RC/SHA image tag before another image fails.
* **How:** Preserve every written tag, mark the candidate incomplete and non-deployable, record the missing image and skipped runtime/manifest gates, fix the workflow on a new commit, and use the next RC number. Run an all-repository absence preflight before the next fan-out. For tagless full-SHA publications, the next `main` commit replaces the next RC number. When the cause is a transient registry error rather than a workflow defect, the commit that records the failed attempt is that new commit. Never re-run failed jobs of the partial run: `c84a28b` lost only its backend amd64 job to a GHCR 401 during cosign attestation signing.
* **Why:** GHCR cannot atomically commit tags across three repositories. Overwriting or retrying the same RC would destroy the evidence binding between source, publication attempt, and registry content.

### Resolve reusable-builder Dockerfiles from the Git context root

* **When to use:** Calling Docker GitHub Builder with a component subdirectory such as `context: ./vympel_front`.
* **How:** Set `file: ./Dockerfile` because the reusable workflow constructs a Git context whose root is already the requested subdirectory. Keep `COPY` paths relative to that same component root.
* **Why:** RC.4 passed every source gate but both native storefront jobs searched for `./vympel_front/Dockerfile` inside the `vympel_front` Git context and stopped before any registry write.

### Keep Dockerfile frontends compatible with Git-checksum contexts

* **When to use:** A pinned distributed builder sends a repository subdirectory as a BuildKit Git context with an exact checksum.
* **How:** Do not retain an obsolete `# syntax=docker/dockerfile:<version>` directive when the Dockerfile uses no external-frontend-only feature. Let the pinned builder select its bundled compatible frontend, or pin a newer frontend only after proving its advertised capabilities in the same reusable workflow.
* **Why:** RC.5's backend selected Dockerfile frontend 1.7.1, which rejected BuildKit 0.31.1's `source.git.checksum` capability before either native architecture build could execute. Storefront and CRM, which used the bundled frontend, built and published successfully.

### Authenticate every registry-writing job independently

* **When to use:** A multi-job GitHub Actions release performs registry writes after the image-builder jobs, such as attaching provenance to a final OCI index.
* **How:** Give the exact job `packages: write`, log into GHCR with `github.actor` and that job's short-lived `GITHUB_TOKEN`, then run the pinned registry-writing action. Never assume a prior job's Docker credential store is shared.
* **Why:** RC.6 built and finalized all three indexes, but every final-index `actions/attest` job failed with `No credentials found for registry ghcr.io`; GitHub-hosted jobs use isolated filesystems and authentication state.

### Scope Redis ARM64 kernel-warning suppression to QEMU rehearsals

* **When to use:** Running the official ARM64 Redis image through binfmt/QEMU on an amd64 Docker Desktop or GitHub runner.
* **How:** Add `--ignore-warnings ARM64-COW-BUG` only in the disposable ARM64 rehearsal override. Never add it to native Oracle Compose; let a real ARM64 host fail closed until its kernel is upgraded.
* **Why:** Redis sees the emulation host's kernel signature and refuses to start even though no native ARM64 kernel is under test. A global suppression would hide the real data-corruption safeguard on staging.

### Budget cold ARM64 application startup separately under QEMU

* **When to use:** Running the complete Spring Boot and Liquibase stack through binfmt/QEMU on an amd64 runner.
* **How:** Extend only the disposable ARM64 rehearsal's health-check start period and Compose wait timeout. Keep the native Oracle Compose health policy unchanged.
* **Why:** The verified cold emulated start applied 77 changesets and took about six minutes; treating emulation latency as a production health requirement would unnecessarily weaken native staging checks.

### Supply public build inputs to every production Next.js build path

* **When to use:** Adding a fail-fast requirement for a browser-visible build-time variable.
* **How:** Search component CI, combined budgets, release builds, Docker builds, and local production-build commands; supply the same safe non-secret environment contract in each production context.
* **Why:** Next.js can evaluate API-client modules during prerendering, so an indirect build such as the combined budget workflow must receive required public values even when the Dockerfile is not involved.

### Make placeholder public builds explicit and non-deployable

* **When to use:** Final domains are not yet owned or approved but registry/build evidence is still required.
* **How:** Keep the Next.js build-time public configuration contract, reject localhost and placeholders by default, require an explicit placeholder acknowledgement for evidence-only publication, and record exact API/media/site/environment values in the published manifest. Require a new immutable RC after final domains are chosen.
* **Why:** Runtime `NEXT_PUBLIC_*` changes cannot repair compiled browser URLs or canonical metadata, while an intentional `.invalid` value is safer and more auditable than an accidental working or loopback host.

### Put a single-VM data plane on private networks behind loopback ingress

* **When to use:** Running Vympel staging on one bounded VM without managed PostgreSQL, Redis, or object storage.
* **How:** Keep PostgreSQL/Redis/MinIO ports unpublished on an internal data network; bind storefront, CRM, backend, and a read-only media gateway only to `127.0.0.1`; let host Nginx own public ports and forwarded headers. Use named volumes, health checks, finite migration/init jobs, restart policies, and resource limits whose persistent totals leave host headroom. On an 8 GiB host, the verified GCP baseline totals 5,440 MiB for long-running containers and leaves 2,752 MiB for Ubuntu, Docker, Nginx, and cache.
* **Why:** Service DNS remains stable and public exposure is minimized without making host Nginx depend on fragile container IP addresses.

### Size Java heap below the container ceiling

* **When to use:** Running the backend and finite Liquibase job with different bounded container memory limits.
* **How:** Use percentage-based container-aware heap sizing with `InitialRAMPercentage=20` and `MaxRAMPercentage=60`. The published Temurin 17 image reports an estimated 1.20 GiB maximum heap under the 2,048 MiB backend limit and 891.31 MiB under the 1,536 MiB migration limit; keep the remainder for metaspace, direct buffers, threads, native libraries, and JVM overhead.
* **Why:** Setting heap equal to the container limit makes the kernel kill a healthy JVM when non-heap/native memory grows.

### Keep local image origins out of deployable Next.js output

* **When to use:** A `next/image` remote pattern is useful only for local MinIO development.
* **How:** Include the localhost remote pattern only when `NEXT_PUBLIC_APP_ENV=local`; staging/production builds receive only the explicitly approved `NEXT_PUBLIC_MEDIA_ORIGINS`. Avoid placeholder origins even in parsing helpers, and require browser API bases instead of compiling local fallbacks. Use the same `verify-frontend-bundle-urls.sh` contract in frontend CI and on the flattened `.next` filesystem of every published platform child to reject reserved `.invalid` URLs and fixed localhost/IPv4/IPv6 loopback destinations. Ignore only Next.js's own templated internal `http://localhost:${...}` machinery, which is not a concrete application destination.
* **Why:** RC.7's storefront image metadata contained no secret/local environment entry, but its server bundle still retained the unconditional `http://localhost` pattern.

### Record public build values by their exact environment names

* **When to use:** Generating the digest-complete manifest for independently built storefront and CRM images.
* **How:** Record the exact `NEXT_PUBLIC_BASE_API_PUBLIC`, `NEXT_PUBLIC_CRM_API_BASE`, `NEXT_PUBLIC_MEDIA_ORIGINS`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_APP_RELEASE`, and `NEXT_PUBLIC_TELEMETRY_ENABLED` values alongside index and child digests; require both frontend metadata records to match before manifest generation.
* **Why:** Friendly aliases can omit a build input or obscure whether a boolean such as telemetry was compiled as requested.

### Treat GCP provisioning as an operator-owned boundary

* **When to use:** Preparing a Compute Engine single-VM target without authority to create cloud resources.
* **How:** Commit provider-neutral Compose/Nginx plus a secret-free GCP env template and manual runbook, but leave project, billing, VPC/firewall, static IP, VM, IAM/SSH, DNS, Certbot, secrets, backups, monitoring, and deployment explicitly unperformed. After publication, pin only the non-secret release SHA and approved public routing values in the template.
* **Why:** A validated deployment contract does not grant authority to mutate Google Cloud, DNS, credentials, or external runtime state.

### Treat Oracle provisioning as an operator-owned boundary

* **When to use:** Preparing source for an OCI Ampere A1 target without authority to create cloud resources.
* **How:** Commit provider-specific Compose/env/Nginx/systemd examples and a manual runbook, but leave tenancy, compartment, VCN/NSG, VM, SSH, DNS, Certbot, secrets, backup policies, and deployment explicitly unperformed. Use an ARM64-verified image before any operator starts the stack.
* **Why:** Reproducible deployment support does not imply authority over the user's cloud account, DNS, credentials, or production state.

### Gate proxy assertions on upstream readiness

* **When to use:** A disposable reverse-proxy test starts multiple independent upstream containers immediately before routing assertions.
* **How:** Poll each upstream from inside its own container with a finite deadline before starting the proxy; keep the proxy health and route assertions separate.
* **Why:** Nginx health can be ready before the last upstream accepts connections, producing a transient 502 that tests orchestration timing rather than routing policy.

### Treat reverse-proxy startup connection resets as not-ready

* **When to use:** Polling a newly started disposable Nginx container through a dynamically published host port.
* **How:** Catch connection refusal/reset only inside the finite health-poll loop, clear the observed health code, wait briefly, and retry until HTTP 200 or the existing deadline. Keep every later routing assertion fail-fast.
* **Why:** GitHub Actions run 30227958950 reached the Nginx health poll while the listener was still settling and curl returned exit 56. Failing immediately bypassed the intended bounded readiness policy even though configuration syntax and upstream readiness had already passed.

### Provision PostgreSQL for the complete backend CI suite

* **When to use:** Run the full Gradle test task, which includes Spring context, Liquibase, CRM auth, and CMS media integration tests.
* **How:** Give each GitHub Actions backend job an isolated PostgreSQL 16 service, wait on `pg_isready`, and point the test profile's `VYMPEL_DB_*` variables to CI-only credentials on loopback.
* **Why:** Unit tests alone do not need PostgreSQL, but the full suite intentionally validates real migrations and persistence; without the service, those contexts fail with connection refusal before their assertions run.

### Own integration-test domain fixtures

* **When to use:** An integration test needs a product or another mutable domain row.
* **How:** Create a namespaced minimal valid entity graph inside the test and delete it in dependency order during teardown; never select an arbitrary row from seed data.
* **Why:** A fresh Liquibase database can correctly contain no products, while a developer database may hide that dependency with pre-existing rows.

### Wait for the final PostgreSQL postmaster

* **When to use:** Start the official PostgreSQL container and immediately run migrations, restore a dump, or start the backend.
* **How:** Require both `pg_isready` and `/proc/1/comm=postgres` within a finite loop. The PID 1 check distinguishes the final postmaster from the temporary initialization server run by the entrypoint.
* **Why:** `pg_isready` can briefly succeed against the initialization postmaster immediately before the entrypoint shuts it down, causing a following `pg_restore` to fail with “database system is shutting down”.

### Use a URL-safe delimiter for release-manifest substitution

* **When to use:** Inject a GitHub run URL into the release-manifest template with `sed`.
* **How:** Keep substitution in `deployment/scripts/generate-release-manifest.sh`, validate the SHA and HTTPS run URL first, use a delimiter such as `|` for the URL, and reject unresolved immutable placeholders in the output.
* **Why:** The first real metadata job passed every substantive gate but failed on `sed: unknown option to s` before it could upload the immutable manifest.

### Tag the exact remotely verified commit

* **When to use:** Evidence/documentation commits follow a release-candidate implementation commit that has already passed every required remote gate.
* **How:** Record the complete workflow run and artifact evidence first, create an annotated RC tag explicitly on the verified 40-character SHA, verify the tag target locally and remotely, and push normally without force. Keep subsequent documentation-only commits on `main` outside the tagged source snapshot.
* **Why:** The tag must identify the code and configuration actually exercised by CI, not a later bookkeeping commit that was never subjected to the same component gates.

### Preserve registry-generated release evidence outside the immutable tag

* **When to use:** A manual publication run succeeds after its source commit and RC tag already exist.
* **How:** Download the consolidated non-secret manifest artifact, verify its commit/tag/run URL, all three index digests, all six platform digests, public build contract, and latest committed Liquibase changeset, then commit the verified manifest under `deployment/releases/<tag>.yml` on `main`. Keep the evidence commit outside the existing release tag. If a generated descriptive field is stale, preserve registry-derived values exactly and correct only the field proven directly from the tagged source, documenting the discrepancy.
* **Why:** Registry digests do not exist until publication, but moving the tag afterward would break the binding between the tag and the source that passed the release gate.

### Derive release evidence from the tagged changelog, not the previous RC

* **When to use:** Generating or preserving a release manifest after the tagged source added Liquibase changes.
* **How:** Read `db.changelog-master.xml` at the tagged commit, follow the included changelog order, and record the final `changeSet` id. Compare it with `database.expected_latest_change` in the workflow artifact before committing durable evidence. Whenever a new final include is added, update the synthetic published-manifest contract assertion to the same identifier so the gate continues to test the generator's derived boundary rather than a stale predecessor.
* **Why:** RC.9 through RC.11 publication artifacts retained an older hardcoded changeset even though their tagged sources had newer final migrations; registry/runtime success does not prove descriptive release metadata is current.

### Cross-check release artifacts against the public registry

* **When to use:** A publication workflow has emitted a digest-complete manifest and the release needs a durable deployable record.
* **How:** Independently inspect every RC-tagged OCI index, confirm its `linux/amd64` and `linux/arm64` children, confirm the full-SHA alias resolves to the same index digest, inspect both platform configs for exact OCI source/revision/version labels, and compare all values with the downloaded manifest before committing it. Reinspect the prior RC tags when required to prove they were not moved.
* **Why:** RC.8 through RC.11 demonstrated that workflow success and artifact generation can be corroborated without trusting either record alone, while preserving the immutability guarantee of earlier candidates.

### Accept a multi-architecture release only after exact-image runtime jobs

* **When to use:** Native platform builders and final OCI indexes have succeeded, but the release still needs deployable evidence.
* **How:** Require authenticated final-index provenance, registry-derived child digests, exact full-SHA pulls, isolated amd64 Compose, and bounded ARM64 Liquibase/Java/Node/sharp/image-optimization checks before generating the consolidated manifest. Preserve the successful artifact under `deployment/releases/<tag>.yml` without moving the tag.
* **Why:** RC.7 demonstrated that successful native builds and index creation are intermediate states; the release boundary is complete only when final references, metadata, both runtimes, and the digest record all pass together.

### Rebuild immutable frontend images when public origins change

* **When to use:** A registry rehearsal compiles loopback or placeholder public URLs into Next.js output and later needs promotion to a real environment.
* **How:** Treat the rehearsal image as non-deployable, approve final public API/media/site origins, create a new immutable Git tag, and publish a new three-image set. Do not retag or overwrite the existing RC.
* **Why:** `NEXT_PUBLIC_*` and canonical site values are build-time inputs. Runtime environment changes cannot reliably correct metadata and browser-visible endpoints already compiled into the image.

### Distinguish GitHub's newest-version badge from a container tag

* **When to use:** Inspecting a GHCR package page after publishing without `latest`.
* **How:** Verify the tags listed on the version itself. The page may label the newest digest “Latest” even when the only actual tags are a full commit SHA and an RC tag.
* **Why:** Treating the UI badge as a mutable `latest` tag can produce a false release-policy finding.

### ❌ Treating a zero-vulnerability install as compatibility proof

* **What happened:** A global `brace-expansion@5.0.8` override cleared the new audit advisory, but ESLint failed because `minimatch@3.1.5` expected the legacy callable CommonJS export.
* **Root cause:** The security release changed its CommonJS export to a named `expand` function, and the initial check stopped at package resolution instead of invoking the owning tool.
* **Fix:** Scope the override to `minimatch@3.1.5`, add the exact-version postinstall compatibility bridge, and verify ESLint plus clean Alpine image builds.
* **How to avoid:** After every transitive override, run the real owner/tool immediately; `npm audit` and `npm ls` prove resolution, not runtime API compatibility.

### ❌ Passing a Compose option bundle through an unquoted shell scalar

* **What happened:** The build-only image workflow succeeded, but the aggregate Full Release Gate rejected its published-image rehearsal with actionlint/ShellCheck SC2086.
* **Root cause:** Multiple `docker compose -f ...` arguments were stored in one scalar and intentionally expanded unquoted, which is ambiguous to static analysis and unsafe if the value ever changes.
* **Fix:** Spell out the fixed Compose file arguments at each invocation, including cleanup, execution, and status checks.
* **How to avoid:** Do not encode multiple shell arguments in one string. Use explicit arguments or a correctly quoted array in a shell that supports arrays.

### Ignore stale CRM responses by request identity

* **When to use:** A CRM screen refetches when filters, pagination, focus, or mutations change while an earlier request can still be in flight.
* **How:** Build an immutable request key from the inputs, capture it before the request, and commit loading/data/error state only when it still matches the latest key. Abort where possible, but keep the identity guard because completion and abort can race. Start effect-owned async work from `queueMicrotask` when the lint contract forbids synchronous state transitions inside effects.
* **Why:** A slow earlier page or filter response must never overwrite the user's newer selection or clear its loading/error state.

### Bound every CRM request

* **When to use:** Calling the protected backend through `src/shared/api/client.ts`.
* **How:** Compose caller cancellation with the client deadline; use 15 seconds for ordinary JSON requests and 60 seconds for multipart uploads. Preserve the one-retry refresh contract and clear every timeout/listener in `finally`.
* **Why:** Hung API calls otherwise leave buttons, lists, and session bootstrap permanently loading and can leak listeners across retries.

### Use semantic link buttons

* **When to use:** A CRM action navigates to another route while visually matching a button.
* **How:** Render `ButtonLink`/an anchor directly. Reserve `Button` for an actual button; never nest a Next `Link` inside `Button` or vice versa.
* **Why:** Nested interactive controls create invalid HTML, duplicate focus targets, unreliable activation, and hydration/accessibility failures.

### Make responsive data tables keyboard-scrollable

* **When to use:** A `.crm-table-wrap` provides horizontal overflow on narrow screens.
* **How:** Give the wrapper `tabIndex={0}` and retain the global `:focus-visible` outline. Confirm `scrollWidth` stays inside the page and run axe at a phone viewport.
* **Why:** A scroll container that only responds to touch or a mouse wheel makes hidden columns unreachable to keyboard users.

### Use transactional deletion outboxes for database-owned media

* **When to use:** Deleting a product, CMS entity, or media row that owns an S3/MinIO object.
* **How:** Lock/read every object key, enqueue deletion jobs inside the same database transaction before cascade deletion, and let a bounded retrying worker delete objects after commit. Treat missing objects as idempotent success and retain failed jobs for retry/inspection.
* **Why:** Direct S3 deletion before commit loses files on database rollback; direct deletion after commit silently orphans objects when storage is unavailable.

### Keep audit events atomic and localized

* **When to use:** Adding a protected mutation or a new audit event code.
* **How:** Persist integrity-sensitive audit rows in the mutation transaction, then add the event to RU/KZ/EN `activity.event` messages. Keep the message regression test's emitted-event list synchronized with backend event literals.
* **Why:** A successful mutation without its audit record breaks accountability, while exposing raw event codes makes the CRM activity feed unusable.

### Verify contrast on always-visible image overlays

* **When to use:** White CTA text/icons sit over a CMS, marketplace, or product image, especially when a hover overlay becomes permanently visible on mobile.
* **How:** Use an opacity that preserves at least WCAG AA against the lightest underlying image (the marketplace CTA uses 60% black), then run axe at the actual mobile breakpoint. Treat axe's obscured/indeterminate nodes separately from proven violations.
* **Why:** A subtle desktop hover tint can become an unreadable persistent mobile control when the same component changes opacity by breakpoint.

### ❌ Using Liquibase tags unsupported by the pinned runtime

* **What happened:** The interrupted storage-outbox migration used `addCheckConstraint`, which the project's Liquibase parser did not accept.
* **Root cause:** The migration assumed a tag available in another Liquibase edition/version instead of validating against the pinned backend runtime.
* **Fix:** Express the PostgreSQL check with a guarded SQL statement and provide explicit rollback SQL; verify it in the real migration/restore rehearsal.
* **How to avoid:** Validate new changelog constructs with the project Liquibase contract and a fresh PostgreSQL restore rehearsal, not XML syntax alone.

### ❌ Treating image format declarations as decoding support

* **What happened:** Validation accepted WebP based on MIME/extension even when the server-side decoder could not actually parse the file.
* **Root cause:** Header allow-listing was mistaken for safe image decoding.
* **Fix:** Restrict accepted formats to those verified by the decoder and fail closed on malformed, mismatched, or undecodable bytes.
* **How to avoid:** Never advertise or accept an image format until representative valid and adversarial files pass the exact runtime decoder.

### Rebaseline total-bundle budgets from measured approved functionality

* **When to use:** The deterministic production build exceeds a raw-total bundle ceiling after an approved dependency-heavy feature, and removing that functionality is not part of the task.
* **How:** Compare the failing commit with its parent gate, record the exact built total and the feature that changed the baseline, then raise the ceiling only to the next narrow boundary. The CRM rich-text plus optional-characteristics build measured 1.437 MiB and used 1.45 MiB; the completed Kaspi import, creatable-reference, expanded-characteristic, and model-variant UI measured 1.494857 MiB and therefore uses 1.51 MiB, leaving about 15.5 KiB rather than a broad allowance.
* **Why:** A stale ceiling should still fail closed, but a documented measured rebaseline preserves the gate as a useful regression detector instead of blocking every future release for already-approved code.

### Separate responsive media preparation from private admission

* **When to use:** A bounded local image batch is approved without staging writes.
* **How:** Preserve exact source pins and use the published backend child plus the full cwebp/library fingerprint. The original preparer emits SQL; a local adapter can remove only its SQL-output tail while leaving encoding unchanged. Independently regenerate/decode/hash every object and retain the draft manifest and exact bytes. Obtain separate private audit, upload and reference-write approvals later.
* **Why:** Public DTO reuse and public 404s cannot prove hidden owners, lifecycle, concurrency or private object absence.

### Account for model-selector originals and complete isolated fixtures

* **When to use:** Estimating savings or testing responsive gallery/catalog families.
* **How:** `ProductVariantSelector` currently uses `next/image` with `unoptimized`, so 60px selectors still request full originals (confirmed for media117/115/112). Count that consumer separately; gallery WebPs can add bytes when an original is already shared on the same page. Preserve that behavior in bounded image-only tasks. Supply actual filter/category DTO shapes to isolated published-storefront fixtures and wait for catalog readiness; missing metadata can trigger a React error boundary without a `pageerror`. Capture console errors too.
* **Why:** Avoids false page-byte savings and misclassifying a malformed fixture as an image regression.

### Private media admission must discover consumers and record expiring CAS inputs

* **When to use:** Admitting a previously prepared immutable image batch before separate upload and reference-write approvals.
* **How:** Use bounded PostgreSQL repeatable-read/read-only transactions and private MinIO HEAD/GET/inventory. Discover incoming FKs rather than assuming none: `cms_banner_media` and `media_i18n` reference `media` even when empty. Scan every owner/publication state, CMS namespace, JSON/text key reuse, CRM history and cleanup outbox. Product `media` has no lifecycle/version/timestamps; record full canonical row SHA-256, owner timestamps/category paths and observed xmin, then re-read before any future guarded write. Empty consumer tables need concurrency protection against future inserts. Compare all142 accepted rows and retained originals/families independently at completion.
* **Why:** Public DTOs and404s do not prove private ownership or storage absence; a completed snapshot does not remain a lock or durable application version. PostgreSQL `json_agg` may contain embedded newlines, so parse a JSON value stream rather than one value per output line. [Completed second-batch admission](tasks/second-ten-private-2026-11-06/REPORT.md).

### Verify Next unoptimized output in the browser, including omitted sizes

* **When to use:** Evaluating small model-selector images while leaving application source unchanged.
* **How:** The deployed `next/image unoptimized` path omits both `srcset` and `sizes`, even when the TSX supplies `sizes="60px"`. Measure unique response bodies and hashes via CDP, separating cold transfer from fully primed warm cache. Media115/117 appear on anchors58/68/70 and112 on39/65. A versioned original still carries identical source bytes; do not claim selector savings from a URL-only backfill. Keep a bounded-responsive selector fix separate, preserving geometry, links, accessibility and derivative/original/placeholder fallback.
* **Why:** Source props alone are not the browser contract. Shared gallery/selector URLs must be counted once, and responsive gallery bytes may add traffic while the selector still needs the original. Twenty real read-only observations passed; local derivative-byte estimates are not deployed AFTER results.

## Last Updated

2026-12-17 — SEO fix lessons: (1) CMS defaults point to bundled files but arrive with `?v=<timestamp>`; strip the query before comparing with a local path. (2) `app/[locale]/layout.tsx` metadata runs before the locale check in the layout body, so every `generateMetadata` reachable with an unknown locale needs its own guard. (3) Only a successful response with `totalElements === 0` may deindex a category, never an API error. (4) Local Lighthouse home LCP varies between 4.4 and 6.9 s on the same code: compare several runs and never claim a gain from one. (5) `npm run test:production-status` needs a build with the same `SITE_INDEXING_ENABLED`; its metadata expectations must change together with `seoContent.ts`. (6) The production storefront filesystem is read-only, so ISR pages live in memory only: request the cached pages once after each storefront restart, or the first visitor may get the prerender built without API data. (7) A newly published npm advisory can fail the release audit gate on unrelated commits; regenerate lockfiles with `npx npm@10 audit fix --package-lock-only`.

2026-12-12 — SEO audit lessons: (1) indexing checks must cover `api.vympel.kz/media/*` too; `deployment/scripts/verify-public-indexing.sh` only looks at the storefront, so media kept `X-Robots-Tag: noindex` after launch. Check with `curl -sI -A "Googlebot-Image/1.0" <media URL>`. (2) Unknown root paths with a dot (`/llms.txt`, `/foo.xml`) return 500, not 404: the `src/proxy.ts` matcher skips them and there is no root `src/app/layout.tsx`. (3) `vympel.kz` hosted the shop's older site (`/item/{id}`, `/cat/{id}`); check Wayback before assuming the domain has no history.

2026-12-12 — Deploy-script gotcha: never use `curl ... | grep -q` under `set -o pipefail` (grep exits early, curl gets SIGPIPE, the pipeline fails and the ERR trap rolls back a healthy release); capture the response into a variable first. Transient Maven Central 429 / GHCR EOF in Release Images: `gh run rerun <id> --failed`.

2026-12-11 — Gotcha: Release Images re-runs `npm audit --audit-level=high` and Trivy HIGH/CRITICAL (`ignore-unfixed`) on every dispatch, so a release can fail on advisories published after the last deploy even when the change is unrelated. Fix by bumping deps/OS packages (pinned exact `next` + `eslint-config-next`; `--only-upgrade` with a `dpkg --compare-versions` floor in `vympel_back/Dockerfile`), never by lowering the gate. Regenerate lockfiles with the CI npm (`npx -y npm@10.9 install --package-lock-only`): local npm 11 drops nested bundled `@emnapi/*` entries and CI `npm ci` (Node 22 / npm 10) then fails with `Missing: @emnapi/runtime from lock file`.

2026-12-11 — Added the page-level JSON-LD pattern (home `Organization`/`WebSite`). Gotcha: users search the brand in Cyrillic («вымпел»), so RU/KZ titles must carry «Вымпел», not only the Latin «Vympel». Local `next build` with `NEXT_PUBLIC_SITE_URL=https://vympel.kz SITE_INDEXING_ENABLED=true` succeeds even when the API base URL is wrong (home carousels log `ApiError` and fall back).

2026-12-02 — No new technical lessons; prepared a hh.ru portfolio description of the project in chat (sources: README overview + PROJECT_MAP tech stack).

2026-11-24 — vympel.kz cutover lessons: indexing is build-time (headers + prerendered pages) and needs an HTTPS runtime `NEXT_PUBLIC_SITE_URL`; stale AAAA blocks Let's Encrypt and ps.kz secondaries lag; QEMU ARM64 rehearsals need curl retries for the sitemap; direct pushes to `main` need explicit user approval (auto mode blocks them). Root `/` answers 307 to `/ru`. [Report](tasks/vympel-kz-domain-2026-11-24/DEPLOY.md)

2026-11-14 — Diagnosed staging accessory product pages (500 from `LazyInitializationException` in `AccessoryDetailService`) via backend container logs over a 1h OS Login key + IAP tunnel; recorded the lazy-association/`orElse` mistake and the no-test-transaction regression pattern. Deployed as `9db9e85` (no migration; backend-only diff guarded in the deploy script). An image publication takes ~20 min, so a 1h OS Login key registered for diagnosis may only just cover the rollout; check expiry before starting the backup.

2026-11-13 — Recorded the `compose run` stdin pitfall from the 052422c staging rollout and the Trivy musl/zlib base-image fix (runtime `apk upgrade` now also lists `musl musl-utils zlib`).

2026-11-13 — Added the brand-picker deletion pattern (backend protection list, cascade of collections, country kept and still selectable) and updated the native-field rule: brand is no longer a native select.

2026-11-13 — Added CRM-managed brand -> country domain and CRM inline brand creation patterns, marked the closed supported-domain pattern historical, and recorded the heredoc `\s` regex mistake. Backend verification needs `JAVA_HOME=~/.jdks/ms-17.0.18`; Docker 29 is available so Testcontainers migration tests run instead of skipping.

2026-11-06 — `9306e04` staging rollout notes: `preview.vympel.kz` answers 401 without the access gate, so verify rendered HTML from the VM (`127.0.0.1:3000`) and run browser checks over an SSH `-L` forward (expect CORS console errors from the test origin only); About hero banner causes CLS ~0.25 at 1440 px with real CMS media regardless of motion. [Report](tasks/storefront-motion-2026-11-06/STAGING_DEPLOY.md)

2026-11-06 — Added "Reusing home motion on other storefront pages" (full vs minimal `HomeMotion` variant, what stays outside motion roots, Suspense placement, home-only first-paint intros), "External map links in the footer", and the stale-trigger mistake fixed by a debounced body `ResizeObserver` refresh.

2026-11-06 — Recorded how the media backfill was run on staging (dry run → one-row canary → detached batched loop from the operator's CRM tab), the 45-second extension evaluate limit, and the refresh-rotation UI gotcha. [Report](tasks/image-pipeline-7d6462e-2026-11-06/REPORT.md)

2026-11-06 — Added the locked create-only legacy media conversion pattern and its two gotchas (family-expanding delete vs exact rollback cleanup; public methods across CGLIB proxies), the encoder slot-wait/EXIF-orientation rule, and the responsive variant-selector rule. Backend verification against real PostgreSQL: initialize a disposable native PostgreSQL 18 cluster in the scratchpad (`initdb -A trust`, `pg_ctl -o "-p 55441"`), create `vympel_db`, and run `gradlew test` with `VYMPEL_DB_URL=jdbc:postgresql://127.0.0.1:55441/vympel_db` and JDK 17 (`~/.jdks/ms-17.0.18`); Docker/cwebp/Redis-dependent tests skip.

2026-11-06 — Before planning "automatic conversion of new uploads", read `ObjectStorageService.uploadImage`: it already builds responsive-v1 WebP families. The real gaps are its silent fallbacks (`Semaphore.tryAcquire` busy, shared 20-second deadline across a multi-file upload, EXIF JPEG excluded) and the absence of any deferred re-encode. `next/image` with `unoptimized` emits no srcSet even when `sizes` is set, so grep `unoptimized` to find remaining full-original consumers (variant selector, SmartSearch results).

2026-11-06 — Completed63 conditional immutable creations with receipts/request IDs and independent private/public readback after a fresh4.15-second consistency pause, isolated recovery and encrypted off-VM verification. [Report](tasks/second-ten-upload-2026-11-06/REPORT.md). All142 media rows remain unchanged. Read back actual OS Login expiry: importing an already-present key may leave expiry unchanged; do not assume renewal or repeat it blindly. Enforce remaining-time gates. Separate bucket-map variables from TLS expectation records in terminal auditors. Include every checksum member in encrypted recovery archives and distinguish pre-upload191-object backups from the post-upload254-object state before Phase C review.

2026-11-06 — Recorded completed second-batch private ownership/collision/concurrency admission, FK discovery, absent media version fields, actual cleanup settings, JSON-stream parsing and the selector's omitted sizes/srcset/full-original traffic. [Report and separate future approvals](tasks/second-ten-private-2026-11-06/REPORT.md). All ten candidates passed at the snapshot; uploads/apply are not authorized. No application source or staging data changed.

2026-11-06 — Documented exact-runtime, SQL-free local second-batch preparation, independent byte verification, complete fixture API inputs and model-variant original-byte accounting. [Report](tasks/second-ten-local-2026-11-06/REPORT.md). Public DTO/404 checks do not establish private ownership, lifecycle, concurrency or storage absence; those gates remain blocked.

2026-11-06 — Completed the approved 55576ffc publication and guarded staging release, with published two-platform APT/Trivy/codec checks, fresh accepted-state recovery and independent terminal audit. Preserved the real baseline and measured 48 matching observations/24 navigation cases: far 56→0, completed image wire −19.26%, mixed LCP and unchanged slow-link cutoffs. Recorded stable visual-state follow-ups, separate primed/late CMS cache traffic, actual API replacement downtime, immutable-manifest audit separation and PowerShell receipt-copy validation. [Release and limitations](tasks/carousel-apt-release-2026-11-05/REPORT.md)

2026-11-05 — Verified the APT bootstrap boundary and documented local image admission. Windows `git archive` produced CRLF resource bytes different from Linux publication; compare canonical Git blobs and the final JAR rather than assuming export byte identity. Node 22 rejects the auxiliary `--test-isolation=none` flag; direct `node --test scripts/test-security-headers.mjs` is supported, and canonical release workflows do not invoke that auxiliary npm script. See [APT validation](deployment/BACKEND_APT_SECURITY.md).

2026-11-05 — The storefront-only carousel candidate passed local and CI storefront checks, then failed canonical backend image admission on CVE-2026-109518 in `apt` and `libapt-pkg6.0` 2.4.14. Jammy fixed version is 2.4.15ubuntu0.1. The pinned Node 22 build works, but its test runner rejects the header test command flag. The same command passed on Node 24. Preserve the failed publication, exact prior staging recovery target, and real baseline before considering a separately reviewed release. [Evidence](tasks/carousel-release-2026-11-05/REPORT.md)

2026-11-05 — Recorded bounded Embla image discovery, four-image SSR bootstrap, retained resource identities, native fallback lifecycle, real network/ECT validation and separate Next streaming/TTFB limits. No new media encoding or external mutation. [Carousel review](tasks/carousel-discovery-2026-11-05/REPORT.md)

2026-11-05 — Added read-only warm-traffic/LCP investigation lessons: cold DOM versus network discovery, effective-connection controls, document TTFB attribution, legitimate intra-navigation autoplay cache reuse, preserved failed diagnostics, and public-only ownership/old-codec estimate limits. Accepted evidence and benchmark sources are unchanged; 76 complete live diagnostic observations passed. [Investigation](tasks/warm-investigation-2026-11-05/REPORT.md)

2026-11-05 — Completed an accepted guarded ten-reference attempt with fresh 108-case BEFORE and AFTER datasets, stdout-only benchmark observation and post-exit checksum/tuple validation. Register the bounded OS Login key only after BEFORE passes; include measured runtime and an explicit access reserve before arming. A successful warm prime covers its frozen URL set, not later discoveries: this run had zero completed warm network transfers on primed image URLs, but 43 on newly discovered URLs. Report page/image/selected bytes, direct hits, 304s, pending/aborted requests, mixed LCP and CLS separately. Preserve auxiliary-auditor corrections and distinguish mobile picture selection/unloaded fallback attributes. The accepted guard is terminal; a future rollback or batch needs fresh authorization and admission. [Results and limitations](tasks/ten-final-292d086-2026-11-05/REPORT.md) · [Traffic accounting](tasks/ten-final-292d086-2026-11-05/findings.json)

2026-11-05 — Windows evidence persistence now retries rename sharing errors up to ten times at 100 ms intervals and saves a separate FAIL receipt when the destination stays locked. Four regressions exercised real Python reader handles and error preservation. Release reader handles before test-directory cleanup. Monitor stdout events while a benchmark runs, then read the full JSON after process exit and require its exact tuple set. The isolated responsive storefront passed 16/16 supplemental observations in 114.494 s. Runner and evidence-helper hashes belong in the next fresh BEFORE/AFTER admission. [Validation](tasks/image-evidence-windows-2026-11-05/validation.json) · [Retry procedure](tasks/image-evidence-windows-2026-11-05/RETRY.md)

2026-11-05 — On Windows, monitor the image benchmark through stdout while it runs. Opening the current JSON can prevent Node from replacing it atomically. A local reader reproduced `EPERM` until its file handle closed. The lock owner in the live incident was unverified. Preserve both the committed JSON and any temporary failure receipt. Compare only rows marked `admitted`, and trigger the reviewed restoration if any mandatory observation is missing. [Failure evidence](tasks/ten-prime-292d086-2026-11-05/failure-diagnostic.json) · [Paired measurements](tasks/ten-prime-292d086-2026-11-05/PERFORMANCE.md)

2026-11-05 — Freeze CDP records at the cold cutoff before priming the exact image URL set in a same-origin inert document. Record network completion, load/error/abort, explicit decode and intrinsic dimensions independently. A valid PNG on HTTP 404 can decode successfully. Preserve all outcomes at the shared deadline and count wire 304s separately from direct browser hits. Include Next's neighboring prefetch GETs in offline fixtures and distinguish fixture results from deployed performance. [Verified protocol](tasks/prime-preflight-2026-11-04/PROTOCOL.md) · [Incident evidence](tasks/prime-preflight-2026-11-04/ELEVEN.md)

2026-11-04 — Match the one visible pressed RU thumbnail to the zero-based main carousel index, then verify the non-inert slide, visible intersection and full-size placeholder inside its zoom button. Adjacent Embla slides can be partly in view. In two isolated rounds, removing only the selected placeholder made every negative control fail even with compact thumbnail placeholders present. For cache priming, an HTTP 200 in the host log does not prove browser decode completed. Exclude rows without final cache-gate fields and preserve per-URL diagnostics separately. [Selected-slide helper](../scripts/image-performance/selected-gallery.mjs) · [Live results and rollback](tasks/ten-selected-292d086-2026-11-04/REPORT.md)

2026-11-04 — At 390 px the hidden desktop thumbnail rail can put a compact placeholder first in gallery DOM order. For the selected product 46 slide, scope the dual-404 check to the visible zoom button, wait for its full-size placeholder, check its label and require the failed zoom control to be disabled. Record the actual injected derivative and original requests. Reproduced on the published storefront image in a network-isolated fixture at 390 and 1440 px. Keep HTTP 304 revalidations separate from direct browser cache hits when benchmarking max-age=0 images. A failed live gate restored all ten references before after-timing could begin. [Tested helper](tasks/ten-retry-292d086-2026-11-04/check-selected-fallback.mjs) · [Retry evidence](tasks/ten-retry-292d086-2026-11-04/REPORT.md)

2026-11-04 — Verify the restored backend inside the isolated project using its installed health budget (90 s start period, 18 retries at 10 s), followed by actual readiness, catalog and object reads. A 60-poll observer expired before the cold Java service finished. For gallery screenshots, wait for original image decode and Radix overlay removal after Escape. [Verified staging procedure](tasks/gallery-deploy-292d086-2026-11-04/REPORT.md)

2026-11-04 — In CRM reference-deletion tests, capture the field button before opening confirmation and wait for both dialog removal and focus on that exact element. React can remove the portal before the passive cleanup in `ConfirmDialog` restores focus. The original assertion failed on Ubuntu 24.04.5 with Node 22.23.4 even though the button stayed mounted.

2026-11-04 — A storefront-only application change still requires a green CRM job for immutable publication. Run 41825155321 failed its post-deletion focus assertion on Ubuntu/Node 22 while the full local Windows/Node 24 suite passed. Verify each candidate GHCR tag with a known-good parent digest in the same repository, and retain the canonical test failure as the release decision. [Failure evidence](tasks/gallery-deploy-799f363-2026-11-04/REPORT.md)

2026-11-04 — Recorded the reproduced hydration race, public carousel readiness contract, deterministic gallery/fallback gates and rehearsed compare-and-swap retry against retained objects. The previously failed backfill remains restored.

2026-11-04 — Added the SSR gallery interaction check, rehearsed exact-row rollback with deduplicated signed CMS revalidation, and documented the ten-image outcome. A future attempt must recheck the existing 65 object hashes and current rows. The asset-only cold/warm diagnostic and the unavailable full-page after results have separate evidence.

2026-11-04 — Completed approved image publication/deployment and documented hidden-image/robots verifier pitfalls, Basic Auth's implicit cache interception, separate actual cache-hit proof, fresh d8 backup/restore, unchanged media rows/objects and deployed codec binding. Kept the failed attempts, rollback target and live-backfill approval boundary explicit.

2026-11-04 — Recorded the applied four-line QEMU repair, complete-workflow comparison, unchanged standalone ARM checks and exact published amd64/ARM64 codec proof. Kept the new local candidate separate from external release approval and preserved unrelated pending documentation.

2026-11-04 — Documented per-job QEMU prerequisites, Docker Desktop's masking of missing CI emulation, immutable partial-publication handling, and the distinction between published-codec diagnostics and deployed validation. Recorded complete d8 browser baseline and no staging/backfill mutation.

2026-11-03 — Recorded approved one-hour OS Login renewal, profile-wrapper handling, actual storefront service name, safe read-only Git ownership checks and successful d8 state/backup admission. Added exact publication/rollout/rollback command guidance; no deployment/backfill authorization implied.

2026-11-03 — Added exact-image codec/manifest binding, media-gateway bind-mount rollout, 6.5s remote baseline parity, conditional-fetch test behavior and current-host/backup admission lessons from image release preparation. All source/image gates pass; external release and live backfill remain unauthorized.

2026-11-03 — Recorded responsive-family and cover-sizing conventions, pre-hydration fallback/focus fixes, bounded native/backfill verification, and honest cold/warm/slow-network measurement limits.

2026-11-03 — Recorded existing-host Compose/OS Login constraints, consistent backup and isolated recovery verification, final staging deployment checks, and two corrected verifier false positives (Nginx output streams and the JVM OOM option).

2026-10-29 — Confirmed the partial-publication recovery: the docs-only PR #26 merge `d8e6616` published all three images on attempt 1 after a pre-dispatch anonymous 404 check in every repository. Docs-only merges match no Release Images push paths, so the dispatch runs immediately instead of queueing behind a build-only push run.

2026-10-29 — Applied the partial-publication rule to tagless SHA releases: `c84a28b` is preserved as non-deployable after a transient GHCR 401 during backend amd64 cosign signing, and publication continues from the next `main` commit instead of re-running the partial run.

2026-10-29 — Recorded that the backend runtime OS-package upgrade list must grow when Ubuntu publishes a fix between releases (`libbrotli1`, CVE-2026-111497), instead of ignoring the finding or weakening the image gate.

2026-10-29 — PR [#24](https://github.com/ZxZxZ143/vympel/pull/24) records the home motion and mobile hero work. Recorded the viewport-height-plus-padding mobile hero mistake, the concentric radius rule (inner = outer − inset) and the 9:16 (1080x1920) CMS mobile banner recommendation. A new feature branch again tracked `origin/main`, so it was pushed with an explicit refspec as already documented.

2026-10-29 — Added the home scroll-motion pattern (`HomeMotion` + `data-motion`), GSAP/SplitText accessibility and lockfile gotchas, first-screen/focus/print and layered-timing mistakes, and Browser-pane timing/scroll-restoration debugging tips.

2026-10-24 — Recorded the difference between PR component checks and main's complete release matrix; CRM's untouched dependency graph caused the post-PR #20 failures. Updated the aligned Next baseline and documented targeted transitive Zod remediation, preserving strict audits and build-only publication policy.

2026-10-24 — Merged PR #20 only after confirming the exact reviewed head, all three successful CI checks and resolved review feedback. Used GitHub's expected-head SHA guard. The main-push release workflow defaults to build-only; image publication requires explicit workflow_dispatch with publish_images=true. No deployment was requested or performed.

2026-10-24 — Reproduced PR #20's stale-disabled finding before fixing it; recorded freshness gating for both counts and disabled flags. Storefront audit remediation pins aligned Next/eslint-config-next 16.4.3 and Zod 4.6.6. Generate and validate optional npm lock entries on clean Linux with the Docker-pinned Node image; Windows-only lock generation can omit nested emnapi entries even without node_modules.

2026-10-24 — PR [#20](https://github.com/ZxZxZ143/vympel/pull/20) records the final implementation and separates completed local checks from GitHub CI. When preparing review descriptions, use the latest zero-option verification totals (265 frontend tests; 359 backend passes and one external rehearsal skip), link earlier browser matrices as scoped evidence, and retain the documented npm-audit limitations.

2026-10-24 — Verified that the feature branch still tracked `origin/main` before its first push. Use an explicit same-name branch refspec and set its upstream; never rely on the inherited main tracking target. Release-image push triggers target main, so this feature-branch push does not publish images or deploy.

2026-10-24 — Reviewed the complete filter change set for a local commit; existing frontend/backend/build/browser verification remains applicable because no application code changed during commit preparation. Keep unrelated local instruction files outside the filter commit.

2026-10-24 — Recorded dictionary-first zero-count options, material/interior dictionary scoping, empty numeric-list messaging and real desktop/mobile gender verification; active dictionary values must not disappear merely because products omit that characteristic.

2026-10-24 — Added contextual facet counting, stable draft/active-tab refresh, stale-response handling and safe dictionary-placeholder lessons.

2026-10-24 — Recorded plain-language cookie-notice copy in all three locales, without exposing storage implementation details or changing consent choices.

2026-10-24 — Documented mobile CSS hiding/focus exclusion, single-row sizing from Ark tokens, widest-window browser coverage and preserved desktop behavior.

2026-10-24 — Recorded full-window range mapping, shared permanent boundary/neighbor settings, duplicate-ellipsis-ID avoidance and responsive boundary-link verification.

2026-10-24 — Documented one Ark model across range/number groups, inclusive labels, unique IDs, responsive alignment, keyboard/history checks and database-preserving frontend refresh.

2026-10-24 — Documented real-data stand isolation, idempotent fixtures, search-token gotcha, Windows/Next lifecycle pitfalls and verified results/limitations.

2026-10-24 — Added shared Ark pagination, response-owned sizes, search-aware URL/request ordering, rank-before-pagination SQL patterns, responsive/browser/database verification and documented existing environment/audit limitations.

2026-10-17 — Documented verified cached-image recovery, unchanged platform digests and the public-read requirement for owned GHCR support packages.

2026-10-17 — Added clean Linux lockfile validation, Docker postinstall script coverage and aligned Jackson/OpenSSL release-scan remediation.

2026-10-17 — Recorded populated-schema migration verification, final finite gate results, strict audit remediation with reviewed glob guards and dependency pins, and test synchronization lessons. Preserve release artifacts for the merged main SHA without deploying or mutating an existing image tag.

2026-10-14 — Added README engineering overview and direct architecture, local setup, UI evidence and release-status navigation. Documentation only; application and deployment contracts remain as documented.

2026-09-17 - Recorded digest-pinned Quay MinIO Server/Client images and the requirement to cold-check every release support image before immutable application publication.

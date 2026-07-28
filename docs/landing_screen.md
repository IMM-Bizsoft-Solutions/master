# Landing Screen — Zylker Books → Angular Adaptation

## Purpose
Port the static `index.html` / `style.css` / `script.js` landing page into the existing Angular 19 standalone project while maintaining current project architecture and avoiding unnecessary component fragmentation.

## Architecture Principle
- Follow existing project structure
- Reuse existing layouts
- Keep components modular but not over-engineered
- Easy future maintenance

---

## Theme Reference (Angular Module Colors)

| Token | Value | Usage |
|-------|-------|-------|
| `--green` | `#115500` | Deep brand green, headings, primary text emphasis |
| `--darkGrn` | `#18590A` | Alt dark green, hover states |
| `--brightGrn` | `#34c215` | Action buttons, active states, positive indicators |
| `--titleGrn` | `#68965E` | Subdued green for secondary titles |
| `--iconClr` | `#BED9B8` | Light green for icon backgrounds |
| `--surface-ground` | `linear-gradient(180deg, #e6fbe7 0%, rgba(220,31,31,0.06) 111.26%)` | Page background |
| `--surface-card` | `rgba(255, 255, 255, 0.95)` | Card/section backgrounds |
| `--text-color` | `#495057` | Body text |
| `--text-color-secondary` | `#6c757d` | Muted text |
| `--surface-border` | `#dee2e6` | Borders, dividers |
| `.text-gradient-green` | `linear-gradient(#00be10, #044c00)` | Gradient heading text |
| `.grn-btn` | `bg: #34c215, color: white` | Primary action buttons |
| `.white-btn` | `bg: white, color: #115500` | Secondary/outline buttons |

## Typography

| Property | Value |
|----------|-------|
| Font family | `'Inter', sans-serif` |
| Base size | `14px` |
| Body weight | `400` |
| Heading weights | `600`, `700`, `800` |
| Line height | `1.2` (body), `1.15` (headings) |
| Web font features | `"cv02", "cv03", "cv04", "cv11"` |

---

## Component Structure

Instead of 14 independent components, sections are grouped into 4 major components + 1 container:

```
src/app/features/landing/
├── landing.routes.ts
├── landing-page.component.ts
├── landing-page.component.html
├── landing-page.component.scss
├── landing-header/
│   ├── landing-header.component.ts
│   ├── landing-header.component.html
│   └── landing-header.component.scss
├── landing-main/
│   ├── landing-main.component.ts
│   ├── landing-main.component.html
│   └── landing-main.component.scss
├── landing-cta/
│   ├── landing-cta.component.ts
│   ├── landing-cta.component.html
│   └── landing-cta.component.scss
└── landing-footer/
    ├── landing-footer.component.ts
    ├── landing-footer.component.html
    └── landing-footer.component.scss
```

## Container Page

`landing-page.component.html` acts only as the page composer:

```html
<app-landing-header />
<app-landing-main />
<app-landing-cta />
<app-landing-footer />
```

---

## Component Breakdown

### 1. Landing Header
**Contains**: Alert Banner, Navigation, Features Dropdown, Mobile Navigation Drawer, Sign In button, Free Trial button

**State**: `isMobileNavOpen` signal, `isDropdownOpen` signal

**PrimeNG**: `p-drawer` (mobile nav), `p-button` (CTAs)

**Tailwind**: `sticky top-0 z-50 bg-white/90 backdrop-blur border-b`

### 2. Landing Main

Contains all content sections (hero through FAQ). Most are static HTML with PrimeNG/Tailwind for interactivity.

#### Hero Section
- Badge "Trusted by 500,000+ Indian Businesses" → `h1` (`.text-gradient-green`) → lead text → email form → meta badges
- PrimeNG: `p-inputtext` + `p-button` (`.grn-btn`) for form
- Tailwind: `grid grid-cols-1 lg:grid-cols-2 gap-12 items-center`

#### Dashboard Mockup (CSS-only)
- Dark-themed dashboard UI built entirely with divs (sidebar, cards, bar chart, progress bars, table)
- Colors: Dark bg `#091a36`, green accents `--brightGrn` for status badges
- Custom SCSS in landing-main — only section needing significant custom CSS

#### Logo Cloud / Social Proof
- Horizontal row of 5 "company" names with PrimeIcons
- Colors: `--surface-ground` background, gray text
- Tailwind: `flex justify-around flex-wrap gap-8`

#### Features Grid
- 6 cards in 3-column grid, each with colored icon background + title + description
- Icon bg colors adapted to green palette
- Tailwind: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`

#### Interactive Tour / Compliance
- 2-column: heading + bullet list + CTA button (left), "Create GST Invoice" mockup card (right)
- Tailwind: `grid grid-cols-1 lg:grid-cols-2 gap-16 items-center`

#### Pricing Section
- 3 pricing cards (Free/Standard/Professional) with monthly/yearly toggle
- Signal `isYearly` with `computed()` prices, PrimeNG `p-inputswitch` for toggle
- Featured card border `--brightGrn`, tag bg `--green`

#### Testimonials
- 2 testimonial cards with italic quote + avatar + name/title
- PrimeNG: `p-card` + `p-avatar` with `pi pi-user`
- Tailwind: `grid grid-cols-1 md:grid-cols-2 gap-8`

#### FAQ Accordion
- 3 FAQ items
- PrimeNG: `p-accordion` (built-in, no JS needed)

### 3. Landing CTA
- Large banner with dark green gradient, heading, description, 2 CTA buttons
- Colors: `(135deg, var(--darkGrn), var(--green))`, white text
- Buttons: `.white-btn` + `.grn-outline-btn`
- **Reusable** marketing section for future pages

### 4. Landing Footer
- 4-column grid: Brand, Features links, Resources links, Contact info
- Colors: Dark bg `#000c22`, white headings, gray links
- **Reusable** footer component

---

## Icon Mapping: Font Awesome → PrimeIcons

| Font Awesome | PrimeIcon | Context |
|-------------|-----------|---------|
| `fa-book-bookmark` | `pi pi-book` | Logo |
| `fa-chevron-down` | `pi pi-chevron-down` | Dropdown arrow |
| `fa-file-invoice` | `pi pi-file` | Invoicing feature |
| `fa-building-columns` | `pi pi-building` | Banking feature |
| `fa-boxes-stacked` | `pi pi-box` | Inventory feature |
| `fa-chart-line` / `fa-chart-pie` | `pi pi-chart-bar` | GST / Dashboard |
| `fa-arrow-right` | `pi pi-arrow-right` | Button arrows |
| `fa-circle-check` | `pi pi-check-circle` | Checkmarks, success |
| `fa-bars` | `pi pi-bars` | Hamburger menu |
| `fa-xmark` | `pi pi-times` | Close icon |
| `fa-plus` | `pi pi-plus` | FAQ expand |
| `fa-user-tie` | `pi pi-user` | Avatar placeholder |
| `fa-phone` | `pi pi-phone` | Contact phone |
| `fa-envelope` | `pi pi-envelope` | Contact email |
| `fa-location-dot` | `pi pi-map-marker` | Contact address |
| `fa-coins` | `pi pi-dollar` | Logo cloud item |
| `fa-cubes` | `pi pi-th-large` | Logo cloud item |
| `fa-leaf` | `pi pi-leaf` | Logo cloud item |
| `fa-microchip` | `pi pi-microchip` | Logo cloud item |
| `fa-network-wired` | `pi pi-sitemap` | Logo cloud item |
| `fa-file-invoice-dollar` | `pi pi-file` | Feature card |
| `fa-people-group` | `pi pi-users` | Feature card |
| `fa-clock-history` | `pi pi-clock` | Feature card |
| `fa-chart-column` | `pi pi-chart-bar` | Feature card |
| `fa-check` | `pi pi-check` | Pricing features |

---

## PrimeNG Component Usage

| Original HTML | PrimeNG Component | Module Import |
|--------------|-------------------|---------------|
| `<input type="email">` | `<input pInputText>` | `InputTextModule` |
| `<button>` Submit | `<button pButton>` | `ButtonModule` |
| Pricing toggle switch | `<p-inputswitch>` | `InputSwitchModule` |
| FAQ accordion | `<p-accordion>` | `AccordionModule` |
| Testimonial avatar | `<p-avatar>` | `AvatarModule` |
| Pricing cards | `<p-card>` | `CardModule` |
| Badge/pill | `<span class="badge">` | Tailwind class |
| Mobile drawer | `<p-drawer>` | `DrawerModule` |
| Icons | `<i class="pi pi-*">` | `primeicons` (global) |

---

## JS Behavior Porting

| Feature | Original JS | Angular Equivalent |
|---------|------------|-------------------|
| Mobile toggle | `addEventListener('click')` toggle class | Signal `isMobileNavOpen` + `p-drawer` `[(visible)]` |
| Pricing toggle | `change` event, read data attributes | Signal `isYearly` → `computed()` for prices |
| FAQ accordion | Click handlers, active class toggle | `p-accordion` (built-in, no JS needed) |

### Pricing Signal Pattern
```typescript
isYearly = signal(false);

prices = computed(() => ({
  standard: this.isYearly() ? 749 : 899,
  professional: this.isYearly() ? 1499 : 1799
}));
```

---

## Route Structure

```typescript
// app.routes.ts
{
  path: '',
  component: LandingLayout,
  loadChildren: () => import('./features/landing/landing.routes').then(m => m.landingRoutes)
}

// landing.routes.ts
export const landingRoutes: Routes = [
  { path: '', component: LandingPageComponent }
];
```

### Route Map

| Path | Layout | Component | Auth |
|------|--------|-----------|------|
| `/` | `LandingLayout` | `LandingPageComponent` | Public |
| `/app` | `AppLayout` | Dashboard, Masters, etc. | Protected (`authGuard`) |
| `/auth` | `AuthLayout` | Login, Signup, etc. | Public |

---

## What Will NOT Change

The implementation does NOT modify:
- Existing Dashboard, Masters, Ledger, Voucher modules
- Existing Authentication (Login, Signup, etc.)
- Existing `AppLayout`, `AuthLayout`
- Existing PrimeNG Theme configuration
- Existing Route Guards (`authGuard`, `permissionGuard`)
- Any existing npm packages or `package.json`

---

## i18n Keys (ngx-translate)

Prefix all keys with `LANDING.`:

```
LANDING.ALERT.TEXT
LANDING.ALERT.LINK
LANDING.HEADER.FEATURES
LANDING.HEADER.PRICING
LANDING.HEADER.CUSTOMERS
LANDING.HEADER.FAQ
LANDING.HEADER.SIGN_IN
LANDING.HEADER.FREE_TRIAL
LANDING.HERO.BADGE
LANDING.HERO.TITLE
LANDING.HERO.LEAD
LANDING.HERO.PLACEHOLDER
LANDING.HERO.CTA
LANDING.HERO.TRIAL
LANDING.HERO.NO_CREDIT
LANDING.MOCKUP.NET_PROFIT
LANDING.MOCKUP.RECEIVABLES
LANDING.MOCKUP.GST_LIABILITIES
LANDING.LOGO_CLOUD.SUBTITLE
LANDING.FEATURES.BADGE
LANDING.FEATURES.TITLE
LANDING.FEATURES.DESC
LANDING.FEATURES.GST_COMPLIANCE
LANDING.FEATURES.CONNECTED_BANKING
LANDING.FEATURES.INVENTORY
LANDING.FEATURES.VENDOR_PORTALS
LANDING.FEATURES.TIME_TRACKING
LANDING.FEATURES.FINANCIAL_REPORTS
LANDING.TOUR.TITLE
LANDING.TOUR.DESC
LANDING.TOUR.BULLET_1
LANDING.TOUR.BULLET_2
LANDING.TOUR.BULLET_3
LANDING.TOUR.CTA
LANDING.PRICING.FREE.TITLE
LANDING.PRICING.FREE.DESC
LANDING.PRICING.FREE.FEATURE_1
LANDING.PRICING.FREE.FEATURE_2
LANDING.PRICING.FREE.FEATURE_3
LANDING.PRICING.FREE.FEATURE_4
LANDING.PRICING.STANDARD.TITLE
LANDING.PRICING.STANDARD.DESC
LANDING.PRICING.STANDARD.FEATURE_1
LANDING.PRICING.STANDARD.FEATURE_2
LANDING.PRICING.STANDARD.FEATURE_3
LANDING.PRICING.STANDARD.FEATURE_4
LANDING.PRICING.STANDARD.FEATURE_5
LANDING.PRICING.PROFESSIONAL.TITLE
LANDING.PRICING.PROFESSIONAL.DESC
LANDING.PRICING.PROFESSIONAL.FEATURE_1
LANDING.PRICING.PROFESSIONAL.FEATURE_2
LANDING.PRICING.PROFESSIONAL.FEATURE_3
LANDING.PRICING.PROFESSIONAL.FEATURE_4
LANDING.PRICING.PROFESSIONAL.FEATURE_5
LANDING.TESTIMONIALS.TITLE
LANDING.TESTIMONIALS.DESC
LANDING.TESTIMONIALS.QUOTE_1
LANDING.TESTIMONIALS.AUTHOR_1
LANDING.TESTIMONIALS.ROLE_1
LANDING.TESTIMONIALS.QUOTE_2
LANDING.TESTIMONIALS.AUTHOR_2
LANDING.TESTIMONIALS.ROLE_2
LANDING.FAQ.Q_1
LANDING.FAQ.A_1
LANDING.FAQ.Q_2
LANDING.FAQ.A_2
LANDING.FAQ.Q_3
LANDING.FAQ.A_3
LANDING.CTA.TITLE
LANDING.CTA.DESC
LANDING.CTA.BTN_1
LANDING.CTA.BTN_2
LANDING.FOOTER.BRAND_DESC
LANDING.FOOTER.FEATURES_TITLE
LANDING.FOOTER.FEATURES.LINK_1
LANDING.FOOTER.FEATURES.LINK_2
LANDING.FOOTER.FEATURES.LINK_3
LANDING.FOOTER.FEATURES.LINK_4
LANDING.FOOTER.RESOURCES_TITLE
LANDING.FOOTER.RESOURCES.LINK_1
LANDING.FOOTER.RESOURCES.LINK_2
LANDING.FOOTER.RESOURCES.LINK_3
LANDING.FOOTER.RESOURCES.LINK_4
LANDING.FOOTER.CONTACT_TITLE
LANDING.FOOTER.CONTACT.PHONE
LANDING.FOOTER.CONTACT.EMAIL
LANDING.FOOTER.CONTACT.ADDRESS
LANDING.FOOTER.COPYRIGHT
```

---

## Responsive Breakpoints

| Breakpoint | Action |
|-----------|--------|
| `< 768px` | Single column layouts, hamburger nav visible, smaller headings (36px) |
| `768 - 1024px` | Grids collapse to single column, content centered |
| `> 1024px` | Full multi-column layouts as designed |

Use Tailwind breakpoint prefixes (`lg:`, `md:`, etc.) and PrimeFlex responsive classes.

---

## Existing Project Compatibility

| Pattern | Status |
|---------|--------|
| Standalone Components | ✅ |
| Feature-based Folder Structure | ✅ |
| Separate HTML, SCSS, TS Files | ✅ |
| Reuses `LandingLayout` | ✅ |
| PrimeNG + Tailwind + PrimeFlex | ✅ |
| Angular Signals | ✅ |
| PrimeIcons | ✅ |
| ngx-translate | ✅ |

---

## Advantages of This Approach

- **Simple**: 4 major components instead of 14
- **Maintainable**: Less files, less imports, cleaner structure
- **Scalable**: Future sections (Pricing, Testimonials, FAQ) can be extracted later if needed
- **Matches existing project**: Structure mirrors Login, Signup, Dashboard, Masters patterns

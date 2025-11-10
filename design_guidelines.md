# Expresso Pizza Lille - Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern restaurant websites like Domino's and local pizzeria sites, emphasizing bold visuals, appetite appeal, and easy ordering flow. The design prioritizes visual impact through high-quality food photography while maintaining a clean, accessible interface.

## Core Design Elements

### A. Typography
**Font Stack**: System font stack (font-sans)
- **Headings**: 
  - H1 (Hero): text-5xl md:text-6xl, font-extrabold
  - H2 (Sections): text-3xl md:text-4xl, font-bold
  - Card Titles: Default CardTitle sizing
- **Body Text**: 
  - Large: text-lg (hero tagline)
  - Regular: text-base
  - Small: text-sm (card descriptions, footer)
- **Colors**: White on dark backgrounds, black on white cards, red-500 for primary headings

### B. Layout System
**Spacing Primitives**: Tailwind units of 2, 3, 4, 6, 8, 10, 16, 20
- Section vertical padding: py-20
- Container max-width: max-w-7xl
- Header height: h-16
- Card spacing: gap-6
- Inline element spacing: gap-2, gap-3, gap-8

**Grid Patterns**:
- Menu cards: md:grid-cols-2 lg:grid-cols-3
- Offers: md:grid-cols-2
- Gallery: md:grid-cols-3
- Contact: lg:grid-cols-3

### C. Component Library

**Navigation**:
- Fixed header with black/70 opacity and backdrop-blur
- Border-b with red-500/30
- Logo (160x60px) on left, navigation links center, CTA button right
- Mobile: Hide navigation links, show only logo and phone button

**Buttons**:
- Primary: rounded-2xl, bg-red-600, hover:bg-red-700
- Secondary: rounded-2xl, border border-white, text-white, hover:bg-white/10
- All buttons include icon + text
- Buttons on images: Use backdrop-blur background treatment

**Cards**:
- Background: bg-white (on dark sections), text-black
- Rounded: rounded-2xl
- Structure: CardHeader with icon + title, CardContent with description
- Icons: red-600 on white cards, red-500 on dark backgrounds

**Color Palette**:
- **Background**: Black (#000000) and neutral-950 alternating sections
- **Accent**: Red-500 (#ef4444), Red-600 (#dc2626), Red-700 (#b91c1c)
- **Text**: White on dark, Black on light, neutral-300/400 for secondary text
- **Borders**: red-500/30 for subtle accents, white/10 for gallery rings

**Visual Treatments**:
- Border accents: red-500/30 opacity for subtle definition
- Overlay gradients: bg-gradient-to-t from-black via-black/40 to-transparent (hero)
- Card rings: ring-1 ring-white/10 (gallery)
- Backdrop effects: backdrop-blur on fixed header

### D. Images Section

**Hero Image** (pizza-hero.jpg):
- Full viewport height (100svh) background image
- Subject: Artisanal wood-fired pizza with melted cheese, fresh basil, vibrant tomato sauce, rustic wooden table setting
- Style: Professional food photography, warm lighting, appetizing close-up, shallow depth of field
- Placement: Full-screen with gradient overlay from-black via-black/40 to-transparent

**Logo** (logo_expresso_pizza.jpg):
- Dimensions: 160x60px
- Subject: "Expresso Pizza" text-based logo with red and white color scheme
- Style: Modern, bold typography, possibly incorporating pizza or coffee elements

**Gallery Images** (5 images):
1. **pizza1.jpg**: Margherita pizza with fresh mozzarella and basil, professional overhead shot
2. **pizza2.jpg**: Meat lovers pizza with various toppings, close-up slice pull with cheese stretch
3. **pizza3.jpg**: Vegetarian pizza with colorful peppers, olives, and mushrooms
4. **menu1.jpg**: Restaurant interior showing pizza oven with flames visible, warm ambient lighting
5. **menu2.jpg**: Pasta dish or sandwich presentation on dark slate, garnished beautifully

**Image Treatment**: All images use Next.js Image component with object-cover, priority loading for hero, lazy loading for gallery

## Section-Specific Guidelines

**Hero Section**:
- Full viewport height with centered content at bottom
- Large bold heading in red-500 with drop-shadow
- Subtitle in neutral-200
- Two CTA buttons: Primary (phone/order) and Secondary (Facebook)
- Content positioned bottom-16 with text-center alignment

**Menu Section** (bg-neutral-950):
- Grid of white cards on dark background
- Each card: Pizza icon (lucide-react) + title + ingredient description
- Minimum 3 menu items showcased
- Section intro text in neutral-300

**Offers Section** (bg-black):
- Red-500 heading
- Large icons (w-8 h-8) in red-500
- Two promotional cards highlighting key offers
- White cards with prominent visual hierarchy

**Gallery Section** (bg-neutral-950):
- Three-column grid of square images (h-64)
- Each image in rounded-2xl container with white/10 ring
- Clean, minimal presentation letting images speak

**Contact Section** (bg-black):
- Three-column layout: Contact info card + embedded Google Maps (2 columns)
- Contact card includes phone, address (with link), and opening hours
- Icons aligned with text (w-4 h-4)
- Map iframe fills space (h-[360px])

**Footer**:
- Border-top with red-500/30
- Three-column grid: Brand info, copyright, social button
- Consistent with header styling
- Minimal, functional design

## Animation & Interactions
- **Minimal animations**: Hover states on links (hover:text-red-400) and buttons only
- **No scroll effects**: Keep focus on content and food imagery
- **Smooth transitions**: Implicit browser defaults for hover states

## Accessibility
- Semantic HTML sections with role="region" and aria-labelledby
- Alt text for all images describing content
- SR-only text for logo link
- Sufficient color contrast (white on black, black on white)
- Focus states inherit from component library
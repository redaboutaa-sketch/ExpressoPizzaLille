# Expresso Pizza Lille

A professional restaurant showcase website for Expresso Pizza in Lille, France. Features a stunning red and black design with smooth animations, responsive layout, and SEO optimization.

## Features

- 🍕 Full-screen hero section with appetizing pizza imagery
- 📱 Fully responsive design with mobile menu
- 🎨 Modern red and black color scheme
- ⚡ Smooth scroll navigation
- 📍 Integrated Google Maps
- 🔍 SEO optimized with JSON-LD structured data
- ♿ Accessible with ARIA labels and semantic HTML

## Sections

- **Hero**: Eye-catching full-screen introduction with call-to-action buttons
- **Menu**: Showcase of signature pizzas
- **Offers**: Special promotional deals (1+1 at 50%, free delivery)
- **Gallery**: Beautiful photo gallery of food and restaurant
- **Contact**: Phone, address, hours, and embedded map

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **Icons**: Lucide React
- **Routing**: Wouter

## Development

```bash
# Install dependencies (already done via Replit packager)
npm install

# Start development server
npm run dev
```

## AI Image Generation (Optional)

The website currently uses professional stock images and works perfectly as-is. If you want to generate custom AI images instead:

1. Get an OpenAI API key from https://platform.openai.com
2. Add your `OPENAI_API_KEY` to Replit Secrets
3. Run the generation script:

```bash
npx tsx scripts/generate-images.ts
```

This will create high-quality AI-generated images for:
- Hero banner (pizza-hero.jpg)
- Menu items (pizza1.jpg, pizza2.jpg, pizza3.jpg)
- Restaurant interior (menu1.jpg, menu2.jpg)
- Logo (logo_expresso_pizza.jpg)

Images are saved to `client/public/images/`

**Note:** The script will gracefully exit if no API key is found, so you can safely ignore it if you're happy with the current stock images.

## Restaurant Information

**Expresso Pizza Lille**
- 📍 226 Rue d'Arras, 59000 Lille
- 📞 03 20 54 12 61
- 🕐 Lun–Dim 11h–14h / 18h–23h

## Special Offers

- 1 pizza achetée = la 2e à -50%
- Livraison gratuite à partir de 15€

## License

© 2025 Expresso Pizza Lille - All rights reserved

# Expresso Pizza Lille - Restaurant Showcase Website

## Overview

Expresso Pizza Lille is a modern, single-page restaurant showcase website built with React, TypeScript, and Vite. The application presents a professional online presence for a pizzeria in Lille, France, featuring a striking red and black color scheme, smooth animations, and comprehensive SEO optimization. The site includes sections for hero presentation, menu display, special offers, photo gallery, and contact information with integrated Google Maps.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18+ with TypeScript**: Component-based architecture using functional components with hooks
- **Vite**: Lightning-fast build tool and development server with hot module replacement
- **Wouter**: Lightweight client-side routing (replacing heavier alternatives like React Router)
- **Design Rationale**: Vite provides superior developer experience with instant HMR, while Wouter keeps bundle size minimal for a simple single-page application

**State Management**
- **TanStack Query (React Query)**: Asynchronous state management for data fetching and caching
- **Local Component State**: React hooks (useState, useEffect) for UI-specific state
- **Design Rationale**: React Query eliminates need for global state management libraries for this showcase site, as most state is UI-driven or server-data-driven

**Styling System**
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Shadcn/ui**: Unstyled, accessible component library built on Radix UI primitives
- **Custom CSS Variables**: HSL-based theming system defined in index.css
- **Design Rationale**: Tailwind enables consistent design language through design_guidelines.md, while Shadcn provides production-ready accessible components without heavy framework dependencies

**Component Architecture**
- **Atomic Design Pattern**: UI components organized in `/components/ui` (atoms) with page-level composition
- **Responsive Design**: Mobile-first approach with breakpoints at md (768px) and lg (1024px)
- **Accessibility**: ARIA labels, semantic HTML5, and keyboard navigation support throughout
- **Design Rationale**: Separation of reusable UI components from business logic enables maintainability and design consistency

### Backend Architecture

**Server Framework**
- **Express.js**: Minimal Node.js web server handling static file serving and API routes
- **Custom Middleware**: Request logging, JSON body parsing, and error handling
- **Design Rationale**: Express provides lightweight foundation suitable for potential future API endpoints while currently serving as static file server

**Database Layer**
- **Drizzle ORM**: TypeScript-first ORM with type-safe query builder
- **PostgreSQL**: Relational database (via @neondatabase/serverless for cloud deployment)
- **Schema Definition**: Located in `shared/schema.ts` with Zod validation
- **Design Rationale**: Drizzle provides excellent TypeScript integration and migration management, though database is not yet actively used in showcase site

**Storage Strategy**
- **In-Memory Storage**: MemStorage class in `server/storage.ts` provides interface-based abstraction
- **IStorage Interface**: Defines CRUD contracts for potential database integration
- **Design Rationale**: Storage abstraction allows easy swap from in-memory to database persistence without changing business logic

### Data Flow Architecture

**Asset Management**
- **Static Assets**: Images stored in `attached_assets/stock_images/` and served via Vite's alias system
- **Image Imports**: TypeScript-safe imports using `@assets` path alias
- **Optional AI Generation**: Script in `scripts/generate-images.ts` uses OpenAI DALL-E 3 for generating custom restaurant imagery

**Build Pipeline**
- **Development**: Vite dev server with middleware mode integrated into Express
- **Production**: Vite builds optimized bundles to `dist/public`, Express serves static files
- **Server Bundling**: esbuild bundles server code to `dist/index.js` as ESM module

### SEO and Performance

**SEO Optimization**
- **JSON-LD Structured Data**: Restaurant schema markup for search engines
- **Meta Tags**: Open Graph and Twitter Card meta tags for social sharing
- **Semantic HTML**: Proper heading hierarchy and landmark regions
- **Design Rationale**: Comprehensive SEO ensures local search visibility for restaurant business

**Performance Optimizations**
- **Code Splitting**: Vite automatically splits chunks for optimal loading
- **Image Optimization**: Potential for future integration with image CDN
- **Font Loading**: Google Fonts with preconnect hints for reduced latency

## External Dependencies

### Third-Party UI Libraries

**Radix UI** - Complete suite of unstyled, accessible component primitives:
- Accordion, Alert Dialog, Avatar, Checkbox, Dialog, Dropdown Menu, Popover, Select, Tabs, Toast, Tooltip, and more
- Provides WCAG-compliant components with keyboard navigation and screen reader support

**Embla Carousel** - Lightweight carousel library for image galleries

**Lucide React** - Icon library providing consistent SVG icons (Phone, MapPin, Pizza, etc.)

**class-variance-authority (CVA)** - Utility for managing component variants with Tailwind

**cmdk** - Command palette component (included but not actively used)

### Data Management

**TanStack Query** - Server state management with caching, background refetching, and optimistic updates

**React Hook Form** - Form state management with validation (@hookform/resolvers for schema validation)

**Zod** - TypeScript-first schema validation used with Drizzle ORM

**date-fns** - Modern JavaScript date utility library

### Database & ORM

**Drizzle ORM** (v0.39.1) - TypeScript ORM with:
- drizzle-orm: Core ORM functionality
- drizzle-zod: Zod schema integration
- drizzle-kit: CLI for migrations and schema management

**@neondatabase/serverless** - PostgreSQL serverless driver for Neon database platform

**connect-pg-simple** - PostgreSQL session store for Express sessions (prepared for authentication)

### Development Tools

**Replit Integration**:
- @replit/vite-plugin-runtime-error-modal: Development error overlay
- @replit/vite-plugin-cartographer: Code navigation assistance
- @replit/vite-plugin-dev-banner: Development environment indicator

**TypeScript** - Static type checking with strict mode enabled

**ESBuild** - Fast JavaScript bundler for production server code

**PostCSS** - CSS processing with Tailwind CSS and Autoprefixer plugins

### Build & Development

**Vite Plugins**:
- @vitejs/plugin-react: React Fast Refresh and JSX transformation
- Path aliasing configured for `@/`, `@shared/`, and `@assets/` imports

**TSX** - TypeScript execute for running scripts and server in development

### Future Integration Points

The architecture supports future additions:
- **Authentication**: User schema and session storage infrastructure already in place
- **Online Ordering**: API routes structure ready in `server/routes.ts`
- **CMS Integration**: Component-based architecture enables headless CMS connection
- **Analytics**: Ready for Google Analytics or similar tracking integration
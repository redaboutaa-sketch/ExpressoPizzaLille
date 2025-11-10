import { Phone, MapPin, Clock, Facebook, Pizza, UtensilsCrossed, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MobileMenu } from "@/components/mobile-menu";
import pizzaHero from "@assets/stock_images/delicious_pizza_8ee5688e.jpg";
import pizza1 from "@assets/stock_images/delicious_pizza_a3fa41f6.jpg";
import pizza2 from "@assets/stock_images/delicious_pizza_8a04627b.jpg";
import interior1 from "@assets/stock_images/restaurant_interior_b313ee0c.jpg";
import interior2 from "@assets/stock_images/restaurant_interior_da5c9af3.jpg";
import { useEffect } from "react";

const RESTO = {
  name: "Expresso Pizza Lille",
  city: "Lille",
  phone: "0320541261",
  phoneDisplay: "03 20 54 12 61",
  address: "226 Rue d'Arras, 59000 Lille",
  gmaps: "https://maps.google.com/?q=Expresso%20Pizza%20Lille%20226%20Rue%20d'Arras",
  facebook: "https://www.facebook.com/p/Expresso-Pizza-LILLE-100063773760788/",
  openingHours: "Lun–Dim 11h–14h / 18h–23h",
} as const;

const Section = ({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={className} role="region" aria-labelledby={`${id}-title`}>
    {children}
  </section>
);

export default function Home() {
  const gallery = [pizza1, pizza2, pizzaHero, interior1, interior2];

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: RESTO.name,
    url: "https://expresso-pizza.fr",
    telephone: RESTO.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: RESTO.address.split(",")[0],
      addressLocality: "Lille",
      postalCode: "59000",
      addressCountry: "FR",
    },
    servesCuisine: ["Pizza", "Pâtes", "Sandwichs"],
    sameAs: [RESTO.facebook],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "11:00",
        closes: "23:00",
      },
    ],
    makesOffer: [
      { "@type": "Offer", name: "1 Pizza achetée = la 2e à -50%" },
      { "@type": "Offer", name: "Livraison à partir de 15€" },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-screen bg-background text-foreground">
        {/* Header */}
        <header className="fixed top-0 inset-x-0 z-50 bg-black/70 backdrop-blur border-b border-primary/30">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <a href="#" className="flex items-center gap-3 select-none" aria-label="Accueil Expresso Pizza" data-testid="link-home">
              <div className="text-2xl font-extrabold text-primary">EXPRESSO PIZZA</div>
              <span className="sr-only">Expresso Pizza Lille</span>
            </a>
            <nav className="hidden md:flex items-center gap-8 text-sm" data-testid="nav-main">
              <a href="#menu" className="hover:text-primary transition-colors" data-testid="link-menu">Menu</a>
              <a href="#offres" className="hover:text-primary transition-colors" data-testid="link-offers">Offres</a>
              <a href="#galerie" className="hover:text-primary transition-colors" data-testid="link-gallery">Galerie</a>
              <a href="#contact" className="hover:text-primary transition-colors" data-testid="link-contact">Contact</a>
            </nav>
            <div className="flex items-center gap-2">
              <Button asChild className="rounded-2xl hidden sm:flex" variant="default" data-testid="button-call-header">
                <a href={`tel:${RESTO.phone}`}>
                  <Phone className="mr-2 h-4 w-4" />
                  {RESTO.phoneDisplay}
                </a>
              </Button>
              <Button asChild className="rounded-2xl sm:hidden" size="icon" variant="default" data-testid="button-call-header-mobile">
                <a href={`tel:${RESTO.phone}`} aria-label="Appeler le restaurant">
                  <Phone className="h-4 w-4" />
                </a>
              </Button>
              <MobileMenu />
            </div>
          </div>
        </header>

        <main>
          {/* Hero */}
          <Section id="hero" className="relative h-screen flex items-end">
            <div className="absolute inset-0">
              <img src={pizzaHero} alt="Pizza artisanale au feu de bois Expresso Pizza Lille" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="relative z-10 w-full pb-16 px-4 text-center">
              <h1 id="hero-title" className="text-5xl md:text-6xl font-extrabold text-primary drop-shadow-lg" data-testid="text-hero-title">
                Expresso Pizza Lille
              </h1>
              <p className="mt-4 text-lg text-neutral-200 max-w-2xl mx-auto" data-testid="text-hero-subtitle">
                Pizzas artisanales, pâtes fraîches et sandwichs gourmands — sur place, à emporter ou en livraison.
              </p>
              <div className="mt-6 flex justify-center gap-3 flex-wrap">
                <Button asChild size="lg" className="rounded-2xl" variant="default" data-testid="button-order-hero">
                  <a href={`tel:${RESTO.phone}`}>
                    <Phone className="mr-2 h-4 w-4" />
                    Commander
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-2xl border-white/80 text-white bg-white/10 backdrop-blur" data-testid="button-facebook-hero">
                  <a href={RESTO.facebook} target="_blank" rel="noreferrer">
                    <Facebook className="w-4 h-4 mr-2" />
                    Facebook
                  </a>
                </Button>
              </div>
            </div>
          </Section>

          {/* Menu */}
          <Section id="menu" className="py-20 bg-neutral-950">
            <div className="max-w-7xl mx-auto px-4">
              <h2 id="menu-title" className="text-3xl md:text-4xl font-bold" data-testid="text-menu-title">Notre Menu</h2>
              <p className="mt-3 text-muted-foreground" data-testid="text-menu-description">
                Découvrez nos pizzas à base tomate ou crème fraîche, toutes préparées avec des ingrédients frais et locaux.
              </p>
              <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { icon: <Pizza className="w-6 h-6" />, title: "Reine", desc: "Jambon, champignons, mozzarella, olives" },
                  { icon: <Pizza className="w-6 h-6" />, title: "4 Fromages", desc: "Mozzarella, chèvre, bleu, emmental" },
                  { icon: <Pizza className="w-6 h-6" />, title: "Orientale", desc: "Merguez, poivrons, oignons rouges, mozzarella" },
                ].map((p, i) => (
                  <Card key={i} className="rounded-2xl" data-testid={`card-pizza-${i}`}>
                    <CardHeader className="flex flex-row items-center gap-3 space-y-0">
                      <div className="text-primary">{p.icon}</div>
                      <CardTitle>{p.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{p.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="mt-10 text-center">
                <Button asChild size="lg" className="rounded-2xl" data-testid="button-see-full-menu">
                  <a href="/menu">
                    <UtensilsCrossed className="w-4 h-4 mr-2" />
                    Voir le menu complet
                  </a>
                </Button>
              </div>
            </div>
          </Section>

          {/* Offres */}
          <Section id="offres" className="py-20 bg-black">
            <div className="max-w-7xl mx-auto px-4">
              <h2 id="offres-title" className="text-3xl md:text-4xl font-bold text-primary" data-testid="text-offers-title">
                Offres Spéciales
              </h2>
              <div className="mt-10 grid md:grid-cols-2 gap-6">
                {[
                  { icon: <Gift className="w-8 h-8 text-primary" />, title: "1 pizza achetée = la 2e à -50%", desc: "Valable tous les jours sur les pizzas à emporter." },
                  { icon: <UtensilsCrossed className="w-8 h-8 text-primary" />, title: "Livraison offerte", desc: "À partir de 15€ de commande sur Lille." },
                ].map((o, i) => (
                  <Card key={i} className="rounded-2xl" data-testid={`card-offer-${i}`}>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                      <div>{o.icon}</div>
                      <CardTitle className="text-base">{o.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{o.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </Section>

          {/* Galerie */}
          <Section id="galerie" className="py-20 bg-neutral-950">
            <div className="max-w-7xl mx-auto px-4">
              <h2 id="galerie-title" className="text-3xl md:text-4xl font-bold" data-testid="text-gallery-title">Galerie</h2>
              <div className="mt-10 grid md:grid-cols-3 gap-6">
                {gallery.map((src, i) => (
                  <div key={i} className="relative h-64 rounded-2xl overflow-hidden ring-1 ring-white/10" data-testid={`gallery-item-${i}`}>
                    <img src={src} alt={`Photo Expresso Pizza ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* Contact */}
          <Section id="contact" className="py-20 bg-black">
            <div className="max-w-7xl mx-auto px-4">
              <h2 id="contact-title" className="text-3xl md:text-4xl font-bold mb-10" data-testid="text-contact-title">
                Contact
              </h2>
              <div className="grid lg:grid-cols-3 gap-6">
                <Card className="rounded-2xl" data-testid="card-contact">
                  <CardHeader>
                    <CardTitle>Informations</CardTitle>
                  </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center gap-2" data-testid="contact-phone">
                    <Phone className="w-4 h-4" />
                    {RESTO.phoneDisplay}
                  </div>
                  <div className="flex items-start gap-2" data-testid="contact-address">
                    <MapPin className="w-4 h-4 mt-0.5" />
                    <a href={RESTO.gmaps} target="_blank" rel="noreferrer" className="underline hover:text-primary transition-colors">
                      {RESTO.address}
                    </a>
                  </div>
                  <div className="flex items-center gap-2" data-testid="contact-hours">
                    <Clock className="w-4 h-4" />
                    {RESTO.openingHours}
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-2xl lg:col-span-2" data-testid="card-map">
                <CardContent className="p-0">
                  <iframe
                    title="Localisation Expresso Pizza Lille"
                    className="w-full h-[360px] rounded-2xl"
                    loading="lazy"
                    src={`${RESTO.gmaps}&output=embed`}
                    data-testid="iframe-map"
                  />
                </CardContent>
              </Card>
              </div>
            </div>
          </Section>
        </main>

        <footer className="border-t border-primary/30 py-10 bg-neutral-950">
          <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-6 items-center">
            <div>
              <div className="font-bold text-primary" data-testid="footer-name">{RESTO.name}</div>
              <div className="text-sm text-muted-foreground">Pizzas artisanales • Livraison • Sur place</div>
            </div>
            <div className="text-sm text-muted-foreground text-center" data-testid="footer-copyright">
              © {new Date().getFullYear()} — Tous droits réservés.
            </div>
            <div className="flex justify-start md:justify-end">
              <Button asChild className="rounded-2xl" variant="default" data-testid="button-facebook-footer">
                <a href={RESTO.facebook} target="_blank" rel="noreferrer">
                  <Facebook className="w-4 h-4 mr-2" />
                  Facebook
                </a>
              </Button>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

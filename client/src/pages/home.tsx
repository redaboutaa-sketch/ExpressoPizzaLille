import { Phone, MapPin, Clock, Facebook, Pizza, UtensilsCrossed, Gift, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MobileMenu } from "@/components/mobile-menu";
import { LanguageToggle } from "@/components/language-toggle";
import { useLang } from "@/contexts/language-context";
import pizzaHero from "@assets/stock_images/delicious_pizza_8ee5688e.jpg";
import pizza1 from "@assets/stock_images/delicious_pizza_a3fa41f6.jpg";
import pizza2 from "@assets/stock_images/delicious_pizza_8a04627b.jpg";
import pizzaImg from "@assets/stock_images/delicious_margherita_0b342b75.jpg";
import pastaImg from "@assets/stock_images/fresh_pasta_penne_wi_f9afb6e3.jpg";
import sandwichImg from "@assets/image_1762847928645.png";
import burgerImg from "@assets/image_1762932425205.png";
import lasagnaImg from "@assets/stock_images/homemade_lasagna_bol_e141d6a3.jpg";
import dessertImg from "@assets/stock_images/tiramisu_dessert_wit_52ca4fb3.jpg";
import logo from "@assets/image_1762768142547.png";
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
  const gallery = [pizza1, pizza2, pizzaHero];
  const { t } = useLang();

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
      { "@type": "Offer", name: "1 Pizza achetée = la 2e à -50% (livraison)" },
      { "@type": "Offer", name: "1 Pizza achetée = 1 offerte (sur place / à emporter)" },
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
              <img src={logo} alt="Expresso Pizza" className="h-10 w-auto" />
              <span className="sr-only">Expresso Pizza Lille</span>
            </a>
            <nav className="hidden md:flex items-center gap-8 text-sm" data-testid="nav-main">
              <a href="#menu" className="hover:text-primary transition-colors" data-testid="link-menu">{t("Menu", "Menu")}</a>
              <a href="#offres" className="hover:text-primary transition-colors" data-testid="link-offers">{t("Offres", "Offers")}</a>
              <a href="#galerie" className="hover:text-primary transition-colors" data-testid="link-gallery">{t("Galerie", "Gallery")}</a>
              <a href="#contact" className="hover:text-primary transition-colors" data-testid="link-contact">Contact</a>
            </nav>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <Button asChild className="rounded-2xl hidden sm:flex" variant="default" data-testid="button-call-header">
                <a href={`tel:${RESTO.phone}`}>
                  <Phone className="mr-2 h-4 w-4" />
                  {RESTO.phoneDisplay}
                </a>
              </Button>
              <Button asChild className="rounded-2xl sm:hidden" size="icon" variant="default" data-testid="button-call-header-mobile">
                <a href={`tel:${RESTO.phone}`} aria-label={t("Appeler le restaurant", "Call the restaurant")}>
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
                {t(
                  "Pizzas artisanales, pâtes fraîches et sandwichs gourmands — sur place, à emporter ou en livraison.",
                  "Artisan pizzas, fresh pasta and gourmet sandwiches — dine in, takeaway or delivery."
                )}
              </p>
              <div className="mt-6 flex justify-center gap-3 flex-wrap">
                <Button asChild size="lg" className="rounded-2xl" variant="default" data-testid="button-order-hero">
                  <a href={`tel:${RESTO.phone}`}>
                    <Phone className="mr-2 h-4 w-4" />
                    {t("Commander", "Order")}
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
              <h2 id="menu-title" className="text-3xl md:text-4xl font-bold text-center mb-3" data-testid="text-menu-title">{t("Notre Menu Complet", "Our Full Menu")}</h2>
              <p className="text-center text-muted-foreground mb-12" data-testid="text-menu-description">
                {t("Toutes nos spécialités préparées avec des ingrédients frais", "All our specialties prepared with fresh ingredients")}
              </p>

              {/* Pizzas — infos générales */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30 shrink-0">
                    <img src={pizzaImg} alt="Pizzas" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">{t("Nos Pizzas", "Our Pizzas")}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{t("Pâte faite maison", "Homemade dough")} • {t("3 tailles", "3 sizes")}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary">26 cm — 11 €</Badge>
                      <Badge variant="secondary">31 cm — 15 €</Badge>
                      <Badge variant="secondary">40 cm — 22 €</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{t("Supplément ingrédient : 1 € / 1,50 € / 2 €", "Extra topping: 1 € / 1.50 € / 2 €")}</p>
                  </div>
                </div>
              </div>

              {/* Base sauce tomate */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-1 w-8 bg-primary rounded-full shrink-0" />
                  <h3 className="text-xl font-bold">{t("Base sauce tomate", "Tomato sauce base")} <span className="text-primary ml-1">— 17 {t("pizzas", "pizzas")}</span></h3>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { name: "Margherita",   desc: "Mozzarella, basilic" },
                    { name: "Sicilienne",   desc: "Mozzarella, anchois, câpres, olives, origan" },
                    { name: "Reine",        desc: "Mozzarella, jambon, champignon, origan" },
                    { name: "Chicken",      desc: "Mozzarella, poulet, oignons, poivrons, olives" },
                    { name: "Thon",         desc: "Mozzarella, thon, oignons, poivrons" },
                    { name: "Végétarienne", desc: "Mozzarella, champignons, artichauts, olives, poivrons, oignons" },
                    { name: "Bolognaise",   desc: "Mozzarella, sauce bolognaise à la viande hachée" },
                    { name: "Hawaïenne",    desc: "Mozzarella, jambon, poulet, ananas, oignons, sauce curry" },
                    { name: "Calzone",      desc: "Mozzarella, jambon, poivron, fromage, champignons" },
                    { name: "Spéciale",     desc: "Mozzarella, merguez, oignons, chorizo, œuf" },
                    { name: "Cannibale",    desc: "Mozzarella, bolognaise, merguez, jambon" },
                    { name: "4 Fromages",   desc: "Mozzarella, chèvre, gorgonzola, emmental, origan" },
                    { name: "Fruit de Mer", desc: "Mozzarella, fruit de mer, ail, origan" },
                    { name: "Orientale",    desc: "Mozzarella, merguez, œuf, poivrons, oignons, origan" },
                    { name: "Expresso",     desc: "Mozzarella, poulet, œuf, merguez, oignons, olives, champignons, poivrons" },
                    { name: "Royale",       desc: "Mozzarella, sauce BBQ, viande hachée, oignons, champignons, olives" },
                    { name: "Buffalo",      desc: "Mozzarella, boursin, poulet, merguez, oignons, sauce BBQ" },
                  ].map((pizza, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-tomate-${i}`}>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-primary mb-1">{pizza.name}</h4>
                        <p className="text-xs text-muted-foreground">{pizza.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Base crème fraîche */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-1 w-8 bg-primary rounded-full shrink-0" />
                  <h3 className="text-xl font-bold">{t("Base crème fraîche", "Fresh cream base")} <span className="text-primary ml-1">— 15 {t("pizzas", "pizzas")}</span></h3>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { name: "Saumon",       desc: "Mozzarella, saumon fumé, oignons, aneth" },
                    { name: "Maroilles",    desc: "Mozzarella, maroilles" },
                    { name: "Kebab",        desc: "Mozzarella, viande de kebab, oignons, pomme de terre, sauce blanche" },
                    { name: "Chèvre",       desc: "Mozzarella, chèvre, miel, salade, noix" },
                    { name: "Le Boursin",   desc: "Mozzarella, poulet, boursin, pomme de terre" },
                    { name: "Gorgonzola",   desc: "Mozzarella, gorgonzola" },
                    { name: "Burger",       desc: "Mozzarella, viande hachée, oignons, poivrons, sauce burger" },
                    { name: "Chicken Thaï", desc: "Mozzarella, poulet, poivron, oignons, sauce chili thaï piquante" },
                    { name: "La Figue",     desc: "Mozzarella, chèvre, miel, figues sèches" },
                    { name: "Suprême",      desc: "Mozzarella, pomme de terre, viande hachée, oignons" },
                    { name: "Chef",         desc: "Mozzarella, viande hachée, poulet, pomme de terre, oignons" },
                    { name: "Latina",       desc: "Mozzarella, saumon fumé, pomme de terre, oignons" },
                    { name: "Tartiflette",  desc: "Mozzarella, poulet, pomme de terre, oignon" },
                    { name: "Savoyarde",    desc: "Mozzarella, lardon, oignon, pomme de terre" },
                    { name: "Indienne",     desc: "Mozzarella, poulet, oignons, maïs, sauce curry" },
                  ].map((pizza, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-creme-${i}`}>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-primary mb-1">{pizza.name}</h4>
                        <p className="text-xs text-muted-foreground">{pizza.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Pâtes Section */}
              <div className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30">
                    <img src={pastaImg} alt="Pâtes" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">Pennes, Spaghettis ou Tagliatelles</h3>
                    <p className="text-sm text-muted-foreground">8€</p>
                  </div>
                </div>
                <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {[
                    "Bolognaise",
                    "Carbonara",
                    "Fruits de Mer",
                    "Saumon Fumé",
                    "3 Fromages",
                    "Champignon & Poulet",
                  ].map((pasta, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-pasta-${i}`}>
                      <CardContent className="p-4">
                        <p className="font-semibold text-sm">{pasta}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Burgers */}
              <div className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30">
                    <img src={burgerImg} alt="Burgers" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">Burgers</h3>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  {[
                    { 
                      name: "Cheese", 
                      desc: "Steak 45g, crudité, fromage sauce",
                      prices: { seul: "5,50€", menu: "8,50€" }
                    },
                    { 
                      name: "Fish Burger", 
                      desc: "Poisson pané, fromage, crudité, sauce fish",
                      prices: { seul: "5,50€", menu: "8,50€" }
                    },
                    { 
                      name: "Chicken", 
                      desc: "Poulet, crudité, fromage, sauce",
                      prices: { seul: "5,50€", menu: "8,50€" }
                    },
                    { 
                      name: "Tenders", 
                      desc: "Tenders, crudité, fromage, sauce",
                      prices: { seul: "6,00€", menu: "9,00€" }
                    },
                  ].map((burger, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-burger-${i}`}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold">{burger.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{burger.desc}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary">Seul {burger.prices.seul}</Badge>
                          <Badge variant="secondary">Menu {burger.prices.menu}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <Card className="rounded-xl">
                  <CardContent className="p-4">
                    <p className="font-semibold text-sm mb-2">Suppléments</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">Galette PDT +1€</Badge>
                      <Badge variant="secondary">Chèvre +1€</Badge>
                      <Badge variant="secondary">Gorgonzola +1€</Badge>
                      <Badge variant="secondary">Viande +2€</Badge>
                      <Badge variant="secondary">Jambon dinde +2€</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sandwiches Section */}
              <div className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30">
                    <img src={sandwichImg} alt="Sandwiches" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">Sandwiches & Panini</h3>
                    <p className="text-sm text-muted-foreground">4€</p>
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    "Jambon de Dinde",
                    "Poulet Curry",
                    "Saumon Fumé",
                    "3 Fromages",
                    "Chèvre Miel",
                  ].map((sandwich, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-sandwich-${i}`}>
                      <CardContent className="p-4">
                        <p className="font-semibold text-sm">{sandwich}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Sandwich Chaud */}
              <div className="mb-16">
                <h3 className="text-xl font-bold text-primary mb-4">Sandwich Chaud</h3>
                <Card className="rounded-xl" data-testid="card-hot-sandwich">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold">Brochetté de Poulet, Viande de Kebab, Kebab Classique</p>
                      <div className="flex gap-2 ml-4">
                        <Badge variant="secondary" className="whitespace-nowrap">Seul 5,50€</Badge>
                        <Badge variant="secondary" className="whitespace-nowrap">Menu 8,50€</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sandwich Roulé */}
              <div className="mb-16">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-primary">Compose ton Roulé</h3>
                  <Badge variant="secondary" className="text-base">6€</Badge>
                </div>
                <Card className="rounded-xl" data-testid="card-compose-roule">
                  <CardContent className="p-4">
                    <div className="grid md:grid-cols-3 gap-4 text-sm mb-4">
                      <div>
                        <p className="font-semibold text-primary mb-2">Viande</p>
                        <p className="text-xs text-muted-foreground">Poulet, Viande Kebab, Viande Hachée</p>
                      </div>
                      <div>
                        <p className="font-semibold text-primary mb-2">Tes 2 légumes</p>
                        <p className="text-xs text-muted-foreground">Oignons, Poivrons, Olives Noires, Champignons, Maïs, Pomme de Terre</p>
                      </div>
                      <div>
                        <p className="font-semibold text-primary mb-2">Ta Sauce</p>
                        <p className="text-xs text-muted-foreground">Mayo, Ketchup, Américaine, Samouraï, Andalouse, Hannibal, Pitta</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <p className="text-xs font-semibold">Extras: Merguez, Lardons, Saumon, Jambon, Chèvre, Gorgonzola, Boursin</p>
                        <Badge variant="secondary">+1€</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Lasagne */}
              <div className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30">
                    <img src={lasagnaImg} alt="Lasagne" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">Lasagne</h3>
                    <p className="text-sm text-muted-foreground">9€</p>
                  </div>
                </div>
                <Card className="rounded-xl max-w-md" data-testid="card-lasagna">
                  <CardContent className="p-4">
                    <p className="font-semibold">Lasagne Bolognaise</p>
                  </CardContent>
                </Card>
              </div>

              {/* Desserts & Boissons */}
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="relative h-32 w-32 rounded-xl overflow-hidden ring-2 ring-primary/30">
                    <img src={dessertImg} alt="Desserts" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-primary">Desserts & Boissons</h3>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { name: "Eau", price: "1€" },
                    { name: "Café", price: "1,50€" },
                    { name: "Boissons 33cl", price: "1,50€" },
                    { name: "Boissons 50cl", price: "2€" },
                    { name: "Boissons 1,5L", price: "3€" },
                    { name: "Boissons 2L", price: "3,50€" },
                    { name: "Tiramisu Maison (Caramel, Spéculos, Oreo Chocolat)", price: "2,80€" },
                    { name: "Häagen-Dazs 100ml", price: "3€" },
                  ].map((item, i) => (
                    <Card key={i} className="rounded-xl" data-testid={`card-dessert-${i}`}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <p className="font-semibold text-sm flex-1">{item.name}</p>
                          <Badge variant="secondary" className="ml-2">{item.price}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="mt-12 text-center">
                <Button asChild size="lg" className="rounded-2xl" data-testid="button-order-online">
                  <a href="/menu">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {t("Commander en ligne", "Order online")}
                  </a>
                </Button>
              </div>
            </div>
          </Section>

          {/* Offres */}
          <Section id="offres" className="py-20 bg-black">
            <div className="max-w-7xl mx-auto px-4">
              <h2 id="offres-title" className="text-3xl md:text-4xl font-bold text-primary" data-testid="text-offers-title">
                {t("Offres Spéciales", "Special Offers")}
              </h2>
              <div className="mt-10 grid md:grid-cols-2 gap-6">
                {[
                  { icon: <Gift className="w-8 h-8 text-primary" />, title: t("1 pizza achetée = la 2e à -50%", "1 pizza bought = 2nd at -50%"), desc: t("En livraison uniquement.", "Delivery only.") },
                  { icon: <Gift className="w-8 h-8 text-primary" />, title: t("1 pizza achetée = 1 offerte", "Buy 1 pizza = 1 free"), desc: t("Sur place ou à emporter.", "Dine in or takeaway.") },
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
              <h2 id="galerie-title" className="text-3xl md:text-4xl font-bold" data-testid="text-gallery-title">{t("Galerie", "Gallery")}</h2>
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
                {t("Contact", "Contact")}
              </h2>
              <div className="grid lg:grid-cols-3 gap-6">
                <Card className="rounded-2xl" data-testid="card-contact">
                  <CardHeader>
                    <CardTitle>{t("Informations", "Information")}</CardTitle>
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
              © {new Date().getFullYear()} — {t("Tous droits réservés.", "All rights reserved.")}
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

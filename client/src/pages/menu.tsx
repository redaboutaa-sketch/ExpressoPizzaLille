import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pizza, ShoppingCart, ArrowLeft } from "lucide-react";
import { useCart } from "@/contexts/cart-context";
import { useToast } from "@/hooks/use-toast";
import { CartIcon } from "@/components/cart-icon";
import logo from "@assets/image_1762768142547.png";
import type { MenuItem, MenuCategory } from "@shared/schema";

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { addToCart } = useCart();
  const { toast } = useToast();

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<MenuCategory[]>({
    queryKey: ["/api/categories"],
  });

  const { data: menuItems = [], isLoading: itemsLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === "all" 
        ? "/api/menu-items" 
        : `/api/menu-items?categoryId=${selectedCategory}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch menu items");
      return response.json();
    },
  });

  const filteredItems = selectedCategory === "all" 
    ? menuItems 
    : menuItems.filter(item => item.categoryId === selectedCategory);

  if (categoriesLoading || itemsLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <Pizza className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon" data-testid="button-back-home">
              <a href="/">
                <ArrowLeft className="w-4 h-4" />
              </a>
            </Button>
            <h1 className="text-4xl md:text-5xl font-bold" data-testid="text-menu-page-title">
              Notre Menu
            </h1>
          </div>
          <CartIcon />
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="w-full justify-start mb-8 flex-wrap h-auto gap-2" data-testid="menu-category-tabs">
            <TabsTrigger value="all" data-testid="tab-all">
              Tous
            </TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger 
                key={category.id} 
                value={category.id}
                data-testid={`tab-${category.name}`}
              >
                {category.nameFr}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <Card key={item.id} className="overflow-hidden" data-testid={`menu-item-${item.id}`}>
                {item.imageUrl && (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.nameFr}
                      className="w-full h-full object-cover"
                      data-testid={`menu-item-image-${item.id}`}
                    />
                  </div>
                )}
                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle data-testid={`menu-item-name-${item.id}`}>{item.nameFr}</CardTitle>
                    <Badge variant="secondary" className="text-lg font-bold" data-testid={`menu-item-price-${item.id}`}>
                      {item.price}€
                    </Badge>
                  </div>
                  <CardDescription data-testid={`menu-item-description-${item.id}`}>
                    {item.descriptionFr}
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button 
                    className="w-full" 
                    disabled={!item.available}
                    onClick={() => {
                      addToCart(item);
                      toast({
                        title: "Ajouté au panier",
                        description: `${item.nameFr} a été ajouté à votre panier`,
                      });
                    }}
                    data-testid={`button-add-to-cart-${item.id}`}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {item.available ? "Ajouter au panier" : "Indisponible"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-20" data-testid="empty-menu-message">
              <Pizza className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-xl text-muted-foreground">
                Aucun article dans cette catégorie pour le moment.
              </p>
            </div>
          )}
        </Tabs>
      </div>
    </div>
  );
}

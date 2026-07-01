import { useState } from "react";
import { useCart } from "@/contexts/cart-context";
import { useLang } from "@/contexts/language-context";
import { LanguageToggle } from "@/components/language-toggle";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Minus, Plus, X, ShoppingCart, CheckCircle, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  customerEmail: z.string().email("Email invalide"),
  customerPhone: z.string().min(10, "Numéro de téléphone invalide"),
  customerAddress: z.string().optional(),
  deliveryType: z.enum(["delivery", "takeaway", "dine-in"]),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const { toast } = useToast();
  const { lang, t } = useLang();
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [orderId, setOrderId] = useState<string>("");

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerAddress: "",
      deliveryType: "takeaway",
      notes: "",
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: CheckoutForm) => {
      const order = {
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        customerAddress: data.customerAddress || "",
        deliveryType: data.deliveryType,
        totalAmount: totalPrice.toFixed(2),
        notes: data.notes || "",
      };

      const items = cart.map((item) => ({
        menuItemId: item.id,
        name: item.nameFr,
        price: item.price,
        quantity: item.quantity,
      }));

      const response = await apiRequest("POST", "/api/orders", { order, items });
      return response.json();
    },
    onSuccess: (data: any) => {
      setOrderId(data.order.id);
      setOrderConfirmed(true);
      clearCart();
      toast({
        title: t("Commande confirmée !", "Order confirmed!"),
        description: t("Nous avons bien reçu votre commande.", "We have received your order."),
      });
    },
    onError: () => {
      toast({
        title: t("Erreur", "Error"),
        description: t("Une erreur est survenue lors de la commande.", "An error occurred while placing your order."),
        variant: "destructive",
      });
    },
  });

  if (orderConfirmed) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto mb-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl">{t("Commande confirmée !", "Order confirmed!")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              {t(
                "Merci pour votre commande. Nous vous contacterons bientôt pour confirmer les détails.",
                "Thank you for your order. We will contact you soon to confirm the details."
              )}
            </p>
            <p className="text-sm">
              <strong>{t("Numéro de commande :", "Order number:")} </strong> {orderId.substring(0, 8)}
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Button asChild className="w-full" data-testid="button-continue-shopping">
              <a href="/menu">{t("Continuer mes achats", "Continue shopping")}</a>
            </Button>
            <Button asChild variant="outline" className="w-full" data-testid="button-back-home">
              <a href="/">{t("Retour à l'accueil", "Back to home")}</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2" data-testid="text-empty-cart">
            {t("Votre panier est vide", "Your cart is empty")}
          </h1>
          <p className="text-muted-foreground mb-6">
            {t("Ajoutez des articles depuis notre menu", "Add items from our menu")}
          </p>
          <Button asChild data-testid="button-go-to-menu">
            <a href="/menu">{t("Voir le menu", "View menu")}</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon" data-testid="button-back-menu">
              <a href="/menu">
                <ArrowLeft className="w-4 h-4" />
              </a>
            </Button>
            <h1 className="text-4xl font-bold" data-testid="text-cart-title">
              {t("Mon panier", "My cart")}
            </h1>
          </div>
          <LanguageToggle />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <Card key={item.id} data-testid={`cart-item-${item.id}`}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={lang === "fr" ? item.nameFr : (item.nameEn || item.nameFr)}
                        className="w-24 h-24 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold" data-testid={`cart-item-name-${item.id}`}>
                            {lang === "fr" ? item.nameFr : (item.nameEn || item.nameFr)}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {lang === "fr" ? item.descriptionFr : (item.descriptionEn || item.descriptionFr)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          data-testid={`button-remove-${item.id}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            data-testid={`button-decrease-${item.id}`}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="w-8 text-center" data-testid={`quantity-${item.id}`}>{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            data-testid={`button-increase-${item.id}`}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <Badge variant="secondary" className="text-lg" data-testid={`item-total-${item.id}`}>
                          {(parseFloat(item.price) * item.quantity).toFixed(2)}€
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t("Récapitulatif", "Summary")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>{t(`Articles (${totalItems})`, `Items (${totalItems})`)}</span>
                  <span data-testid="text-total-price">{totalPrice.toFixed(2)}€</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("Informations de commande", "Order information")}</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit((data) => createOrderMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="customerName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("Nom complet", "Full name")}</FormLabel>
                          <FormControl>
                            <Input placeholder="Jean Dupont" {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="jean@example.com" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("Téléphone", "Phone")}</FormLabel>
                          <FormControl>
                            <Input placeholder="06 12 34 56 78" {...field} data-testid="input-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="deliveryType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("Type de commande", "Order type")}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-delivery-type">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="takeaway">{t("À emporter", "Takeaway")}</SelectItem>
                              <SelectItem value="delivery">{t("Livraison", "Delivery")}</SelectItem>
                              <SelectItem value="dine-in">{t("Sur place", "Dine in")}</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {form.watch("deliveryType") === "delivery" && (
                      <FormField
                        control={form.control}
                        name="customerAddress"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("Adresse de livraison", "Delivery address")}</FormLabel>
                            <FormControl>
                              <Input placeholder="226 Rue d'Arras, Lille" {...field} data-testid="input-address" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("Notes (optionnel)", "Notes (optional)")}</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder={t("Instructions spéciales...", "Special instructions...")}
                              {...field}
                              data-testid="textarea-notes"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={createOrderMutation.isPending}
                      data-testid="button-submit-order"
                    >
                      {createOrderMutation.isPending
                        ? t("Envoi...", "Sending...")
                        : t("Passer la commande", "Place order")}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

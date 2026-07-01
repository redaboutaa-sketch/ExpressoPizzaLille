import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Trash2, Plus, Check, X, LogOut, ShoppingBag, Star, Pizza, Tag } from "lucide-react";
import type { MenuItem, MenuCategory, Order, Review } from "@shared/schema";

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  ready: "Prête",
  delivered: "Livrée",
  cancelled: "Annulée",
};

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-600",
  confirmed: "bg-blue-600",
  preparing: "bg-orange-600",
  ready: "bg-green-600",
  delivered: "bg-gray-600",
  cancelled: "bg-red-600",
};

function MenuItemDialog({
  open,
  onClose,
  item,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  item: MenuItem | null;
  categories: MenuCategory[];
}) {
  const { toast } = useToast();
  const isEdit = !!item;

  const [form, setForm] = useState({
    categoryId: item?.categoryId ?? "",
    nameFr: item?.nameFr ?? "",
    nameEn: item?.nameEn ?? "",
    descriptionFr: item?.descriptionFr ?? "",
    descriptionEn: item?.descriptionEn ?? "",
    price: item?.price ?? "",
    imageUrl: item?.imageUrl ?? "",
    available: item?.available ?? true,
    order: item?.order ?? 0,
  });

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) {
        return apiRequest("PUT", `/api/admin/menu-items/${item!.id}`, data);
      }
      return apiRequest("POST", "/api/admin/menu-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu-items"] });
      toast({ title: isEdit ? "Article mis à jour" : "Article créé" });
      onClose();
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de sauvegarder l'article", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      ...form,
      name: form.nameFr,
      description: form.descriptionFr,
      price: String(form.price),
      order: Number(form.order),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier l'article" : "Nouvel article"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Catégorie</Label>
            <Select value={form.categoryId} onValueChange={(v) => set("categoryId", v)}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Choisir une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.nameFr}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Nom (FR)</Label>
              <Input data-testid="input-name-fr" value={form.nameFr} onChange={(e) => set("nameFr", e.target.value)} required />
            </div>
            <div>
              <Label>Nom (EN)</Label>
              <Input data-testid="input-name-en" value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} required />
            </div>
          </div>
          <div>
            <Label>Description (FR)</Label>
            <Textarea data-testid="input-desc-fr" value={form.descriptionFr} onChange={(e) => set("descriptionFr", e.target.value)} rows={2} required />
          </div>
          <div>
            <Label>Description (EN)</Label>
            <Textarea data-testid="input-desc-en" value={form.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} rows={2} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Prix (€)</Label>
              <Input data-testid="input-price" type="number" step="0.01" min="0" value={form.price} onChange={(e) => set("price", e.target.value)} required />
            </div>
            <div>
              <Label>Ordre d'affichage</Label>
              <Input data-testid="input-order" type="number" min="0" value={form.order} onChange={(e) => set("order", e.target.value)} />
            </div>
          </div>
          <div>
            <Label>URL de l'image (optionnel)</Label>
            <Input data-testid="input-image-url" value={form.imageUrl ?? ""} onChange={(e) => set("imageUrl", e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="available"
              checked={form.available}
              onChange={(e) => set("available", e.target.checked)}
              data-testid="checkbox-available"
            />
            <Label htmlFor="available">Disponible</Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-item">
              {mutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CategoryDialog({
  open,
  onClose,
  category,
}: {
  open: boolean;
  onClose: () => void;
  category: MenuCategory | null;
}) {
  const { toast } = useToast();
  const isEdit = !!category;
  const [form, setForm] = useState({
    name: category?.name ?? "",
    nameFr: category?.nameFr ?? "",
    nameEn: category?.nameEn ?? "",
    order: category?.order ?? 0,
  });
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) return apiRequest("PUT", `/api/admin/categories/${category!.id}`, data);
      return apiRequest("POST", "/api/admin/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: isEdit ? "Catégorie mise à jour" : "Catégorie créée" });
      onClose();
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de sauvegarder la catégorie", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ ...form, order: Number(form.order) });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Modifier la catégorie" : "Nouvelle catégorie"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Identifiant (slug)</Label>
            <Input data-testid="input-cat-slug" value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="ex: pizzas-tomate" disabled={isEdit} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Nom (FR)</Label>
              <Input data-testid="input-cat-name-fr" value={form.nameFr} onChange={(e) => set("nameFr", e.target.value)} required />
            </div>
            <div>
              <Label>Nom (EN)</Label>
              <Input data-testid="input-cat-name-en" value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} required />
            </div>
          </div>
          <div>
            <Label>Ordre d'affichage</Label>
            <Input data-testid="input-cat-order" type="number" min="0" value={form.order} onChange={(e) => set("order", e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-category">
              {mutation.isPending ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MenuItemsTab({ categories }: { categories: MenuCategory[] }) {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [filterCatId, setFilterCatId] = useState<string>("all");

  const { data: items = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/menu-items/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/menu-items"] });
      toast({ title: "Article supprimé" });
    },
    onError: () => toast({ title: "Erreur de suppression", variant: "destructive" }),
  });

  const getCatName = (catId: string) => categories.find((c) => c.id === catId)?.nameFr ?? catId;
  const filtered = filterCatId === "all" ? items : items.filter((i) => i.categoryId === filterCatId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select value={filterCatId} onValueChange={setFilterCatId}>
          <SelectTrigger className="w-60" data-testid="select-filter-category">
            <SelectValue placeholder="Toutes les catégories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les catégories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nameFr}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={() => { setEditItem(null); setDialogOpen(true); }} data-testid="button-add-item">
          <Plus className="w-4 h-4 mr-2" /> Ajouter un article
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-center py-8">Chargement...</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <Card key={item.id} data-testid={`admin-item-${item.id}`}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.nameFr} className="w-12 h-12 rounded-md object-cover shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium truncate" data-testid={`admin-item-name-${item.id}`}>{item.nameFr}</p>
                    <p className="text-sm text-muted-foreground truncate">{item.descriptionFr}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">{getCatName(item.categoryId)}</Badge>
                      <Badge variant={item.available ? "secondary" : "destructive"} className="text-xs">
                        {item.available ? "Disponible" : "Indisponible"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-primary" data-testid={`admin-item-price-${item.id}`}>{item.price}€</span>
                  <Button size="icon" variant="outline" onClick={() => { setEditItem(item); setDialogOpen(true); }} data-testid={`button-edit-item-${item.id}`}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="destructive" onClick={() => deleteMutation.mutate(item.id)} disabled={deleteMutation.isPending} data-testid={`button-delete-item-${item.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-8">Aucun article dans cette catégorie.</p>
          )}
        </div>
      )}

      <MenuItemDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        item={editItem}
        categories={categories}
      />
    </div>
  );
}

function CategoriesTab() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCat, setEditCat] = useState<MenuCategory | null>(null);

  const { data: categories = [], isLoading } = useQuery<MenuCategory[]>({
    queryKey: ["/api/categories"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/menu-items"] });
      toast({ title: "Catégorie supprimée" });
    },
    onError: () => toast({ title: "Erreur de suppression", variant: "destructive" }),
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => { setEditCat(null); setDialogOpen(true); }} data-testid="button-add-category">
          <Plus className="w-4 h-4 mr-2" /> Ajouter une catégorie
        </Button>
      </div>
      {isLoading ? (
        <p className="text-muted-foreground text-center py-8">Chargement...</p>
      ) : (
        <div className="space-y-2">
          {categories.map((cat) => (
            <Card key={cat.id} data-testid={`admin-cat-${cat.id}`}>
              <CardContent className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-medium">{cat.nameFr}</p>
                  <p className="text-sm text-muted-foreground">{cat.nameEn} · slug: {cat.name} · ordre: {cat.order}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="icon" variant="outline" onClick={() => { setEditCat(cat); setDialogOpen(true); }} data-testid={`button-edit-cat-${cat.id}`}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="destructive" onClick={() => deleteMutation.mutate(cat.id)} disabled={deleteMutation.isPending} data-testid={`button-delete-cat-${cat.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <CategoryDialog open={dialogOpen} onClose={() => setDialogOpen(false)} category={editCat} />
    </div>
  );
}

function OrdersTab() {
  const { toast } = useToast();
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest("PUT", `/api/admin/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: "Statut mis à jour" });
    },
    onError: () => toast({ title: "Erreur", variant: "destructive" }),
  });

  return (
    <div className="space-y-4">
      {isLoading ? (
        <p className="text-muted-foreground text-center py-8">Chargement...</p>
      ) : orders.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">Aucune commande pour le moment.</p>
      ) : (
        orders.map((order) => (
          <Card key={order.id} data-testid={`admin-order-${order.id}`}>
            <CardContent className="py-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{order.customerName}</p>
                  <p className="text-sm text-muted-foreground">{order.customerEmail} · {order.customerPhone}</p>
                  {order.customerAddress && <p className="text-sm text-muted-foreground">{order.customerAddress}</p>}
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleString("fr-FR")} · {order.deliveryType === "delivery" ? "Livraison" : order.deliveryType === "pickup" ? "À emporter" : "Sur place"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary text-lg">{order.totalAmount}€</p>
                  <Badge className={`${ORDER_STATUS_COLORS[order.status] ?? "bg-gray-600"} text-white`}>
                    {ORDER_STATUS_LABELS[order.status] ?? order.status}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Changer le statut</Label>
                <Select
                  value={order.status}
                  onValueChange={(status) => statusMutation.mutate({ id: order.id, status })}
                >
                  <SelectTrigger className="w-52 mt-1" data-testid={`select-order-status-${order.id}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {order.notes && <p className="text-sm italic text-muted-foreground">Note: {order.notes}</p>}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

function ReviewsTab() {
  const { toast } = useToast();
  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: ["/api/admin/reviews"],
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PUT", `/api/admin/reviews/${id}/approve`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      toast({ title: "Avis approuvé" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      toast({ title: "Avis supprimé" });
    },
  });

  return (
    <div className="space-y-3">
      {isLoading ? (
        <p className="text-muted-foreground text-center py-8">Chargement...</p>
      ) : reviews.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">Aucun avis pour le moment.</p>
      ) : (
        reviews.map((review) => (
          <Card key={review.id} data-testid={`admin-review-${review.id}`}>
            <CardContent className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{review.customerName}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                      ))}
                    </div>
                    <Badge variant={review.approved ? "secondary" : "outline"} className="text-xs">
                      {review.approved ? "Publié" : "En attente"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(review.createdAt).toLocaleString("fr-FR")}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {!review.approved && (
                    <Button size="icon" variant="outline" onClick={() => approveMutation.mutate(review.id)} disabled={approveMutation.isPending} data-testid={`button-approve-review-${review.id}`}>
                      <Check className="w-4 h-4 text-green-500" />
                    </Button>
                  )}
                  <Button size="icon" variant="destructive" onClick={() => deleteMutation.mutate(review.id)} disabled={deleteMutation.isPending} data-testid={`button-delete-review-${review.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

export default function AdminPage() {
  const { user, logout, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: categories = [] } = useQuery<MenuCategory[]>({
    queryKey: ["/api/categories"],
  });

  const { data: allItems = [] } = useQuery<MenuItem[]>({
    queryKey: ["/api/menu-items"],
  });

  const { data: allOrders = [] } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    enabled: !!user?.isAdmin,
  });

  const { data: allReviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/admin/reviews"],
    enabled: !!user?.isAdmin,
  });

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Pizza className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !user.isAdmin) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Card className="p-8 text-center space-y-4">
          <p className="text-lg font-medium">Accès réservé aux administrateurs</p>
          <div className="flex gap-3 justify-center">
            <Button asChild variant="outline"><a href="/login">Se connecter</a></Button>
            <Button asChild><a href="/">Accueil</a></Button>
          </div>
        </Card>
      </div>
    );
  }

  const pendingOrders = allOrders.filter((o) => o.status === "pending").length;
  const pendingReviews = allReviews.filter((r) => !r.approved).length;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Pizza className="w-6 h-6 text-primary" />
            <div>
              <h1 className="font-bold text-lg leading-tight" data-testid="text-admin-title">Administration</h1>
              <p className="text-xs text-muted-foreground">Expresso Pizza Lille</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">Bonjour, {user.username}</span>
            <Button variant="ghost" size="icon" onClick={handleLogout} data-testid="button-admin-logout">
              <LogOut className="w-4 h-4" />
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href="/" data-testid="link-admin-home">Voir le site</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="py-4 text-center">
              <Pizza className="w-6 h-6 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold" data-testid="stat-items-count">{allItems.length}</p>
              <p className="text-xs text-muted-foreground">Articles</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <Tag className="w-6 h-6 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold" data-testid="stat-categories-count">{categories.length}</p>
              <p className="text-xs text-muted-foreground">Catégories</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <ShoppingBag className="w-6 h-6 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold" data-testid="stat-orders-count">{allOrders.length}</p>
              <p className="text-xs text-muted-foreground">
                Commandes {pendingOrders > 0 && <span className="text-primary">({pendingOrders} en attente)</span>}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4 text-center">
              <Star className="w-6 h-6 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold" data-testid="stat-reviews-count">{allReviews.length}</p>
              <p className="text-xs text-muted-foreground">
                Avis {pendingReviews > 0 && <span className="text-primary">({pendingReviews} à valider)</span>}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="menu-items">
          <TabsList className="mb-6 flex-wrap h-auto gap-1" data-testid="admin-tabs">
            <TabsTrigger value="menu-items" data-testid="tab-admin-menu-items">
              <Pizza className="w-4 h-4 mr-1.5" /> Articles du menu
            </TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-admin-categories">
              <Tag className="w-4 h-4 mr-1.5" /> Catégories
            </TabsTrigger>
            <TabsTrigger value="orders" data-testid="tab-admin-orders">
              <ShoppingBag className="w-4 h-4 mr-1.5" />
              Commandes
              {pendingOrders > 0 && <Badge className="ml-1.5 bg-primary text-white text-xs">{pendingOrders}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="reviews" data-testid="tab-admin-reviews">
              <Star className="w-4 h-4 mr-1.5" />
              Avis
              {pendingReviews > 0 && <Badge className="ml-1.5 bg-primary text-white text-xs">{pendingReviews}</Badge>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="menu-items">
            <MenuItemsTab categories={categories} />
          </TabsContent>
          <TabsContent value="categories">
            <CategoriesTab />
          </TabsContent>
          <TabsContent value="orders">
            <OrdersTab />
          </TabsContent>
          <TabsContent value="reviews">
            <ReviewsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

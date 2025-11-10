import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/cart-context";

export function CartIcon() {
  const { totalItems } = useCart();

  return (
    <Button asChild variant="outline" className="relative" data-testid="button-cart">
      <a href="/cart">
        <ShoppingCart className="w-4 h-4" />
        {totalItems > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
            data-testid="cart-count"
          >
            {totalItems}
          </Badge>
        )}
      </a>
    </Button>
  );
}

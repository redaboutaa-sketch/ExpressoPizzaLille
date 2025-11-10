import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={toggleMenu}
        data-testid="button-mobile-menu-toggle"
        aria-label="Toggle mobile menu"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {isOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-black/95 backdrop-blur md:hidden" data-testid="mobile-menu">
          <nav className="flex flex-col p-6 gap-6">
            <a
              href="#menu"
              className="text-lg hover:text-primary transition-colors"
              onClick={closeMenu}
              data-testid="link-menu-mobile"
            >
              Menu
            </a>
            <a
              href="#offres"
              className="text-lg hover:text-primary transition-colors"
              onClick={closeMenu}
              data-testid="link-offers-mobile"
            >
              Offres
            </a>
            <a
              href="#galerie"
              className="text-lg hover:text-primary transition-colors"
              onClick={closeMenu}
              data-testid="link-gallery-mobile"
            >
              Galerie
            </a>
            <a
              href="#contact"
              className="text-lg hover:text-primary transition-colors"
              onClick={closeMenu}
              data-testid="link-contact-mobile"
            >
              Contact
            </a>
          </nav>
        </div>
      )}
    </>
  );
}

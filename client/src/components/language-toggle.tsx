import { useLang } from "@/contexts/language-context";
import { Button } from "@/components/ui/button";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLang(lang === "fr" ? "en" : "fr")}
      data-testid="button-language-toggle"
      className={`font-semibold text-sm ${className}`}
      aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}
    >
      {lang === "fr" ? "EN" : "FR"}
    </Button>
  );
}

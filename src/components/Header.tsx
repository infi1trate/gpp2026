import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import logo from "@/assets/pizzadao-logo.png";

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <a href="#" className="flex items-center">
          <img src={logo} alt="PizzaDAO" className="h-7 sm:h-8" />
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          <a href="#about" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">About</a>
          <a href="#cities" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Find a Party</a>
          <a href="#partners" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Partners</a>
        </nav>

        <div className="flex items-center gap-3">
          <a href="https://www.rsv.pizza/gpp" target="_blank" rel="noopener noreferrer" className="hidden sm:block">
            <Button variant="default" size="sm" className="font-display font-bold rounded-full px-6">
              Host a Party
            </Button>
          </a>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full transition-colors hover:bg-secondary/50"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/30 bg-background/95 backdrop-blur-lg">
          <nav className="flex flex-col px-6 py-4 gap-1">
            <a href="#about" onClick={() => setMobileOpen(false)} className="font-body text-base font-medium text-foreground/80 py-3 transition-colors hover:text-foreground">About</a>
            <a href="#cities" onClick={() => setMobileOpen(false)} className="font-body text-base font-medium text-foreground/80 py-3 transition-colors hover:text-foreground">Find a Party</a>
            <a href="#partners" onClick={() => setMobileOpen(false)} className="font-body text-base font-medium text-foreground/80 py-3 transition-colors hover:text-foreground">Partners</a>
            <a
              href="https://www.rsv.pizza/gpp"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2"
            >
              <Button variant="default" className="font-display font-bold rounded-full w-full py-3">
                Host a Party
              </Button>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;

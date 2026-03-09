import { Pizza } from "lucide-react";
import { Button } from "./ui/button";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Pizza className="w-7 h-7 text-primary" />
          <span className="font-display text-xl font-bold text-foreground">PizzaDAO</span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          <a href="#about" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">About</a>
          <a href="#cities" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Find a Party</a>
          <a href="#partners" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Partners</a>
          <a href="#merch" className="font-body text-sm font-medium text-foreground/70 hover:text-foreground transition-colors">Merch</a>
        </nav>
        <Button variant="default" size="sm" className="font-display font-bold rounded-full px-6">
          Get Merch
        </Button>
      </div>
    </header>
  );
};

export default Header;

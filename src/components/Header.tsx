import { Button } from "./ui/button";
import logo from "@/assets/pizzadao-logo.png";

const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-6 py-3 flex items-center justify-between">
        <a href="#" className="flex items-center">
          <img src={logo} alt="PizzaDAO" className="h-8" />
        </a>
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

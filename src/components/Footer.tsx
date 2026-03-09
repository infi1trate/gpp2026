import { Pizza } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-12 bg-foreground">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Pizza className="w-6 h-6 text-accent" />
            <span className="font-display text-lg font-bold text-secondary">PizzaDAO</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://twitter.com/PizzaDAO" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/60 hover:text-secondary transition-colors">
              Twitter
            </a>
            <a href="https://instagram.com/pizzadao" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/60 hover:text-secondary transition-colors">
              Instagram
            </a>
            <a href="https://discord.gg/pizzadao" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/60 hover:text-secondary transition-colors">
              Discord
            </a>
          </div>
          <p className="font-body text-sm text-secondary/40">
            Molto Bene! 🍕 © 2026 PizzaDAO
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

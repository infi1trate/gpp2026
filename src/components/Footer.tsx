import { Pizza } from "lucide-react";

const Footer = () => {
  return (
    <footer className="py-14 md:py-16 bg-foreground">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-center gap-8">
          {/* Brand */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <Pizza className="w-8 h-8 text-accent" />
              <span className="font-hub-display text-2xl md:text-3xl text-secondary tracking-wide">
                PizzaDAO
              </span>
            </div>
            <p className="font-body text-sm text-secondary/30 max-w-xs text-center leading-relaxed">
              The world's largest decentralized pizza party. Every May 22.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-8">
            <a href="https://twitter.com/PizzaDAO" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors">
              Twitter
            </a>
            <a href="https://instagram.com/pizzadao" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors">
              Instagram
            </a>
            <a href="https://discord.gg/pizzadao" target="_blank" rel="noopener noreferrer" className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors">
              Discord
            </a>
          </div>

          {/* Divider */}
          <div className="w-12 h-px bg-secondary/10" />

          <p className="font-body text-xs text-secondary/30">
            Molto Bene! 🍕 © 2026 PizzaDAO
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

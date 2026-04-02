import logo from "@/assets/pizzadao-logo.png";

const Footer = () => {
  return (
    <footer className="py-12 sm:py-14 md:py-16 bg-foreground overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-6 sm:gap-8">
          {/* Brand */}
          <div className="flex flex-col items-center gap-3 sm:gap-4">
            <img src={logo} alt="PizzaDAO" className="h-7 sm:h-8 brightness-0 invert" />
            <p className="font-body text-[13px] sm:text-sm text-secondary/40 max-w-[260px] sm:max-w-xs text-center leading-relaxed">
              The world's largest decentralized pizza party. Every May 22.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-1 sm:gap-8">
            <a
              href="https://twitter.com/PizzaDAO"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-4 sm:px-1 min-h-[44px] flex items-center"
            >
              Twitter
            </a>
            <a
              href="https://instagram.com/pizzadao"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-4 sm:px-1 min-h-[44px] flex items-center"
            >
              Instagram
            </a>
            <a
              href="https://discord.gg/pizzadao"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-4 sm:px-1 min-h-[44px] flex items-center"
            >
              Discord
            </a>
          </div>

          {/* Divider */}
          <div className="w-10 h-px bg-secondary/10" />

          <p className="font-body text-xs text-secondary/30">
            Molto Bene! 🍕 © 2026 PizzaDAO
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import logo from "@/assets/pizzadao-logo.png";

const Footer = () => {
  return (
    <footer className="py-10 sm:py-12 md:py-14 bg-foreground overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-5 sm:gap-6">
          {/* Brand */}
          <div className="flex flex-col items-center gap-2.5 sm:gap-3">
            <img src={logo} alt="PizzaDAO" className="h-7 sm:h-8 brightness-0 invert" />
            <p className="font-body text-[13px] sm:text-sm text-secondary/40 max-w-[260px] sm:max-w-xs text-center leading-relaxed">
              The world's largest decentralized pizza party. Every May 22.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-1 sm:gap-6">
            <a
              href="https://twitter.com/PizzaDAO"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-3 sm:px-1 min-h-[44px] flex items-center"
            >
              Twitter
            </a>
            <a
              href="https://instagram.com/pizzadao"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-3 sm:px-1 min-h-[44px] flex items-center"
            >
              Instagram
            </a>
            <a
              href="https://discord.gg/pizzadao"
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-sm text-secondary/50 hover:text-secondary transition-colors py-2 px-3 sm:px-1 min-h-[44px] flex items-center"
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

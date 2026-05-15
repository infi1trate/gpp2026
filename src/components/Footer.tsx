import logo from "@/assets/pizzadao-logo.png";

const Footer = () => {
  const socials = [
    {
      name: "Twitter",
      href: "https://x.com/pizza_dao",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-[18px] h-[18px]">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: "Instagram",
      href: "https://instagram.com/pizza_dao",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-[18px] h-[18px]">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: "Discord",
      href: "https://discord.pizzadao.xyz",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-[20px] h-[20px]">
          <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3.2a.074.074 0 0 0-.079.037c-.34.6-.719 1.384-.984 2-1.844-.276-3.68-.276-5.486 0-.265-.628-.658-1.4-1-2a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 5.171 4.369a.07.07 0 0 0-.032.027C2.533 8.27 1.806 12.054 2.165 15.79a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.2 14.2 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-4.317-.838-8.07-3.549-11.395a.061.061 0 0 0-.031-.028zM8.02 13.515c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.974 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="py-10 sm:py-12 md:py-14 bg-foreground overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center gap-5 sm:gap-6">
          {/* Brand */}
          <div className="flex flex-col items-center gap-2.5 sm:gap-3">
            <img src={logo} alt="PizzaDAO" loading="lazy" decoding="async" className="h-7 sm:h-8 brightness-0 invert" />
            <p className="font-body text-[13px] sm:text-sm text-secondary/40 max-w-[260px] sm:max-w-xs text-center leading-relaxed">
              The world's largest decentralized pizza party. Every May 22.
            </p>
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                className="text-secondary/50 hover:text-secondary transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-secondary/5"
              >
                {s.icon}
              </a>
            ))}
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

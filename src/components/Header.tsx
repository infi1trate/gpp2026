import { useState, useEffect } from "react";
import { Menu, X, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { PixelButton } from "./ui/pixel-button";
import { useSoundEnabled } from "@/contexts/SoundContext";
import { trackButtonClick } from "@/lib/analytics";
import logo from "@/assets/pizzadao-logo.png";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Find a Party", href: "#cities" },
  { label: "Gallery", href: "/gallery" },
  { label: "Partners", href: "#partners" },
];

const socials = [
  {
    name: "Twitter",
    href: "https://x.com/pizza_dao",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-[15px] h-[15px]">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com/pizza_dao",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-[15px] h-[15px]">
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
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-[17px] h-[17px]">
        <path d="M20.317 4.369A19.79 19.79 0 0 0 16.558 3.2a.074.074 0 0 0-.079.037c-.34.6-.719 1.384-.984 2-1.844-.276-3.68-.276-5.486 0-.265-.628-.658-1.4-1-2a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 5.171 4.369a.07.07 0 0 0-.032.027C2.533 8.27 1.806 12.054 2.165 15.79a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.2 14.2 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-4.317-.838-8.07-3.549-11.395a.061.061 0 0 0-.031-.028zM8.02 13.515c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.974 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
      </svg>
    ),
  },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { soundEnabled, toggleSound } = useSoundEnabled();

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div
        className="backdrop-blur-md border-b transition-colors duration-300"
        style={{
          background: "hsla(var(--background) / 0.82)",
          borderColor: "hsl(var(--border) / 0.4)",
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center shrink-0">
            <img src={logo} alt="PizzaDAO" className="h-7 sm:h-8" />
          </a>

          {/* Desktop nav — centered */}
          <nav className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.href}
                  to={link.href}
                  className="font-body text-[13px] font-medium text-foreground/60 hover:text-foreground transition-colors duration-200"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-body text-[13px] font-medium text-foreground/60 hover:text-foreground transition-colors duration-200"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Social icons — desktop only */}
            <div className="hidden md:flex items-center gap-0.5 mr-1">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="flex items-center justify-center w-9 h-9 rounded-full text-foreground/50 hover:text-foreground hover:bg-foreground/5 transition-all duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>

            {/* Sound toggle */}
            <button
              onClick={toggleSound}
              className="flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 hover:bg-foreground/5 active:scale-95"
              aria-label={soundEnabled ? "Mute sounds" : "Unmute sounds"}
              title={soundEnabled ? "Sound on" : "Sound off"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={soundEnabled ? "on" : "off"}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                >
                  {soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-foreground/50" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-foreground/30" />
                  )}
                </motion.div>
              </AnimatePresence>
            </button>

            {/* CTA — visible on sm+ */}
            <PixelButton asChild variant="primary" size="sm" className="hidden sm:inline-flex">
              <a
                href="https://www.rsv.pizza/gpp"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackButtonClick("host_a_party", { location: "header_desktop" })}
              >
                Host a Party
              </a>
            </PixelButton>

            {/* Hamburger — md and below */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 hover:bg-foreground/5 active:scale-95"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Menu className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sheet overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[-1] md:hidden"
              style={{ background: "hsla(var(--foreground) / 0.15)" }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-b"
              style={{
                background: "hsla(var(--background) / 0.97)",
                backdropFilter: "blur(24px)",
                borderColor: "hsl(var(--border) / 0.25)",
              }}
            >
              <div className="container mx-auto px-6 py-5 flex flex-col gap-1">
                {/* Social icons at top */}
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-center gap-2 pb-3 mb-1 border-b"
                  style={{ borderColor: "hsl(var(--border) / 0.15)" }}
                >
                  {socials.map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center w-11 h-11 rounded-full text-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-all duration-200"
                    >
                      {s.icon}
                    </a>
                  ))}
                </motion.div>
                {navLinks.map((link, i) => {
                  const cls = "font-body text-[15px] font-medium text-foreground/75 hover:text-foreground py-3.5 transition-colors duration-200 border-b last:border-b-0";
                  const style = { borderColor: "hsl(var(--border) / 0.1)" };
                  const motionProps = {
                    initial: { opacity: 0, x: -12 } as const,
                    animate: { opacity: 1, x: 0 } as const,
                    transition: { delay: i * 0.05, duration: 0.2 },
                  };
                  return link.href.startsWith("/") ? (
                    <motion.div key={link.href} {...motionProps}>
                      <Link
                        to={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={cls}
                        style={style}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  ) : (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cls}
                      style={style}
                      {...motionProps}
                    >
                      {link.label}
                    </motion.a>
                  );
                })}

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.25 }}
                  className="pt-3 sm:hidden"
                >
                  <PixelButton asChild variant="primary" size="lg" block>
                    <a
                      href="https://www.rsv.pizza/gpp"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackButtonClick("host_a_party", { location: "header_mobile" });
                        setMobileOpen(false);
                      }}
                    >
                      Host a Party
                    </a>
                  </PixelButton>
                </motion.div>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

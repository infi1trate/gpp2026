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
            <img src={logo} alt="PizzaDAO" decoding="async" fetchPriority="high" className="h-7 sm:h-8" />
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

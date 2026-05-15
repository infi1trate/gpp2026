import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Minus, Plus, ShoppingBag, Sparkles, ExternalLink } from "lucide-react";
import { PixelButton } from "./ui/pixel-button";
import { fetchMerchProduct, type ShopifyProductNode, type ShopifyVariant } from "@/lib/shopifyApi";
import { useCartStore } from "@/stores/cartStore";
import teeFront from "@/assets/merch/gpp2026-tee-front.png";
import teeBack from "@/assets/merch/gpp2026-tee-back.png";
import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";

const MICRO_DETAILS = [
  "Worldwide delivery",
  "Premium heavyweight blanks",
  "Supports local organizers",
];

const HEADLINE_OVERRIDE = "Global Pizza Party 2026 Tee";
const SUBTEXT =
  "Limited pre-order run for Bitcoin Pizza Day 2026. Designed for organizers, builders, pizza enjoyers, and internet citizens everywhere.";

const MerchPreorderSection = () => {
  const [product, setProduct] = useState<ShopifyProductNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState<"front" | "back">("back");

  const addItem = useCartStore((s) => s.addItem);
  const isCartLoading = useCartStore((s) => s.isLoading);
  const getCheckoutUrl = useCartStore((s) => s.getCheckoutUrl);

  useEffect(() => {
    let alive = true;
    fetchMerchProduct().then((p) => {
      if (!alive) return;
      setProduct(p);
      setLoading(false);
      const sizes = p?.options.find((o) => o.name.toLowerCase() === "size")?.values ?? [];
      const preferred = sizes.find((s) => s.toLowerCase() === "m") ?? sizes[0] ?? null;
      setSize(preferred);
    });
    return () => { alive = false; };
  }, []);

  const sizes = useMemo(
    () => product?.options.find((o) => o.name.toLowerCase() === "size")?.values ?? [],
    [product],
  );

  // Match a variant for the selected size — prefer White if a Color option exists.
  const selectedVariant: ShopifyVariant | undefined = useMemo(() => {
    if (!product || !size) return undefined;
    const variants = product.variants.edges.map((e) => e.node);
    const matches = variants.filter((v) =>
      v.selectedOptions.some((o) => o.name.toLowerCase() === "size" && o.value === size),
    );
    const white = matches.find((v) =>
      v.selectedOptions.some((o) => o.name.toLowerCase() === "color" && o.value.toLowerCase() === "white"),
    );
    return white ?? matches[0] ?? variants[0];
  }, [product, size]);

  const price = selectedVariant?.price ?? product?.priceRange.minVariantPrice;
  const formattedPrice = price ? `${price.currencyCode} ${parseFloat(price.amount).toFixed(0)}` : "";

  const handlePreorder = async () => {
    if (!product || !selectedVariant) return;
    const image = product.images.edges[0]?.node?.url;
    await addItem(
      {
        variantId: selectedVariant.id,
        productTitle: HEADLINE_OVERRIDE,
        variantTitle: selectedVariant.title,
        imageUrl: image,
        price: selectedVariant.price,
      },
      quantity,
    );
    const url = useCartStore.getState().getCheckoutUrl();
    if (url) window.open(url, "_blank");
  };

  return (
    <section
      id="merch"
      className="relative py-20 sm:py-28 md:py-32 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, hsla(200, 80%, 96%, 0) 0%, hsla(200, 70%, 94%, 0.5) 35%, hsla(140, 50%, 95%, 0.45) 100%)",
      }}
    >
      {/* Atmospheric clouds */}
      <img
        src={cloud1}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="hidden md:block absolute -top-8 left-[6%] w-44 opacity-60 pointer-events-none select-none"
      />
      <img
        src={cloud2}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="hidden md:block absolute top-24 right-[8%] w-56 opacity-50 pointer-events-none select-none"
      />

      <div className="container mx-auto px-5 sm:px-8">
        {/* Section eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10 sm:mb-14"
        >
          <span className="inline-flex items-center gap-2 font-hub text-[11px] sm:text-xs uppercase tracking-[0.28em] text-primary font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Official Merch · Pre-order
            <Sparkles className="w-3.5 h-3.5" />
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
          {/* LEFT — Floating product */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
            className="lg:col-span-7 relative"
          >
            <div className="relative aspect-square max-w-[560px] mx-auto">
              {/* Soft elliptical glow behind shirt */}
              <div
                aria-hidden
                className="absolute inset-x-[10%] bottom-[8%] h-[60%] rounded-[50%] blur-3xl opacity-60"
                style={{ background: "radial-gradient(ellipse, hsla(5, 90%, 60%, 0.18), transparent 70%)" }}
              />
              {/* Limited badge */}
              <motion.div
                animate={{ y: [0, -6, 0], rotate: [-6, -6, -6] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="absolute z-20 top-3 right-3 sm:top-6 sm:right-6 px-4 py-2 rounded-2xl shadow-lg"
                style={{
                  background: "hsl(var(--accent))",
                  boxShadow: "0 8px 24px hsla(45, 90%, 50%, 0.35)",
                }}
              >
                <span className="font-hub-display text-sm sm:text-base text-accent-foreground tracking-wide">
                  Limited Drop
                </span>
              </motion.div>

              {/* Production stamp */}
              <div
                aria-hidden
                className="absolute z-20 bottom-3 left-3 sm:bottom-6 sm:left-6 px-2.5 py-1 border border-foreground/30 rounded-sm font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/60 bg-background/40 backdrop-blur-sm"
              >
                GPP·2026 / Edition 06
              </div>

              <motion.img
                key={view}
                src={view === "front" ? teeFront : teeBack}
                alt={`${HEADLINE_OVERRIDE} — ${view}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="relative z-10 w-full h-full object-contain drop-shadow-[0_30px_50px_rgba(15,30,50,0.18)]"
                style={{ animation: "float 6s ease-in-out infinite" }}
              />
            </div>

            {/* Front / back toggle */}
            <div className="mt-6 flex items-center justify-center gap-2">
              {(["front", "back"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-4 py-1.5 rounded-full font-hub text-[11px] uppercase tracking-[0.18em] transition-all ${
                    view === v
                      ? "bg-foreground text-background"
                      : "bg-background/60 text-foreground/60 hover:text-foreground border border-foreground/10"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </motion.div>

          {/* RIGHT — Copy + purchase */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 70, damping: 18, delay: 0.05 }}
            className="lg:col-span-5"
          >
            <h2 className="font-hub-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[0.98] text-foreground tracking-tight">
              {HEADLINE_OVERRIDE}
            </h2>

            <p className="mt-5 sm:mt-6 prose-editorial text-foreground/75 max-w-md">
              {SUBTEXT}
            </p>

            {/* Micro details */}
            <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-2 max-w-md">
              {MICRO_DETAILS.map((d) => (
                <li key={d} className="flex items-start gap-2 font-body text-[13px] text-foreground/70 leading-snug">
                  <span className="mt-1.5 w-1 h-1 rounded-full bg-primary shrink-0" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>

            {/* Size selector */}
            {sizes.length > 0 && (
              <div className="mt-8">
                <div className="flex items-baseline justify-between mb-2.5">
                  <span className="font-hub text-[11px] uppercase tracking-[0.22em] text-foreground/55">Size</span>
                  {size && (
                    <span className="font-hub text-[11px] uppercase tracking-[0.18em] text-foreground/50">
                      {size}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => {
                    const active = size === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`min-w-[44px] h-11 px-3 rounded-xl font-hub text-sm font-semibold tracking-wide transition-all ${
                          active
                            ? "bg-foreground text-background shadow-md scale-[1.02]"
                            : "bg-background/70 text-foreground/80 border border-foreground/12 hover:border-foreground/40"
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + price */}
            <div className="mt-7 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-hub text-[11px] uppercase tracking-[0.22em] text-foreground/55 mr-1">
                  Qty
                </span>
                <div className="inline-flex items-center rounded-xl border border-foreground/12 bg-background/70 overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-10 grid place-items-center text-foreground/70 hover:text-foreground hover:bg-foreground/5"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-hub tabular-nums text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="w-9 h-10 grid place-items-center text-foreground/70 hover:text-foreground hover:bg-foreground/5"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {formattedPrice && (
                <div className="text-right">
                  <div className="font-hub text-[10px] uppercase tracking-[0.22em] text-foreground/50">Pre-order</div>
                  <div className="font-hub-display text-2xl text-foreground tabular-nums">
                    {formattedPrice}
                  </div>
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="mt-6">
              <PixelButton
                variant="primary"
                size="xl"
                block
                onClick={handlePreorder}
                disabled={loading || !product || !selectedVariant || isCartLoading}
              >
                {isCartLoading ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <>
                    <ShoppingBag />
                    Order your shirt
                    <ExternalLink className="opacity-70" />
                  </>
                )}
              </PixelButton>
              {!loading && !product && (
                <p className="mt-3 text-center font-body text-xs text-foreground/50">
                  The 2026 tee drops soon — check back shortly.
                </p>
              )}
            </div>

            {/* Subtle social signal */}
            <div className="mt-6 flex items-center justify-center gap-2 font-hub text-[11px] uppercase tracking-[0.24em] text-foreground/45">
              <span className="w-6 h-px bg-foreground/15" />
              The Global Pizza Party Uniform
              <span className="w-6 h-px bg-foreground/15" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MerchPreorderSection;

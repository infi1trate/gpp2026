import { useEffect, useMemo, useState } from "react";
import { getPartnerEventsSync } from "@/lib/partnerEvents";
import { preloadRsvpEvents, subscribeRsvpEvents } from "@/lib/rsvpEvents";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { allRsvPartners } from "@/data/allPartners";
import { trackSponsorClick } from "@/lib/analytics";
import { Search } from "lucide-react";

import { partnerPages } from "@/data/partnerPages";
import rootstockLogo from "@/assets/partners/rootstock-logo.png";
import tangemLogo from "@/assets/partners/tangem-logo.png";
import ethconfLogo from "@/assets/partners/ethconf-logo.png";
import ubitelLogo from "@/assets/partners/ubitel-logo.png";
import bitvavoLogo from "@/assets/partners/bitvavo-logo.png";
import confluxLogo from "@/assets/partners/conflux-logo.png";

interface AllPartnersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional: when set, clicking a pinned partner with rsvp events opens the events modal instead of navigating. */
  onOpenEvents?: (partner: { slug: string; name: string; logo: string; url?: string; hasDetailPage?: boolean; brandColor?: string }) => void;
}

// Highlighted partners pinned to the top of the modal, in order.
// `slug` matches the rsv.pizza eventTag → partner mapping in `partnerEventTags.ts`.
const pinnedPartners = [
  { slug: "rootstock", name: "Rootstock", url: "https://rootstock.io/", logo: rootstockLogo, brandColor: "20, 80%, 50%" },
  { slug: "tangem", name: "Tangem", url: "https://tangem.com/", logo: tangemLogo, brandColor: "210, 70%, 45%" },
  { slug: "ethconf", name: "ETHConf", url: "https://ethconf.org/", logo: ethconfLogo, brandColor: "245, 60%, 55%" },
  { slug: "ubitel", name: "Ubitel", url: "https://ubi.tel/", logo: ubitelLogo, brandColor: "180, 50%, 40%" },
  { slug: "bitvavo", name: "Bitvavo", url: "https://bitvavo.com/", logo: bitvavoLogo, brandColor: "215, 75%, 50%" },
  { slug: "conflux", name: "Conflux", url: "https://confluxnetwork.org/", logo: confluxLogo, brandColor: "260, 60%, 50%" },
];

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const hiddenNames = new Set<string>([
  ...partnerPages.map((p) => normalize(p.name)),
  ...pinnedPartners.map((p) => normalize(p.name)),
]);
const restPartners = allRsvPartners.filter((p) => !hiddenNames.has(normalize(p.name)));
const totalCount = pinnedPartners.length + restPartners.length;

const AllPartnersModal = ({ open, onOpenChange, onOpenEvents }: AllPartnersModalProps) => {
  const [query, setQuery] = useState("");
  // Force re-render when rsvp cache hydrates so pinned event counts appear.
  const [, setTick] = useState(0);
  useEffect(() => {
    preloadRsvpEvents();
    const unsub = subscribeRsvpEvents(() => setTick((n) => n + 1));
    return unsub;
  }, []);

  const { pinnedFiltered, restFiltered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { pinnedFiltered: pinnedPartners, restFiltered: restPartners };
    return {
      pinnedFiltered: pinnedPartners.filter((p) => p.name.toLowerCase().includes(q)),
      restFiltered: restPartners.filter((p) => p.name.toLowerCase().includes(q)),
    };
  }, [query]);

  const hasResults = pinnedFiltered.length + restFiltered.length > 0;

  const renderPinnedCard = (partner: typeof pinnedPartners[number]) => {
    const eventCount = getPartnerEventsSync(partner.slug).length;
    const handleClick = (e: React.MouseEvent) => {
      trackSponsorClick(partner.slug, { source: "all_partners_modal_pinned", name: partner.name });
      if (eventCount > 0 && onOpenEvents) {
        e.preventDefault();
        onOpenEvents({
          slug: partner.slug,
          name: partner.name,
          logo: partner.logo,
          url: partner.url,
          hasDetailPage: false,
          brandColor: partner.brandColor,
        });
      }
    };
    return (
      <a
        key={partner.slug}
        href={partner.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        title={partner.name}
        className="pixel-card relative flex flex-col items-center justify-center rounded-[14px] p-3 sm:p-4 aspect-square transition-all duration-300 group cursor-pointer border-2 hover:-translate-y-0.5"
        style={{
          background: "hsla(0, 0%, 100%, 0.85)",
          borderColor: `hsla(${partner.brandColor}, 0.25)`,
        }}
      >
        {eventCount > 0 && (
          <span
            className="absolute top-1.5 left-1.5 font-hub text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-[5px] border-2"
            style={{
              color: `hsl(${partner.brandColor})`,
              background: `hsla(${partner.brandColor}, 0.1)`,
              borderColor: `hsla(${partner.brandColor}, 0.3)`,
            }}
          >
            {eventCount}
          </span>
        )}
        <img
          src={partner.logo}
          alt={partner.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-auto max-w-[80%] max-h-[55%] object-contain opacity-90 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
        />
        <span className="mt-2 font-hub text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-muted-foreground/70 group-hover:text-muted-foreground transition-all duration-300 text-center line-clamp-2 px-1">
          {partner.name}
        </span>
      </a>
    );
  };

  const renderCard = (partner: { name: string; url: string; logo: string }) => (
    <a
      key={`${partner.name}-${partner.url}`}
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackSponsorClick(partner.name.toLowerCase().replace(/\s+/g, "-"), {
          source: "all_partners_modal",
          name: partner.name,
        })
      }
      title={partner.name}
      className="pixel-card relative flex flex-col items-center justify-center rounded-[14px] p-3 sm:p-4 aspect-square transition-all duration-300 group cursor-pointer border-2 hover:-translate-y-0.5"
      style={{
        background: "hsla(0, 0%, 100%, 0.75)",
        borderColor: "hsl(var(--border) / 0.5)",
      }}
    >
      <img
        src={partner.logo}
        alt={partner.name}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-auto max-w-[80%] max-h-[55%] object-contain opacity-80 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
      />
      <span className="mt-2 font-hub text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-muted-foreground/60 group-hover:text-muted-foreground/90 transition-all duration-300 text-center line-clamp-2 px-1">
        {partner.name}
      </span>
    </a>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[88vh] rounded-2xl p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b-2 border-border/40 shrink-0">
          <DialogTitle className="font-hub-display text-xl sm:text-2xl">
            All {totalCount} partners
          </DialogTitle>
          <DialogDescription className="font-hub text-sm text-muted-foreground">
            Every org powering Global Pizza Party 2026.
          </DialogDescription>
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search partners…"
              className="pl-9 rounded-xl"
            />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {!hasResults ? (
            <p className="text-center text-sm text-muted-foreground py-12 font-hub">
              No partners match "{query}".
            </p>
          ) : (
            <>
              {pinnedFiltered.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {pinnedFiltered.map(renderPinnedCard)}
                </div>
              )}
              {restFiltered.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {restFiltered.map(renderCard)}
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AllPartnersModal;

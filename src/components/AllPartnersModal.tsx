import { useMemo, useState } from "react";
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

interface AllPartnersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");
const shownNames = new Set(partnerPages.map((p) => normalize(p.name)));
const visiblePartners = allRsvPartners.filter((p) => !shownNames.has(normalize(p.name)));

const AllPartnersModal = ({ open, onOpenChange }: AllPartnersModalProps) => {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visiblePartners;
    return visiblePartners.filter((p) => p.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[88vh] rounded-2xl p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b-2 border-border/40 shrink-0">
          <DialogTitle className="font-hub-display text-xl sm:text-2xl">
            All {visiblePartners.length} partners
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

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12 font-hub">
              No partners match "{query}".
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {filtered.map((partner) => (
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
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AllPartnersModal;

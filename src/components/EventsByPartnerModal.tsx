import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ExternalLink, ArrowRight } from "lucide-react";
import { usePartnerEvents } from "@/lib/partnerEvents";
import { trackSponsorClick } from "@/lib/analytics";
import CircleFlag from "@/components/ui/CircleFlag";
import { getRsvpEventSync, flagFor } from "@/lib/rsvpEvents";

interface EventsByPartnerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  partner: {
    slug: string;
    name: string;
    logo: string;
    url?: string;
    /** When provided, footer hides the "Read their story" CTA. */
    hasDetailPage?: boolean;
    /** Optional brand color "h, s%, l%" for ring accents. */
    brandColor?: string;
  };
}

const VISIBLE_INITIAL = 60;

const EventsByPartnerModal = ({ open, onOpenChange, partner }: EventsByPartnerModalProps) => {
  const { events, loading } = usePartnerEvents(partner.slug);
  const [expanded, setExpanded] = useState(false);

  const visible = useMemo(
    () => (expanded ? events : events.slice(0, VISIBLE_INITIAL)),
    [events, expanded],
  );
  const remaining = events.length - visible.length;
  const accent = partner.brandColor ?? "210, 30%, 40%";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] rounded-2xl p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b-2 border-border/40 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0 border-2"
              style={{
                background: "hsla(0, 0%, 100%, 0.9)",
                borderColor: `hsla(${accent}, 0.2)`,
              }}
            >
              <img src={partner.logo} alt={partner.name} className="max-w-[80%] max-h-[80%] object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="font-hub text-base sm:text-lg font-semibold normal-case tracking-normal">
                {partner.name} is supporting{" "}
                <span style={{ color: `hsl(${accent})` }}>{events.length}</span>{" "}
                {events.length === 1 ? "city" : "cities"}
              </DialogTitle>
              <DialogDescription className="font-hub text-xs sm:text-sm text-muted-foreground">
                Global Pizza Party 2026
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {loading && events.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12 font-hub">
              Loading events…
            </p>
          ) : events.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12 font-hub">
              No events tagged with {partner.name} yet — check back soon.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {visible.map(({ event, displayName, flag, countryCode }) => {
                  const live =
                    getRsvpEventSync(event.customUrl) ?? getRsvpEventSync(event.city);
                  const resolvedIso = countryCode ?? live?.countryCode ?? null;
                  const resolvedFlag = flag || flagFor(live?.country ?? null);
                  return (
                  <a
                    key={event.id}
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackSponsorClick(partner.slug, {
                        source: "partner_events_modal",
                        event_id: event.id,
                        city: displayName,
                      })
                    }
                    className="pixel-chip inline-flex items-center gap-1.5 rounded-[10px] border-2 px-2.5 py-1.5 font-hub text-xs sm:text-sm transition-all hover:-translate-y-0.5"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.85)",
                      borderColor: "hsl(var(--border) / 0.5)",
                      color: "hsl(var(--foreground) / 0.85)",
                    }}
                    title={`${displayName} — open RSVP`}
                  >
                    <CircleFlag
                      iso={resolvedIso}
                      flag={resolvedFlag}
                      size={16}
                      title={displayName}
                      decorative
                    />
                    <span className="truncate max-w-[14ch]">{displayName}</span>
                  </a>
                  );
                })}
              </div>
              {remaining > 0 && (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="mt-4 font-hub text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  + {remaining} more
                </button>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t-2 border-border/40 shrink-0 flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-center sm:justify-between">
          {partner.url && (
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackSponsorClick(partner.slug, { source: "partner_events_modal_visit", href: partner.url })
              }
              className="font-hub text-sm inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              Visit {partner.name}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {partner.hasDetailPage && (
            <RouterLink
              to={`/partners/${partner.slug}`}
              onClick={() => onOpenChange(false)}
              className="font-hub text-sm inline-flex items-center gap-1.5 text-foreground hover:underline underline-offset-4"
              style={{ color: `hsl(${accent})` }}
            >
              Read their story
              <ArrowRight className="w-4 h-4" />
            </RouterLink>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventsByPartnerModal;

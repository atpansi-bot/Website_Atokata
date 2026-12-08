import type { MakerContextNote } from "@/data/gallery";
import { useI18n } from "@/lib/i18n";

interface MakerContextBlockProps {
  note: MakerContextNote;
  className?: string;
  compact?: boolean;
}

/**
 * Displays the structured 3-part maker context ("Catatan Singkat")
 * explaining origin, main challenge, and favorite detail.
 */
export function MakerContextBlock({ note, className = "", compact = false }: MakerContextBlockProps) {
  const { t } = useI18n();

  return (
    <div
      className={`rounded-xl border border-border bg-secondary/30 ${compact ? "p-4" : "p-5"} ${className}`}
    >
      <p className="font-mono text-[11px] font-medium text-muted-foreground">
        {t.common.contextNoteHeading}
      </p>
      <dl className={`mt-3 grid gap-3 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3 md:gap-5"}`}>
        <div>
          <dt className="font-mono text-[11px] text-primary">{t.common.contextWhy}</dt>
          <dd className="mt-1 text-xs leading-relaxed text-foreground/90">{note.why}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] text-primary">{t.common.contextChallenge}</dt>
          <dd className="mt-1 text-xs leading-relaxed text-foreground/90">{note.challenge}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] text-primary">{t.common.contextFavorite}</dt>
          <dd className="mt-1 text-xs leading-relaxed text-foreground/90">{note.favorite}</dd>
        </div>
      </dl>
    </div>
  );
}

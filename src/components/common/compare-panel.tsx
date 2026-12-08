import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, Check, X, Minus } from "lucide-react";

export interface CompareAttribute {
  label: string;
  valueA: React.ReactNode;
  valueB: React.ReactNode;
  winner?: "a" | "b" | "tie" | "none";
  note?: string;
}

export interface CompareEntityHeader {
  title: string;
  subtitle?: string;
  href?: string;
  badge?: string;
  statsSummary?: string;
}

export interface ComparePanelProps {
  entityType: "game" | "character" | "weapon";
  entityA: CompareEntityHeader;
  entityB: CompareEntityHeader;
  attributes: CompareAttribute[];
  className?: string;
}

export function ComparePanel({
  entityType,
  entityA,
  entityB,
  attributes,
  className = "",
}: ComparePanelProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Side-by-side Headers */}
      <div className="grid grid-cols-2 gap-4">
        {/* Entity A */}
        <div className="rounded-2xl border-2 border-primary/40 bg-card p-5 shadow-[var(--shadow-border)] text-left flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-primary font-bold">
              Entitas A
            </div>
            <h3 className="mt-1 font-serif text-xl sm:text-2xl font-bold text-foreground">
              {entityA.href ? (
                <Link to={entityA.href as any} className="hover:text-primary transition-colors">
                  {entityA.title}
                </Link>
              ) : (
                entityA.title
              )}
            </h3>
            {entityA.subtitle && (
              <p className="mt-0.5 text-xs text-muted-foreground">{entityA.subtitle}</p>
            )}
          </div>
          {entityA.statsSummary && (
            <div className="mt-3 pt-2 border-t border-border/40 font-mono text-xs text-foreground font-semibold">
              {entityA.statsSummary}
            </div>
          )}
        </div>

        {/* Entity B */}
        <div className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-[var(--shadow-border)] text-left flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-bold">
              Entitas B
            </div>
            <h3 className="mt-1 font-serif text-xl sm:text-2xl font-bold text-foreground">
              {entityB.href ? (
                <Link to={entityB.href as any} className="hover:text-primary transition-colors">
                  {entityB.title}
                </Link>
              ) : (
                entityB.title
              )}
            </h3>
            {entityB.subtitle && (
              <p className="mt-0.5 text-xs text-muted-foreground">{entityB.subtitle}</p>
            )}
          </div>
          {entityB.statsSummary && (
            <div className="mt-3 pt-2 border-t border-border/40 font-mono text-xs text-foreground font-semibold">
              {entityB.statsSummary}
            </div>
          )}
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="w-full overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[var(--shadow-border)]">
        <div className="w-full overflow-x-auto -webkit-overflow-scrolling-touch">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-secondary/40 text-muted-foreground font-semibold">
                <th scope="col" className="px-4 py-3.5 w-1/3">Parameter</th>
                <th scope="col" className="px-4 py-3.5 w-1/3 text-primary">{entityA.title}</th>
                <th scope="col" className="px-4 py-3.5 w-1/3 text-foreground">{entityB.title}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {attributes.map((attr, idx) => (
                <tr key={idx} className="transition-colors hover:bg-secondary/20">
                  <td className="px-4 py-3 font-medium text-muted-foreground">
                    <div>{attr.label}</div>
                    {attr.note && <div className="text-[10px] text-muted-foreground/70">{attr.note}</div>}
                  </td>
                  <td
                    className={`px-4 py-3 font-medium ${
                      attr.winner === "a"
                        ? "text-primary font-bold bg-primary/5"
                        : "text-foreground"
                    }`}
                  >
                    {attr.valueA}
                  </td>
                  <td
                    className={`px-4 py-3 font-medium ${
                      attr.winner === "b"
                        ? "text-primary font-bold bg-primary/5"
                        : "text-foreground"
                    }`}
                  >
                    {attr.valueB}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

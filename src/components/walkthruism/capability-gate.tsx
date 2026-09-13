import type { ReactNode } from "react";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";
import { hasCapability } from "@/lib/walkthruism/capabilities";

type Props = {
  caps: WtGameCapabilities | undefined | null;
  require: keyof WtGameCapabilities;
  children: ReactNode;
  /** Optional fallback when capability is off — default: render nothing */
  fallback?: ReactNode;
};

/**
 * Renders children only when the game declares the capability.
 * Avoids empty UI for systems the game does not have.
 */
export function CapabilityGate({ caps, require, children, fallback = null }: Props) {
  if (!hasCapability(caps, require)) return <>{fallback}</>;
  return <>{children}</>;
}

type ListProps = {
  caps: WtGameCapabilities | undefined | null;
  children: (active: (keyof WtGameCapabilities)[]) => ReactNode;
};

export function WithActiveCapabilities({ caps, children }: ListProps) {
  const active = (
    Object.keys(caps || {}) as (keyof WtGameCapabilities)[]
  ).filter((k) => caps?.[k]);
  if (!active.length) return null;
  return <>{children(active)}</>;
}

import { Badge } from "@/components/ui/badge";
import type { DataStatus } from "@/lib/social/types";
import { relativeTime } from "@/lib/utils";

const labels: Record<DataStatus, string> = {
  ok: "Tersambung",
  unavailable: "Data tidak tersedia",
  not_public: "Tidak dipublikasikan",
  requires_connection: "Memerlukan koneksi",
  error: "Sumber gagal",
};

export function StatusBadge({ status }: { status: DataStatus }) {
  const tone = status === "ok" ? "ok" : status === "error" ? "warn" : "muted";
  return <Badge tone={tone}>{labels[status]}</Badge>;
}

export function Freshness({ at }: { at: string | null }) {
  if (!at) return <p className="text-xs text-muted-foreground">Belum ada sinkronisasi.</p>;
  return (
    <p className="text-xs text-muted-foreground tabular-nums">
      Terakhir disinkronkan: {relativeTime(at)}
    </p>
  );
}

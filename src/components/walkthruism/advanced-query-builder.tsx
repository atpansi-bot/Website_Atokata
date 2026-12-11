import { useCallback, useMemo, useState } from "react";
import {
  QUERY_FIELDS,
  newRule,
  rulesToCriteria,
  formatRulesSummary,
  type QueryRule,
  type QueryField,
  type QueryOperator,
} from "@/lib/walkthruism/filter/advanced-query";
import type { FilterCriteria } from "@/lib/walkthruism/filter";
import { resolveLocalized, useI18n } from "@/lib/i18n";

type Props = {
  genres: { id: string; name: string }[];
  platforms: { id: string; name: string }[];
  initialRules?: QueryRule[];
  onApply: (criteria: FilterCriteria) => void;
};

const inputClass = "h-9 w-full rounded-md bg-secondary px-2 text-sm";

export function AdvancedQueryBuilder({ genres, platforms, initialRules, onApply }: Props) {
  const { lang } = useI18n();
  const [rules, setRules] = useState<QueryRule[]>(() =>
    initialRules?.length
      ? initialRules
      : [
          newRule({ field: "genre", operator: "eq", value: "RPG" }),
          newRule({ field: "platform", operator: "eq", value: "PC" }),
          newRule({ field: "rating", operator: "gte", value: "8" }),
          newRule({ field: "year", operator: "gte", value: "2020" }),
          newRule({ field: "tag", operator: "eq", value: "Open World" }),
          newRule({ field: "tag", operator: "not", value: "Horror" }),
        ],
  );

  const summary = useMemo(() => formatRulesSummary(rules), [rules]);

  const update = useCallback((id: string, patch: Partial<QueryRule>) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const remove = useCallback((id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const add = useCallback(() => {
    setRules((prev) => [...prev, newRule()]);
  }, []);

  const apply = useCallback(() => {
    onApply(rulesToCriteria(rules));
  }, [rules, onApply]);

  const clear = useCallback(() => {
    setRules([newRule()]);
  }, []);

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div>
        <h2 className="text-base font-bold text-foreground">
          {resolveLocalized(lang, "Query builder", "Pembuat kueri", "Gawe kueri", "クエリビルダー")}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {resolveLocalized(
            lang,
            "Combine AND conditions. NOT negates a tag or genre using the same filter engine.",
            "Susun kondisi AND. Operator NOT meniadakan tag atau genre dengan engine filter yang sama.",
            "Gabungna syarat AND. Operator NOT ngilangi tag utawa genre nganggo mesin filter sing padha.",
            "AND条件を組み合わせます。NOT演算子は同じフィルターエンジンでタグやジャンルを除外します。",
          )}
        </p>
      </div>

      <ul className="space-y-2">
        {rules.map((rule, i) => {
          const fieldMeta = QUERY_FIELDS.find((f) => f.id === rule.field)!;
          const ops = fieldMeta.operators;
          return (
            <li key={rule.id} className="grid gap-2 sm:grid-cols-[auto_1fr_auto_1fr_auto] items-center">
              <span className="text-xs tabular-nums text-muted-foreground w-8">
                {i === 0 ? "" : "AND"}
              </span>
              <select
                className={inputClass}
                value={rule.field}
                onChange={(e) => {
                  const field = e.target.value as QueryField;
                  const meta = QUERY_FIELDS.find((f) => f.id === field)!;
                  const operator = meta.operators.includes(rule.operator)
                    ? rule.operator
                    : meta.operators[0];
                  update(rule.id, { field, operator });
                }}
                aria-label={`Condition ${i + 1} field`}
              >
                {QUERY_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
              <select
                className={inputClass}
                value={rule.operator}
                onChange={(e) => update(rule.id, { operator: e.target.value as QueryOperator })}
                aria-label={`Condition ${i + 1} operator`}
              >
                {ops.map((op) => (
                  <option key={op} value={op}>
                    {op === "eq" ? "=" : op === "gte" ? "≥" : op === "lte" ? "≤" : "NOT"}
                  </option>
                ))}
              </select>
              {rule.field === "genre" ? (
                <input
                  className={inputClass}
                  list="aq-genres"
                  value={rule.value}
                  onChange={(e) => update(rule.id, { value: e.target.value })}
                  placeholder="RPG"
                  aria-label={`Condition ${i + 1} genre`}
                />
              ) : rule.field === "platform" ? (
                <select
                  className={inputClass}
                  value={rule.value}
                  onChange={(e) => update(rule.id, { value: e.target.value })}
                  aria-label={`Condition ${i + 1} platform`}
                >
                  <option value="">—</option>
                  {platforms.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              ) : rule.field === "status" ? (
                <select
                  className={inputClass}
                  value={rule.value}
                  onChange={(e) => update(rule.id, { value: e.target.value })}
                  aria-label={`Condition ${i + 1} status`}
                >
                  <option value="">—</option>
                  <option value="released">released</option>
                  <option value="early-access">early-access</option>
                  <option value="upcoming">upcoming</option>
                  <option value="discontinued">discontinued</option>
                </select>
              ) : (
                <input
                  className={inputClass}
                  value={rule.value}
                  onChange={(e) => update(rule.id, { value: e.target.value })}
                  aria-label={`Condition ${i + 1} value`}
                  placeholder={
                    rule.field === "rating"
                      ? "8"
                      : rule.field === "year"
                        ? "2020"
                        : rule.field === "tag"
                          ? "Open World"
                          : resolveLocalized(lang, "value", "nilai", "nilai", "値")
                  }
                />
              )}
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => remove(rule.id)}
                aria-label={`Remove condition ${i + 1}`}
              >
                {resolveLocalized(lang, "Remove", "Hapus", "Busak", "削除")}
              </button>
            </li>
          );
        })}
      </ul>

      <datalist id="aq-genres">
        {genres.map((g) => (
          <option key={g.id} value={g.name} />
        ))}
      </datalist>

      <p className="font-mono text-xs text-muted-foreground break-all">{summary || "—"}</p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={add}
          className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs hover:bg-muted"
        >
          {resolveLocalized(lang, "+ Condition", "+ Kondisi", "+ Syarat", "+ 条件を追加")}
        </button>
        <button
          type="button"
          onClick={clear}
          className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs hover:bg-muted"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={apply}
          className="rounded-lg bg-foreground px-4 py-1.5 text-xs font-medium text-background hover:opacity-90"
        >
          {resolveLocalized(lang, "Apply query", "Terapkan query", "Terapna query", "クエリを適用")}
        </button>
      </div>
    </div>
  );
}

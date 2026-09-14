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

type Props = {
  genres: { id: string; name: string }[];
  platforms: { id: string; name: string }[];
  initialRules?: QueryRule[];
  onApply: (criteria: FilterCriteria) => void;
};

const inputClass = "h-9 w-full rounded-md bg-secondary px-2 text-sm";

export function AdvancedQueryBuilder({ genres, platforms, initialRules, onApply }: Props) {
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
    <div className="space-y-4 rounded-2xl border border-border bg-card/30 p-4">
      <div>
        <h2 className="font-serif text-xl">Query builder</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Susun kondisi AND. Operator NOT meniadakan tag/genre. Hasil diproses engine filter yang sama.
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
                aria-label="Field"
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
                aria-label="Operator"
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
                />
              ) : rule.field === "platform" ? (
                <select
                  className={inputClass}
                  value={rule.value}
                  onChange={(e) => update(rule.id, { value: e.target.value })}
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
                  placeholder={
                    rule.field === "rating"
                      ? "8"
                      : rule.field === "year"
                        ? "2020"
                        : rule.field === "tag"
                          ? "Open World"
                          : "nilai"
                  }
                />
              )}
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => remove(rule.id)}
              >
                Hapus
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
          className="rounded-full bg-secondary px-3 py-1.5 text-xs"
        >
          + Kondisi
        </button>
        <button
          type="button"
          onClick={clear}
          className="rounded-full bg-secondary px-3 py-1.5 text-xs"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={apply}
          className="rounded-full bg-primary px-4 py-1.5 text-xs text-primary-foreground"
        >
          Terapkan query
        </button>
      </div>
    </div>
  );
}

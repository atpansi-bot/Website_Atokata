# Universal Calculator Architecture

```text
Calculation Registry
        ↓
Game  (calculator-modules.json / engine.gameIds)
        ↓
Game Calculation Engine  (CalculationEngine.calculate)
        ↓
Ability / equipment  (context.options + character kit)
        ↓
Context  (CalculationContext)
        ↓
Modifier Pipeline  (runModifierPipeline)
        ↓
Result  (CalculationResult)
```

## Add a new game engine (no calculator rewrite)

1. Create `formula/plugins/my-game-engine.ts` using `createCalculationEngine({ id, label, gameIds, compute })`.
2. Register in `formula/plugins/index.ts`: `registerCalculationEngine(MyGameEngine)`.
3. Add module row in `source/calculator-modules.json`:
   `{ "gameSlug": "my-slug", "engineId": "my-game" }`.
4. Optionally set `hasDamageCalculator` on the game.

The `/calculator` UI only talks to the **registry** and **runCalculation** — it never embeds game formulas.

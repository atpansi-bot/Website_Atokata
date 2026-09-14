import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-empty": ["warn", { allowEmptyCatch: true }],
    },
  },
  {
    ignores: [
      "dist/**",
      ".vercel/**",
      ".tanstack/**",
      "node_modules/**",
      "public/**",
      "src/routeTree.gen.ts",
      "scripts/check-auth-invariant.mjs",
    ],
  },
];

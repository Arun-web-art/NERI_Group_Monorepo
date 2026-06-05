import js from "@eslint/js";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";

export default [
  {
    ignores: [
      ".next/**",
      "dist/**",
      "node_modules/**",
      "src/api/**",
      "src/components/forms/**",
      "src/components/neri/**",
      "src/routes/**",
      "src/router.tsx",
      "src/start.ts",
      "src/server.ts",
      "src/routeTree.gen.ts",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      globals: {
        React: "readonly",
        document: "readonly",
        window: "readonly",
        navigator: "readonly",
        crypto: "readonly",
        fetch: "readonly",
        console: "readonly",
        process: "readonly",
        RequestInit: "readonly",
      },
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
        project: ["./tsconfig.json"],
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-unused-vars": "off",
    },
  },
];

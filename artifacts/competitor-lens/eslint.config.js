import tsParser from "@typescript-eslint/parser";
import typescriptEslint from "@typescript-eslint/eslint-plugin";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

const browserGlobals = Object.fromEntries([
  "AbortController", "Blob", "CSS", "DOMException", "Document", "Element", "Event",
  "File", "FormData", "HTMLElement", "IntersectionObserver", "MutationObserver",
  "Node", "ResizeObserver", "URL", "URLSearchParams", "Window", "console", "document",
  "fetch", "localStorage", "navigator", "requestAnimationFrame", "sessionStorage",
  "setInterval", "setTimeout", "clearInterval", "clearTimeout", "window",
].map((name) => [name, "readonly"]));

export default [
  { ignores: ["dist/**", "node_modules/**"] },
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
      globals: browserGlobals,
    },
    plugins: {
      react,
      "@typescript-eslint": typescriptEslint,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
    },
    settings: { react: { version: "detect" } },
    rules: {
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      "@typescript-eslint/no-explicit-any": "error",
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react-hooks/exhaustive-deps": "error",
    },
  },
];

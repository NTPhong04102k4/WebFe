import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
    // Global ignores (must be an object with ONLY `ignores`)
    {
        ignores: ["**/node_modules/**", "**/dist/**", "**/.next/**", "**/build/**", "legacy/**"],
    },

    js.configs.recommended,
    tseslint.configs.recommended,

    {
        files: ["apps/*/src/**/*.{ts,tsx}", "packages/shared/src/**/*.{ts,tsx}"],
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
        },
        plugins: { "react-hooks": reactHooks },
        rules: {
            // Only the two classic hooks rules; the plugin's full preset adds React Compiler checks
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",

            // Warn, don't block CI
            "@typescript-eslint/no-explicit-any": "warn",
            "@typescript-eslint/no-unused-vars": [
                "warn",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
            ],
        },
    },
);

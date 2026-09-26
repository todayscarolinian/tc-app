import globals from "globals";
import { config as baseConfig } from "@todayscarolinian/eslint-config/base";

/**
 * Root ESLint config for files outside any workspace (e.g. scripts/).
 * Workspaces keep their own eslint.config.* files, which ESLint 10 resolves per file.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export default [
  ...baseConfig,
  {
    ignores: ["apps/**", "packages/**"],
  },
  {
    files: ["scripts/**/*.js"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
];

# ADR-003: Lint with Oxlint Instead of ESLint

## Status

**Accepted**

# Context

The shared ESLint config (`packages/eslint-config`) parsed files with `@babel/eslint-parser` and `@babel/preset-typescript`. Its `files` globs didn't include `.ts`/`.tsx`, so ESLint never linted a single TypeScript file in the monorepo.

Fixing that within ESLint runs into TypeScript 7:

- The standard TypeScript setup is `typescript-eslint`, which requires `typescript >=4.8.4 <6.1.0`. Every workspace uses TypeScript 7 (the native Go port), which doesn't ship the JavaScript compiler API that `typescript-eslint` depends on.
- With the Babel parser, `.tsx` files need an extra JSX plugin (Babel 8 no longer enables JSX for `.tsx`).
- The Babel parser strips types instead of understanding them, so the core `no-unused-vars` and `no-undef` rules report false positives on type-only imports and type names, and would have to be turned off for TypeScript files.
- That setup still has no type-aware rules (`no-floating-promises`, `no-misused-promises`, and others) and no `no-explicit-any`, so the "no `any`" convention would be enforced only by review.

[Oxlint](https://oxc.rs/docs/guide/usage/linter.html) parses TypeScript natively. Its type-aware rules run through `oxlint-tsgolint`, which is built on typescript-go, the TypeScript 7 compiler. A trial run on every workspace worked on TypeScript 7 without a second TypeScript install.

Alternatives considered:

- **Keep ESLint with the Babel parser until `typescript-eslint` supports TypeScript 7.** Rejected: there is no release date, and the gaps above remain until then.
- **Pin TypeScript 6.0 for ESLint only**, with an npm `overrides` entry so `typescript-eslint` gets its own copy. Rejected: it adds a second TypeScript version to the repo and depends on fragile npm hoisting.
- **Biome.** Rejected: its type-aware checks come from its own type inference, not the TypeScript compiler, so it covers far fewer of the promise and type-safety rules. It would also replace Prettier, which is out of scope.

# Decision

We lint every workspace with Oxlint and remove ESLint.

- Shared presets live in `packages/oxlint-config`:
  - `base.json`: the `correctness` category, `typescript/no-explicit-any`, `no-unused-vars` (names starting with `_` are allowed), and the type-aware rules `no-floating-promises`, `no-misused-promises`, `await-thenable` and `no-unnecessary-type-assertion`.
  - `next.json`: `base.json` plus the react and nextjs plugins.
  - `react-internal.json`: `base.json` plus the react plugin.
- Each workspace has a `.oxlintrc.json` that extends one preset. The root `.oxlintrc.json` covers files outside the workspaces, such as `scripts/`.
- `oxlint` and `oxlint-tsgolint` are root devDependencies, so every workspace and the git hooks use the same binary.
- Each workspace's `lint` script runs `oxlint --type-aware --deny-warnings`. CI runs it through `turbo run lint`.
- The lefthook pre-commit job runs `oxlint --fix --deny-warnings` on staged files without `--type-aware`, to keep commits fast. CI still enforces the type-aware rules.
- `turbo/no-undeclared-env-vars` from `eslint-plugin-turbo` is dropped. Oxlint has no built-in equivalent.

# Consequences

## Advantages

- Type-aware rules work on TypeScript 7. The migration found and fixed floating promises, promise-returning event handlers and unsafe template expressions in `apps/tc-web`.
- TypeScript files are linted, including `no-explicit-any` and `no-unused-vars`. Before this, ESLint skipped them entirely.
- One TypeScript version, and no Babel packages used only for linting.
- Linting is faster. On tc-web, a full lint without type-aware rules took about 5 seconds, and with them about 15 seconds.

## Disadvantages

- **Undeclared env vars are no longer caught at lint time.** We rely on Turbo's default strict env mode, which removes undeclared variables during `turbo run build`. A missing declaration now shows up as an `undefined` value at build or runtime, not as a lint warning.
- Only rules that Oxlint implements are available. ESLint plugins with no Oxlint port (such as `eslint-plugin-boundaries`) can't be used.
- Some Oxlint `correctness` rules are stricter than their ESLint counterparts. `vitest/require-mock-type-parameters` is turned off for tc-web test files because the in-memory Firestore fakes return their own query object, so an explicit type parameter would be self-referential.
- Type-aware linting depends on `oxlint-tsgolint`, which tracks typescript-go. Its version must be bumped together with `typescript`.

## Revisit When

- Oxlint's JS plugin support (`jsPlugins`) becomes stable. At that point, consider bringing back `eslint-plugin-turbo` for `no-undeclared-env-vars`.
- A rule we need is only available as an ESLint plugin.

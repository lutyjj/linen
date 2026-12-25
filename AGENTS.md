# AGENTS.md

linen is a design language for React apps and the components that wear it, built on Tailwind CSS 4, Base UI and Motion. Apps install it from a GitHub release and run it on React, or on Preact through `preact/compat` with Motion resolved to `linen/still`.

## Maintenance rules

- **linen is generic.** It holds only what an app that shares nothing with another app but the language could use. No product's nouns, sample data, fixtures, defaults or documentation enter it. A component earns its place as a building block; anything that names one app's domain is composed in that app from linen's parts. The specimen draws its samples from one invented, neutral domain.
- **Treat linen as greenfield.** No compatibility shims, aliases, deprecated paths or second implementations. Break an API when the better design needs it, and mark the commit as breaking (`feat!:` and a `BREAKING CHANGE:` footer saying what an app changes) so the release notes carry it.
- Complete a replacement in one change: remove the superseded code, exports, tokens, tests, specimen samples and documentation with it. Keep one implementation of each contract.
- What an app does not use stays out of its bundle. Apps ship linen inside size budgets, some in a device's flash. A module does nothing when it is imported, a provider composes only what every app needs, and a feature an app may skip is opt-in. A new dependency or peer must earn its bytes against the platform, Base UI and a small implementation in linen.
- **Base UI first.** Before writing a widget, field or form mechanism, list the Base UI parts that match the job (`ls node_modules/@base-ui/react`), read the docs each ships in `node_modules/@base-ui/react/docs/react/components/<part>.md`, and compare with one reference library's implementation on Base UI. The commit body names the part used, or why none fits.
- A change made for size states its measured saving in bytes, the lines it adds, and the alternative it rejected.
- Nothing is exported without a caller in linen, a test or a specimen sample.
- A platform feature newer than the browser target in `README.md` only enhances: a browser without it keeps every state.
- Required peers are what every consumer's code imports; a Preact app answers React's through `preact/compat`. An optional peer is imported only behind its own subpath (`linen/react-router`) or a documented alias (`motion` to `linen/still`).
- Preserve unrelated edits. Do not run separate processes that write `dist/`, `specimen/dist/` or `node_modules/` at the same time.
- **This repository is public.** Write for a stranger. Nothing in the tree, commit messages, pull requests or issues may describe the maintainer's environment, other projects or people: hostnames, addresses, paths, deployments, names, credentials. Use reserved example domains (`example.com`, `example.test`) and invented names. Before committing, read the diff with that reader in mind.

## Ownership and boundaries

| Path                                            | Responsibility                                                                                                                                                                                                                                      |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LANGUAGE.md`                                   | The design rules: tokens, type, layout, controls, motion, and the one mechanism for each job                                                                                                                                                        |
| `README.md`                                     | How an app installs, styles, wraps and configures linen                                                                                                                                                                                             |
| `src/index.ts`                                  | The public entry: every export, listed by module                                                                                                                                                                                                    |
| `src/LinenProvider.tsx`                         | What the components share above them: words, navigation and Motion's configuration                                                                                                                                                                  |
| `src/theme.ts`                                  | The theme preference store                                                                                                                                                                                                                          |
| `src/foundation/`                               | Class joining, the words components say, the tones, the content column, whether a slot was handed content, a control's answers (`Choice`), whether an act has an answer yet, a preference this browser keeps, viewport hooks, and the popup surface |
| `src/motion/`                                   | Motion tokens and policy, and the components whose job is movement                                                                                                                                                                                  |
| `src/still/`                                    | `linen/still`, which stands in for Motion                                                                                                                                                                                                           |
| `src/feedback/`                                 | What reports a state: status labels, messages, the app's standing conditions, gauges, progress, a task's steps, how long something has been going, values that change on their own, and text a machine writes                                       |
| `src/controls/`                                 | Buttons, chips, keys, toggles, choices and copyable values                                                                                                                                                                                          |
| `src/fields/`                                   | Fields, forms, pickers and the frame they share                                                                                                                                                                                                     |
| `src/overlays/`                                 | Dialogs and toasts                                                                                                                                                                                                                                  |
| `src/navigation/`                               | The `Navigation` contract, which place is current, the unsaved-work guard, and `linen/react-router`                                                                                                                                                 |
| `src/access/`                                   | Signing in, the first account, and the access tokens scripts act with: cards that know no transport, and their words                                                                                                                                |
| `src/layout/`                                   | The shell, the top bar, section navigation, the content column, cards, settings, facts, empty states, standalone screens, separators and panels                                                                                                     |
| `src/styles/`                                   | `linen.css`, the tokens and base styles an app imports; `motion.css`, every state and motion the stylesheet runs                                                                                                                                    |
| `src/test/`                                     | Test setup for each Vitest project, and the helpers its tests share                                                                                                                                                                                 |
| `specimen/`                                     | The app that draws every component in every state                                                                                                                                                                                                   |
| `consumer/`                                     | An app built from `dist` the way a lean app builds linen, on Preact without Motion: it type-checks with strict library checks, and each page stays inside its budget (`budget.json`, held by `budget.ts`)                                           |
| `tsdown.config.ts`                              | The package build, which writes `package.json`'s `exports`                                                                                                                                                                                          |
| `flake.nix`, `nix/`                             | The toolchain, and one file for each package and check: a new one needs no other edit                                                                                                                                                               |
| `.github/`, `release-please-config.json`        | CI, and how Release Please versions a release                                                                                                                                                                                                       |
| `CHANGELOG.md`, `.release-please-manifest.json` | Written by Release Please; never edit them by hand                                                                                                                                                                                                  |

A module imports only from the modules after it in this order: `access`, `layout`, `navigation`, `overlays`, `fields`, `feedback`, `controls`, `motion`, `foundation`. `foundation` and `still` import nothing else from linen, and the files at the root of `src/` compose the modules. A component never imports a router; links and the current place come from the app's `navigation`. Tests sit beside the code they test.

`LANGUAGE.md` owns the design rules. Read it before changing a component, and change it in the same commit as the rule. This file does not restate them.

## Commands

The flake provides Node and pnpm; do not install tools on the host. Run scripts as `nix develop -c pnpm <script>`.

| Command                       | Scope                                                                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm specimen`               | The specimen, served by Vite                                                                                                                                                                           |
| `pnpm specimen:still`         | The specimen with Motion resolved to `linen/still`                                                                                                                                                     |
| `pnpm specimen:preact`        | The specimen on Preact through `preact/compat`, with Motion resolved to `linen/still`                                                                                                                  |
| `pnpm test`                   | Every test with Motion, again with `linen/still`, and again on Preact                                                                                                                                  |
| `pnpm run build`              | The package in `dist/`, checked by publint and attw, and the `exports` it writes into `package.json`                                                                                                   |
| `pnpm lint`, `pnpm typecheck` | ESLint, and the types; ESLint reads `dist/` for `consumer/`, so build first                                                                                                                            |
| `pnpm consumer`               | `consumer/` on the built `dist/`: its types and its budgets                                                                                                                                            |
| `nix fmt`                     | Format everything                                                                                                                                                                                      |
| `nix flake check`             | The full gate, from the locked dependencies: every check above, formatting, the specimen's three builds, `exports` parity, the packed tarball and a Node import; only what a change reaches runs again |

After changing `pnpm-lock.yaml`, update the `pnpmDeps` hash in `nix/pnpm-workspace.nix` as its comment says.

## Verification and completion

- `nix flake check` must pass before work is complete. It sees only files git tracks, so `git add` a new one first. Report the commands and their results, including checks that failed or could not run.
- Look at every component you change in the specimen, with Motion, with `linen/still` and on Preact, in both themes and on each screen `LANGUAGE.md` names, at its check sizes. Tailwind drops a class it does not know without an error, so only the drawn page shows a misspelt utility. A new component or state gets its sample in the specimen.
- Every component test runs with Motion, with `linen/still` and on Preact; a Motion prop that reaches the page fails the run. What a test reads of Motion's own movement stands in a `*.layout.test.tsx`, which runs with Motion alone. A component test moves through `src/test/memoryNavigation.tsx`, and only `linen/react-router`'s own tests use React Router.
- A change that adds weight to `consumer/`'s pages raises `budget.json` in the same commit and says why.
- Add tests where they protect behaviour an app relies on. Assert through roles, names and what a person sees, with expectations derived from the contract; a class name is an assertion only where the stylesheet keys on it. Tests own their clocks and fixtures.
- Documentation-only edits need a read against the prose rules below and a check that every link and path they name exists.

## Collaboration

Commit messages are Conventional Commits, `type: subject` in the present tense. Reviews use Conventional Comments: `label (decoration): subject`, such as `issue: ...` or `suggestion (non-blocking): ...`.

A release is the pull request Release Please keeps, which gathers every change on `main` since the last one. Merge it when an app needs what `main` holds or a body of work is done, never after each fix: each release costs every app a bump.

Prose in documentation and comments states what is true now, for a stranger. No em dashes, attribution trailers, filler or change-history narration; history belongs in commit messages. Keep comments short and delete any the code already says.

Record durable lessons in their owning code, test, automation or documentation. Add a rule here only when it applies across the repository and fills a gap; revise an existing rule when it already covers the lesson.

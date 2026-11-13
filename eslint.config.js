import { solvro } from "@solvro/config/eslint";

export default solvro({
  rules: {
    // API layer uses `any` types throughout — would require full rewrite to type all responses
    "@typescript-eslint/no-unsafe-return": "off",
    "@typescript-eslint/no-unsafe-member-access": "off",
    "@typescript-eslint/no-unsafe-assignment": "off",

    // Too aggressive — `if (value)` is standard JS/React pattern
    "@typescript-eslint/strict-boolean-expressions": "off",

    // `??` vs `||` — behavioral difference, not safe to auto-change across codebase
    "@typescript-eslint/prefer-nullish-coalescing": "off",

    // React components use default exports by convention
    "import/no-default-export": "off",

    // PascalCase is the React convention for component filenames
    "unicorn/filename-case": [
      "error",
      {
        cases: {
          kebabCase: true,
          pascalCase: true,
        },
      },
    ],

    // Too aggressive — `e`, `err`, `ref`, `fn`, `cb`, `params` are standard React/JS idioms
    "unicorn/prevent-abbreviations": "off",

    // Moving helpers outside components changes semantics (closures, hooks)
    "unicorn/consistent-function-scoping": "off",

    // Effect patterns — require application logic redesign, not a linting fix
    "react-you-might-not-need-an-effect/no-derived-state": "off",
    "react-you-might-not-need-an-effect/no-event-handler": "off",
    "react-you-might-not-need-an-effect/no-adjust-state-on-prop-change": "off",
    "react-you-might-not-need-an-effect/no-initialize-state": "off",
    "react-you-might-not-need-an-effect/no-chain-state-updates": "off",
    "react-you-might-not-need-an-effect/no-pass-live-state-to-parent": "off",
    "react-you-might-not-need-an-effect/no-pass-data-to-parent": "off",

    // Accessibility — separate sprint; codebase was not built with a11y in mind
    "jsx-a11y/anchor-is-valid": "off",
    "jsx-a11y/label-has-associated-control": "off",
    "jsx-a11y/click-events-have-key-events": "off",
    "jsx-a11y/no-static-element-interactions": "off",
    "jsx-a11y/img-redundant-alt": "off",

    // Array index keys — acceptable for static lists without reordering
    "react/no-array-index-key": "off",
  },
});

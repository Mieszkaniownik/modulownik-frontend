import { solvro } from "@solvro/config/eslint";

export default solvro({
  rules: {
    "@typescript-eslint/no-unsafe-return": "off",
    "@typescript-eslint/no-unsafe-member-access": "off",
    "@typescript-eslint/no-unsafe-assignment": "off",

    "@typescript-eslint/strict-boolean-expressions": "off",

    "@typescript-eslint/prefer-nullish-coalescing": "off",

    "import/no-default-export": "off",

    "unicorn/filename-case": [
      "error",
      {
        cases: {
          kebabCase: true,
          pascalCase: true,
        },
      },
    ],

    "unicorn/prevent-abbreviations": "off",

    "unicorn/consistent-function-scoping": "off",

    "react-you-might-not-need-an-effect/no-derived-state": "off",
    "react-you-might-not-need-an-effect/no-event-handler": "off",
    "react-you-might-not-need-an-effect/no-adjust-state-on-prop-change": "off",
    "react-you-might-not-need-an-effect/no-initialize-state": "off",
    "react-you-might-not-need-an-effect/no-chain-state-updates": "off",
    "react-you-might-not-need-an-effect/no-pass-live-state-to-parent": "off",
    "react-you-might-not-need-an-effect/no-pass-data-to-parent": "off",

    "jsx-a11y/anchor-is-valid": "off",
    "jsx-a11y/label-has-associated-control": "off",
    "jsx-a11y/click-events-have-key-events": "off",
    "jsx-a11y/no-static-element-interactions": "off",
    "jsx-a11y/img-redundant-alt": "off",

    "react/no-array-index-key": "off",
  },
});

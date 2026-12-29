import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", {
        "argsIgnorePattern": "^_",
        "varsIgnorePattern": "^_",
        "caughtErrorsIgnorePattern": "^_"
      }],
      "no-unused-vars": "off",
    }
  },
  {
    // Layout goes through the @sinachi/ui primitives (VStack / HStack / Flex / Grid / Box)
    // with token spacing props. Raw flex/grid containers drift from the design system.
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    rules: {
      "no-restricted-syntax": ["error", {
        selector:
          "JSXOpeningElement[name.name=/^(div|span|section|article|header|footer|nav|main|aside)$/] > JSXAttribute[name.name='className'] > Literal[value=/(^|\\s)(flex|inline-flex|grid)(\\s|$)/]",
        message:
          "Use a layout primitive from @sinachi/ui (VStack, HStack, Flex, Grid) instead of a raw flex/grid element. For native elements use <HStack asChild><button …/></HStack>.",
      }],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

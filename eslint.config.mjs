import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "test-results/**",
    ".scenes/**",
    "playwright-report/**",
    // 외부 도구가 설치한 파일 (oh-my-design 스킬, sh-design-system 토큰)
    ".claude/**",
    "design-tokens/**",
  ]),
]);

export default eslintConfig;

import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 단위 테스트 대상: 프레임 생성기, 재생기 상태, 콘텐츠 목록 무결성 (순수 TypeScript).
// 화면 동작은 e2e/ 의 Playwright 가 맡는다.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});

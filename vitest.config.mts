import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 단위 테스트 대상: 프레임 생성기, 재생기 상태, 콘텐츠 목록 무결성, 글자 다듬기 부품 (서버 렌더 결과 문자열 비교).
// 화면 동작은 e2e/ 의 Playwright 가 맡는다.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
  },
});

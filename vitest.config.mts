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
    // 시험은 거의 모두 순수 함수라 일꾼을 파일마다 새로 띄우지 않는다: 전체가 23초에서 6초로 줄었다(2026-12-30).
    // 파일끼리 모듈의 상태를 함께 쓰므로, 전역을 바꾸는 시험은 끝날 때 되돌린다(search-docs.test.ts 처럼)
    isolate: false,
  },
});

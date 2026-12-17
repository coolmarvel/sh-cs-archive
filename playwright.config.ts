import { defineConfig, devices } from "@playwright/test";

// 도커로 띄운 정적 사이트를 대상으로 데스크톱, 모바일 두 화면을 검증한다.
// 기본 주소는 docker-compose.yml 의 포트. 다른 주소는 E2E_BASE_URL 로 넘긴다.
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:8084";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  reporter: [["list"]],
  fullyParallel: true,
  // 같은 PC 에서 다른 일을 하는 사람을 위해 브라우저를 적게 띄운다 (사용자 요청 2026-12-17). 늘리려면 E2E_WORKERS=8
  workers: Number(process.env.E2E_WORKERS ?? 3),
  retries: 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],
});

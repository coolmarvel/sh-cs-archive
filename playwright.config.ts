import { defineConfig, devices } from "@playwright/test";

// 도커로 띄운 정적 사이트를 대상으로 데스크톱, 모바일 두 화면을 검증한다.
// 기본 주소는 docker-compose.yml 의 포트. 다른 주소는 E2E_BASE_URL 로 넘긴다.
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:8084";
/** 장면만 묶어 띄우는 시험대 (scripts/scenes, stage.spec.ts 가 쓴다). 시험을 시작할 때 켜고 끝나면 끈다 */
export const BENCH_URL = "http://127.0.0.1:8085/";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  reporter: [["list"]],
  fullyParallel: true,
  // 같은 PC 에서 다른 일을 하는 사람을 위해 브라우저를 적게 띄운다 (사용자 요청 2026-12-17). 늘리려면 E2E_WORKERS=8
  workers: Number(process.env.E2E_WORKERS ?? 3),
  retries: 0,
  webServer: {
    command: "node scripts/scenes/cli.mjs serve",
    url: BENCH_URL,
    env: { BENCH_PORT: new URL(BENCH_URL).port },
    // 앞서 켜 둔 것이 있으면 옛 장면을 잴 수 있으니 이어 쓰지 않는다
    reuseExistingServer: false,
  },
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

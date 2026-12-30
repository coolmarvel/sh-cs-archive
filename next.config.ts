import { join } from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// 정적 내보내기(out/)를 nginx 로 서빙한다. 서버 기능(쿠키, Server Actions, 동적 라우트 폴백)은 쓰지 않는다.
// cacheComponents, partialPrefetching 은 output: "export" 와 함께 쓸 수 없어 끈다 (Next 16.5 static-exports 문서).
// 작업 컨테이너에서는 out/ 이 Docker 볼륨이라 통째로 지우고 다시 만들 수 없다. 빌드 결과를 그 안의 폴더(SITE_DIR)에 쓴다 (ADR-0021).
// next typegen 까지 이 값을 보면 타입 파일의 자리와 tsconfig.json 이 바뀌므로 next build 에서만 쓴다.
const siteDir = process.argv.includes("build") ? process.env.SITE_DIR : undefined;

const nextConfig: NextConfig = {
  output: "export",
  ...(siteDir ? { distDir: siteDir } : {}),
  trailingSlash: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  images: { unoptimized: true },
  // 언어별 루트 레이아웃이 둘이라 공통 404 는 app/global-not-found.tsx 로 만든다 (실험 기능)
  experimental: { globalNotFound: true },
  // 해시가 이름에 든 파일을 /_next/static/immutable/ 에 모은다. Vercel 은 이 폴더를 브라우저가 1년 갖고 있게 하고,
  // 배포가 바뀐 뒤에도 옛 파일을 계속 준다 (ADR-0023)
  supportsImmutableAssets: true,
  turbopack: {
    rules: {
      // 빌드할 때 한 번 돌려 결과만 남기는 모듈
      "*.static.ts": {
        condition: { not: { query: "?run" } },
        loaders: [join(process.cwd(), "scripts/at-build.cjs")],
        as: "*.js",
      },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Turbopack 에서는 remark/rehype 플러그인을 문자열 이름으로만 넘길 수 있다.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
  },
});

export default withMDX(nextConfig);

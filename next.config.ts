import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// 정적 내보내기(out/)를 nginx 로 서빙한다. 서버 기능(쿠키, Server Actions, 동적 라우트 폴백)은 쓰지 않는다.
// cacheComponents, partialPrefetching 은 output: "export" 와 함께 쓸 수 없어 끈다 (Next 16.5 static-exports 문서).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  images: { unoptimized: true },
  // 언어별 루트 레이아웃이 둘이라 공통 404 는 app/global-not-found.tsx 로 만든다 (실험 기능)
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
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

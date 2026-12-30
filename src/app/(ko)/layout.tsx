// 한국어 루트 레이아웃 (기본 언어, 주소 접두사 없음)
import { RootDocument, rootMetadata, rootViewport } from "@/components/pages/root-document";
import { KoreanNav } from "@/components/shell/site-nav-ko";
import "../globals.css";

export const metadata = rootMetadata("ko");
export const viewport = rootViewport;

export default function KoreanRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument locale="ko" nav={<KoreanNav />}>
      {children}
    </RootDocument>
  );
}

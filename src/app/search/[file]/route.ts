// 목차 검색 색인을 언어마다 JSON 파일 하나로 내보낸다: /search/ko.json, /search/en.json (ADR-0019).
// 빌드할 때 한 번 만들어지고, 검색칸을 처음 쓸 때 lib/search-docs.ts 가 받아 간다.
import { buildSearchIndex } from "@/content/search-index";
import { LOCALES, isLocale } from "@/lib/i18n/config";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ file: `${locale}.json` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(/\.json$/, "");
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  return Response.json(buildSearchIndex(locale));
}

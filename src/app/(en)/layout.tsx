// English root layout (served under /en)
import { RootDocument, rootMetadata, rootViewport } from "@/components/pages/root-document";
import "../globals.css";

export const metadata = rootMetadata("en");
export const viewport = rootViewport;

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}

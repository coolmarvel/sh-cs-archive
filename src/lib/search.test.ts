import { describe, expect, it } from "vitest";
import { normalize, searchDocs, type SearchDoc } from "./search";
import { parseOutline } from "@/content/outline";
import { headingId } from "./heading";

const DOCS: SearchDoc[] = [
  {
    topicTitle: "네트워크",
    title: "OSI 7계층과 캡슐화",
    href: "/learn/network/osi-layers/",
    summary: "헤더가 붙고 떨어지는 과정",
    keywords: ["OSI 7계층", "캡슐화", "PDU"],
    sections: [{ id: "전송-계층", text: "전송 계층" }],
  },
  {
    topicTitle: "네트워크",
    title: "TCP 3-way 핸드셰이크",
    href: null,
    summary: "순서 번호가 맞춰지는 과정",
    keywords: ["SYN", "ACK"],
    sections: [],
  },
];

describe("searchDocs", () => {
  it("띄어쓰기와 대소문자를 무시하고 키워드로 찾는다", () => {
    expect(normalize("OSI 7계층")).toBe(normalize("osi7계층"));
    const hits = searchDocs(DOCS, "osi7계층");
    expect(hits[0]).toMatchObject({ kind: "title", label: "OSI 7계층과 캡슐화" });
  });

  it("키워드만 맞으면 맞은 키워드를 함께 보여 준다", () => {
    expect(searchDocs(DOCS, "pdu")[0]).toMatchObject({ kind: "keyword", context: "PDU" });
  });

  it("절 제목은 그 절의 앵커로 이동한다", () => {
    const hit = searchDocs(DOCS, "전송 계층").find((h) => h.kind === "section");
    expect(hit?.href).toBe("/learn/network/osi-layers/#전송-계층");
  });

  it("준비 중 레슨은 주소 없이 결과에 나온다", () => {
    expect(searchDocs(DOCS, "3way")[0]).toMatchObject({
      label: "TCP 3-way 핸드셰이크",
      href: null,
    });
  });

  it("제목이 키워드보다 앞에 온다", () => {
    const kinds = searchDocs(DOCS, "네트워크").map((h) => h.kind);
    expect(kinds).toEqual(["title", "title"]);
    expect(searchDocs(DOCS, "   ")).toEqual([]);
  });
});

describe("주제와 묶음 페이지 결과 (CASE-059)", () => {
  const PAGE: SearchDoc = {
    page: true,
    topicTitle: "",
    title: "네트워크",
    href: "/learn/network/",
    summary: "OSI 7계층과 TCP/IP",
    keywords: [],
    sections: [],
  };
  it("페이지는 레슨보다 앞에 오고, 바깥 갈피가 없으면 요약을 둘째 줄에 쓴다", () => {
    const hits = searchDocs([...DOCS, PAGE], "네트워크");
    expect(hits[0]).toMatchObject({
      kind: "page",
      label: "네트워크",
      context: "OSI 7계층과 TCP/IP",
      href: "/learn/network/",
    });
    expect(hits.slice(1).every((h) => h.kind === "title")).toBe(true);
  });
  it("페이지는 자기 이름으로만 찾는다(요약 글자로는 안 나온다)", () => {
    expect(searchDocs([PAGE], "TCP/IP")).toEqual([]);
  });
});

describe("parseOutline", () => {
  it("코드 블록 안의 # 은 제목으로 보지 않는다", () => {
    const md = "## 첫 절\n\n```bash\n## 주석\n```\n\n### `SYN` 세그먼트\n";
    expect(parseOutline(md)).toEqual([
      { id: headingId("첫 절"), text: "첫 절", depth: 2 },
      { id: headingId("SYN 세그먼트"), text: "SYN 세그먼트", depth: 3 },
    ]);
  });
});

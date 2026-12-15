import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MAX_KEEP_UNITS, keepCode, keepText, keepWords, needsKeep } from "./keep-words";

const html = (node: React.ReactNode) => renderToStaticMarkup(<>{node}</>);

describe("keep-words: 하이픈, 슬래시, 괄호가 든 짧은 조각만 한 덩어리로 (CASE-025)", () => {
  it("줄을 바꿀 수 있는 글자가 든 조각만 묶는다", () => {
    for (const t of [
      "6계층(표현)",
      "TCP/IP",
      "/proc/self/status",
      "UTF-8",
      "3-way",
      "Arpaci-Dusseau,",
      "(stateless)",
      "C:₩Users",
    ])
      expect(needsKeep(t), t).toBe(true);
    for (const t of ["SMTP", "NetBIOS", "데이터그램", "crond.pid", "", " "])
      expect(needsKeep(t), t).toBe(false);
  });

  it("너무 긴 조각은 묶지 않는다 (좁은 화면에서 넘치지 않게)", () => {
    expect(needsKeep("a/" + "b".repeat(MAX_KEEP_UNITS))).toBe(false);
    expect(needsKeep("가".repeat(14) + "(a)")).toBe(true);
    expect(needsKeep("가".repeat(15) + "(a)")).toBe(false);
  });

  it("묶을 것이 없으면 글자를 그대로, 있으면 그 조각만 span.nobr 로", () => {
    expect(keepText("SMTP 메일 규칙")).toBe("SMTP 메일 규칙");
    expect(html(keepText("응용 계층(7계층)에서 TCP/IP 로"))).toBe(
      '응용 <span class="nobr">계층(7계층)에서</span> <span class="nobr">TCP/IP</span> 로',
    );
  });

  it("요소 자식은 건드리지 않고 글자 자식만 다듬는다", () => {
    expect(html(keepWords(["앞 a-b ", <code key="c">x-y</code>, " 뒤"]))).toBe(
      '앞 <span class="nobr">a-b</span> <code>x-y</code> 뒤',
    );
  });

  it("긴 코드 조각은 점 뒤에만 줄바꿈 자리(<wbr>)를 넣고 조각마다 묶는다", () => {
    const out = html(keepCode('socket.getOutputStream().write("HELLO".getBytes())'));
    expect(out.match(/<wbr\/>/g)).toHaveLength(3); // socket. getOutputStream(). write("HELLO". getBytes())
    expect(out).toContain('<span class="nobr">getOutputStream().</span>');
    expect(out.replace(/<[^>]+>/g, "")).toBe(
      "socket.getOutputStream().write(&quot;HELLO&quot;.getBytes())",
    );
    // 짧은 조각과 공백이 있는 줄은 keepText 와 같다
    expect(html(keepCode("cwd = C:\\Users"))).toBe(html(keepText("cwd = C:\\Users")));
  });
});

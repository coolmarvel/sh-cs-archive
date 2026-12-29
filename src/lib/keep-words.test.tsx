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
      "B*트리",
      "#include",
      "O_RDONLY",
      "a=b",
      "50%",
      "시:분:초",
      "12:00",
      "NUL.a?b",
    ])
      expect(needsKeep(t), t).toBe(true);
    for (const t of ["SMTP", "NetBIOS", "데이터그램", "crond.pid", "예:", "뭔가?", ":", "", " "])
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
      '<span>응용 <span class="nobr">계층(7계층)에서</span> <span class="nobr">TCP/IP</span>\u00a0로</span>',
    );
  });

  it("요소 자식은 건드리지 않고 글자 자식만 다듬는다", () => {
    expect(html(keepWords(["앞 a-b ", <code key="c">x-y</code>, " 뒤"]))).toBe(
      '<span>앞 <span class="nobr">a-b</span> </span><code>x-y</code> 뒤',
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

  it("영문, 숫자, 닫는 괄호, 코드 뒤 띄어 쓴 조사는 줄바꿈 없는 공백으로 붙인다", () => {
    expect(keepText("ACK 3 을 다시 보낸다")).toBe("ACK 3\u00a0을 다시 보낸다");
    expect(keepText("TCP 는 연결형이고 UDP 와 다르다.")).toBe(
      "TCP\u00a0는 연결형이고 UDP\u00a0와 다르다.",
    );
    expect(html(keepText("조각 L(3) 을 다시"))).toBe(
      '<span>조각 <span class="nobr">L(3)</span>\u00a0을 다시</span>',
    );
    // 한글 낱말 뒤, 문장 끝 뒤의 "이"(관형사)와 조사가 아닌 낱말은 그대로
    expect(keepText("그리고 이 레슨은")).toBe("그리고 이 레슨은");
    expect(keepText("끝났다. 이 레슨")).toBe("끝났다. 이 레슨");
    expect(keepText("TCP 헤더")).toBe("TCP 헤더");
    // 조사 뒤에 닫는 따옴표와 글자가 더 붙은 조각
    expect(keepText('"B 로 가려면 R2 로"라고 안다')).toBe('"B\u00a0로 가려면 R2\u00a0로"라고 안다');
    // 요소(인라인 코드) 바로 뒤 글자가 공백 + 조사로 시작하면 그 공백도
    expect(html(keepWords([<code key="c">HELLO</code>, " 를 보낸다"]))).toBe(
      "<code>HELLO</code>\u00a0를 보낸다",
    );
    expect(html(keepWords(["앞 ", " 를"]))).toBe("앞  를");
  });

  it("긴 조각 뒤의 조사는 조사도 한 덩어리로 묶어, 줄이 모자라도 조사 가운데서 갈라지지 않는다", () => {
    const path = "HKU\\SID_Classes\\VirtualStore\\Machine\\Software";
    expect(html(keepWords([<code key="c">{path}</code>, " 입니다."]))).toBe(
      `<code>${path}</code><span>\u00a0<span class="nobr">입니다.</span></span>`,
    );
    expect(html(keepText(`${"a".repeat(40)} 으로`))).toBe(
      `<span>${"a".repeat(40)}\u00a0<span class="nobr">으로</span></span>`,
    );
    // 공백이 있는 코드는 마지막 조각만 잰다
    expect(html(keepWords([<code key="c">ln -s app/conf/app.conf link</code>, " 처럼"]))).toBe(
      "<code>ln -s app/conf/app.conf link</code>\u00a0처럼",
    );
  });
});

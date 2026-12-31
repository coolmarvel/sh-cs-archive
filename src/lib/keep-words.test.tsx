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

  // 묶인 것 가운데 공백이 든 것, 곧 식과 수만 본다
  const kept = (text: string) =>
    [...html(keepText(text)).matchAll(/<span class="nobr">(.*?)<\/span>/g)]
      .map((m) => m[1])
      .filter((piece) => piece.includes(" "));

  it("글자 하나로 적은 수는 더하고 뺀 것, 세는 말과 한 덩어리로", () => {
    expect(kept("n 장이 저마다 자기 말고 n - 1 장을 만난다")).toEqual(["n 장이", "n - 1 장을"]);
    expect(kept("최악은 n 장이다. 견줌은 n - 1 번이다")).toEqual(["n 장이다.", "n - 1 번이다"]);
    expect(kept("크기가 c 분의 1 인 문제")).toEqual(["c 분의"]);
    expect(kept("It takes n - 1 comparisons, or m + n steps")).toEqual(["n - 1", "m + n"]);
    expect(kept("the promise holds from n = 1 on")).toEqual(["n = 1"]);
    // 앞에 수가 곱해진 것은 긴 식의 한 토막이라 기호 앞에서 줄을 바꿔도 된다
    expect(kept("2n + 30 걸음, plan b - they said")).toEqual([]);
  });

  it("수와 단위는 한 덩어리로", () => {
    expect(kept("재어 보니 1,354 ms 였다")).toEqual(["1,354 ms"]);
    expect(kept("50 ms, 3,205 ms, 2 MB")).toEqual(["50 ms,", "3,205 ms,", "2 MB"]);
    expect(kept("1.7 ms(1 ms 는 1,000분의 1초)면")).toEqual(["1.7 ms(1 ms"]);
    expect(kept("64 KiB, 0.5 µs, 2.4 GHz, 100 Mbps, 10 s")).toEqual([
      "64 KiB,",
      "0.5 µs,",
      "2.4 GHz,",
      "100 Mbps,",
      "10 s",
    ]);
    // 단위가 아닌 낱말과 경로는 그대로
    expect(kept("3 bytes, 5 steps, 2 more, 4 machines")).toEqual([]);
    expect(kept("리눅스 v6.12 mm/memory.c")).toEqual([]);
  });

  it("짧은 식은 곱하기와 나누기의 양옆, 괄호 안의 셈까지 한 덩어리로", () => {
    expect(kept("겹쳐서 보면 m × n 입니다")).toEqual(["m × n"]);
    expect(kept("짝은 n(n - 1) ÷ 2 개다")).toEqual(["n(n - 1) ÷ 2"]);
    expect(kept("곱셈 (앞 + 뒤) × (앞 + 뒤) 한 번")).toEqual(["(앞 + 뒤) × (앞 + 뒤)"]);
    // 더하기만 있는 식은 더하기 앞에서 줄을 바꿔도 읽힌다
    expect(kept("192 × 16,777,216 + 168 × 65,536")).toEqual(["192 × 16,777,216", "168 × 65,536"]);
    expect(kept("3n² + 20n + 100 걸음")).toEqual([]);
    // 식 뒤의 조사도 붙는다
    expect(html(keepText("겹치면 m × n 이다"))).toBe(
      '<span>겹치면 <span class="nobr">m × n</span>\u00a0이다</span>',
    );
    // 문장 첫머리의 기호는 앞 문장과 묶지 않는다
    expect(kept("넷이 나온다. × 의 왼쪽이 첫 수다")).toEqual([]);
    // 32단위를 넘는 식은 묶지 않는다. 안의 짧은 괄호는 묶는다
    expect(kept(`${"a".repeat(20)} × (b + ${"c".repeat(12)})`)).toEqual([
      `(b + ${"c".repeat(12)})`,
    ]);
    // 로그는 앞에 곱한 것까지. 기록이라는 뜻의 log 는 그대로
    expect(kept("그래서 log n 이 맡은 몫은")).toEqual(["log n"]);
    expect(kept("정렬은 O(n log n), 찾기는 O(log n) 이다")).toEqual(["O(n log n),", "O(log n)"]);
    expect(kept("힙으로 하면 O((V + E) log V) 걸음")).toEqual(["O((V + E) log V)"]);
    expect(kept("When log n grows, n × log n grows faster")).toEqual(["log n", "n × log n"]);
    expect(kept("Then log now, or log network errors")).toEqual([]);
    // 식이 아닌 괄호 안의 글은 그대로
    expect(kept("이름(좁은 화면에서는 안 보임) 을")).toEqual([]);
  });

  it("요소 자식은 건드리지 않고 글자 자식만 다듬는다", () => {
    expect(html(keepWords(["앞 a-b ", <code key="c">x-y</code>, " 뒤"]))).toBe(
      '<span>앞 <span class="nobr">a-b</span> </span><code>x-y</code> 뒤',
    );
  });

  it("영문, 숫자, 닫는 괄호, 코드 뒤 띄어 쓴 조사는 줄바꿈 없는 공백으로 붙인다", () => {
    expect(keepText("ACK 3 을 다시 보낸다")).toBe("ACK 3\u00a0을 다시 보낸다");
    expect(keepText("TCP 는 연결형이고 UDP 와 다르다.")).toBe(
      "TCP\u00a0는 연결형이고 UDP\u00a0와 다르다.",
    );
    expect(html(keepText("조각 L(3) 을 다시"))).toBe(
      '<span>조각 <span class="nobr">L(3)</span>\u00a0을 다시</span>',
    );
    // 위 첨자와 계승 뒤
    expect(keepText("n² 은 3만, 2ⁿ 은 29, n! 은 12")).toBe(
      "n²\u00a0은 3만, 2ⁿ\u00a0은 29, n!\u00a0은 12",
    );
    expect(keepText("됐다! 이 레슨")).toBe("됐다! 이 레슨");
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

  it("데이터 글의 역따옴표는 인라인 코드가 되고, 뒤의 조사도 붙는다", () => {
    expect(keepCode("SMTP 메일 규칙")).toBe("SMTP 메일 규칙");
    expect(html(keepCode("`/etc/shadow` 를 연다"))).toBe(
      '<span><code><span><span class="nobr">/etc/shadow</span></span></code>\u00a0를 연다</span>',
    );
    expect(html(keepCode("`run`"))).toBe("<span><code>run</code></span>");
  });
});

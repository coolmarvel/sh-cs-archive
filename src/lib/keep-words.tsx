// 줄바꿈 다듬기 (DESIGN.md 17.9, ADR-0005).
// 브라우저는 하이픈, 슬래시, 괄호 앞뒤에서도 줄을 바꾼다. 그래서 "6계층(표현)", "TCP/IP", "/proc/self/status",
// "UTF-8" 같은 조각이 두 줄로 갈라진다. 공백으로 나눈 조각 중 그런 글자가 들어 있고 충분히 짧은 것만
// <span class="nobr"> 로 감싸 한 덩어리로 넘긴다. 긴 조각은 그대로 두어 좁은 화면에서 넘치지 않게 한다.
// 자바로 치면 문자열을 split 한 뒤 조건에 맞는 토큰만 감싸 다시 join 하는 유틸이다.
import { Children, type ReactNode } from "react";

/** 브라우저가 그 앞뒤에서 줄을 바꿀 수 있는 글자. U+2010(하이픈), U+20A9(₩, 한국어 글꼴의 역슬래시 표기 C:₩Users) */
const BREAKABLE = /[-‐/\\()[\]{}|₩]/;
/** 한 덩어리로 묶을 최대 폭(한글, 한자는 2, 나머지 1). 32 단위는 본문 15px 에서 약 260px */
export const MAX_KEEP_UNITS = 32;

function units(token: string): number {
  let n = 0;
  for (const ch of token) n += /[ᄀ-ᇿ㄰-㆏가-힣一-鿿]/.test(ch) ? 2 : 1;
  return n;
}

/** 이 조각을 한 덩어리로 묶어야 하나 */
export function needsKeep(token: string): boolean {
  return BREAKABLE.test(token) && !/\s/.test(token) && units(token) <= MAX_KEEP_UNITS;
}

/** 글자 하나를 조각으로 나눠 묶을 조각만 span 으로 감싼다. 바꿀 것이 없으면 글자 그대로 */
export function keepText(text: string): ReactNode {
  const parts = text.split(/(\s+)/);
  if (!parts.some(needsKeep)) return text;
  const out: ReactNode[] = [];
  let plain = "";
  parts.forEach((part, i) => {
    if (needsKeep(part)) {
      if (plain) out.push(plain);
      plain = "";
      out.push(
        <span className="nobr" key={i}>
          {part}
        </span>,
      );
    } else {
      plain += part;
    }
  });
  if (plain) out.push(plain);
  return out;
}

/** 자식 중 글자만 다듬는다. 요소(인라인 코드, 링크)는 각자의 부품이 맡는다 */
export function keepWords(children: ReactNode): ReactNode {
  return Children.map(children, (child) => (typeof child === "string" ? keepText(child) : child));
}

/**
 * 코드 한 줄용. 공백 없이 긴 조각(예: socket.getOutputStream().write(...))은 묶지 못해 좁은 화면에서 잘린다.
 * 그런 조각은 점(.) 뒤에서 나눠 각 부분을 keepText 로 묶고 사이에 <wbr> 를 넣어, 점 뒤에서만 줄이 바뀌게 한다.
 */
export function keepCode(text: string): ReactNode {
  return text.split(/(\s+)/).map((part, i) => {
    if (/\s/.test(part) || units(part) <= MAX_KEEP_UNITS || !part.includes("."))
      return keepText(part);
    const pieces = part.split(/(?<=\.)/);
    return (
      <span key={i}>
        {pieces.map((piece, k) => (
          <span key={k}>
            {k > 0 ? <wbr /> : null}
            {keepText(piece)}
          </span>
        ))}
      </span>
    );
  });
}

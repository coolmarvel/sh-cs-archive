// 줄바꿈 다듬기 (DESIGN.md 17.9, ADR-0005).
// 브라우저는 하이픈, 슬래시, 괄호 앞뒤에서도 줄을 바꾼다. 그래서 "6계층(표현)", "TCP/IP", "/proc/self/status",
// "UTF-8" 같은 조각이 두 줄로 갈라진다. 공백으로 나눈 조각 중 그런 글자가 들어 있고 충분히 짧은 것만
// <span class="nobr"> 로 감싸 한 덩어리로 넘긴다. 긴 조각은 그대로 두어 좁은 화면에서 넘치지 않게 한다.
// 자바로 치면 문자열을 split 한 뒤 조건에 맞는 토큰만 감싸 다시 join 하는 유틸이다.
import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { GLUE_AFTER, NBSP, PARTICLE_TOKEN } from "./particles";

/**
 * 브라우저가 그 앞뒤에서 줄을 바꿀 수 있는 글자. U+2010(하이픈), U+20A9(₩, 한국어 글꼴의 역슬래시 표기 C:₩Users).
 * 둘째 줄은 word-break: keep-all 에서도 한글과 붙으면 줄을 바꾸는 기호다(Chromium 에서 B*트리 가 B* / 트리
 * 로 갈라진 2026-12-15 사고 뒤 기호마다 재어 더함). 문장 부호(. , : ; ! ?)는 뒤에 공백이 오므로 넣지 않는다.
 * 조각 가운데 낀 쌍점과 물음표, 느낌표는 아래에서 따로 본다
 */
const BREAKABLE = /[-‐/\\()[\]{}|₩]|[*#&<=>@^_~+%$`]/;
/**
 * 조각 가운데의 쌍점, 물음표, 느낌표. 문장 끝 쌍점(예:)은 뒤에 공백이 오지만 "시:분:초" 처럼 글자 사이에 끼면 Chromium 이
 * 쌍점 뒤 한글 앞에서 줄을 바꾼다(2026-12-16 cron 레슨 820px 사고). 물음표도 NUL.a?b 가 NUL.a? / b 로 갈라졌다
 * (2026-12-29 리눅스 컨테이너의 820px). 숫자 사이(12:00)는 원래 붙지만 함께 묶어도 해가 없다
 */
const INNER_MARK = /\S[:?!]\S/;
/** 한 덩어리로 묶을 최대 폭(한글, 한자는 2, 나머지 1). 32 단위는 본문 15px 에서 약 260px */
export const MAX_KEEP_UNITS = 32;
/**
 * 앞 조각이 이보다 길면 붙인 조사도 한 덩어리로 묶는다. 긴 코드와 조사를 줄바꿈 없는 공백으로만 이으면 둘을 합친 길이가
 * 한 줄을 넘을 때 조사 가운데서 줄이 바뀐다(2026-12-16 레지스트리 레슨의 "입니 / 다." 사고)
 */
const LONG_BEFORE_UNITS = 20;

function units(token: string): number {
  let n = 0;
  for (const ch of token) n += /[ᄀ-ᇿ㄰-㆏가-힣一-鿿]/.test(ch) ? 2 : 1;
  return n;
}

/** 요소 안 글자에서 공백으로 나눈 마지막 조각의 폭. 글자가 아닌 자식은 0 */
function tailUnits(node: ReactNode): number {
  if (typeof node === "string") return units(node.split(/\s+/).at(-1) ?? "");
  if (Array.isArray(node)) return tailUnits(node.at(-1));
  if (isValidElement<{ children?: ReactNode }>(node)) return tailUnits(node.props.children);
  return 0;
}

/** 이 조각을 한 덩어리로 묶어야 하나 */
export function needsKeep(token: string): boolean {
  return (
    (BREAKABLE.test(token) || INNER_MARK.test(token)) &&
    !/\s/.test(token) &&
    units(token) <= MAX_KEEP_UNITS
  );
}

/**
 * 글자 하나를 조각으로 나눠 묶을 조각만 span 으로 감싼다. 영문, 숫자, 코드 뒤 띄어 쓴 조사 앞 공백은
 * 줄바꿈 없는 공백으로 바꾼다(particles.ts). prev 는 바로 앞 형제가 요소(인라인 코드, 링크)일 때 그 요소:
 * 글자가 공백 + 조사로 시작하면 그 공백도 바꾼다. 바꿀 것이 없으면 글자 그대로
 */
export function keepText(text: string, prev: ReactNode = null): ReactNode {
  const parts = text.split(/(\s+)/);
  const keep = new Set<number>();
  let glued = false;
  // 짝수 칸은 조각, 홀수 칸은 공백이다(split 의 캡처 그룹)
  for (let i = 1; i < parts.length - 1; i += 2) {
    if (!PARTICLE_TOKEN.test(parts[i + 1])) continue;
    const before = parts[i - 1];
    if (before === "" ? i === 1 && prev !== null : GLUE_AFTER.test(before)) {
      parts[i] = NBSP;
      glued = true;
      if ((before === "" ? tailUnits(prev) : units(before)) > LONG_BEFORE_UNITS) keep.add(i + 1);
    }
  }
  parts.forEach((part, i) => {
    if (needsKeep(part)) keep.add(i);
  });
  if (keep.size === 0) return glued ? parts.join("") : text;
  const out: ReactNode[] = [];
  let plain = "";
  parts.forEach((part, i) => {
    if (keep.has(i)) {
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
  // 한 덩어리(span)로 돌려준다. 여러 노드를 그대로 돌려주면 flex 부모(재생기 제목 띠는 space-between)가
  // 노드마다 따로 늘어놓아 낱말 사이가 크게 벌어진다 (v0.5.1 회귀)
  return <span>{out}</span>;
}

/** 자식 중 글자만 다듬는다. 요소(인라인 코드, 링크)는 각자의 부품이 맡는다. 요소 바로 뒤 글자의 조사도 붙인다 */
export function keepWords(children: ReactNode): ReactNode {
  let prev: ReactNode = null;
  return Children.map(children, (child) => {
    const out = typeof child === "string" ? keepText(child, prev) : child;
    prev = isValidElement(child) ? child : null;
    return out;
  });
}

/**
 * 코드 한 줄용. 공백 없이 긴 조각(예: socket.getOutputStream().write(...))은 묶지 못해 좁은 화면에서 잘린다.
 * 그런 조각은 점(.) 뒤에서 나눠 각 부분을 keepText 로 묶고 사이에 <wbr> 를 넣어, 점 뒤에서만 줄이 바뀌게 한다.
 */
export function keepCode(text: string): ReactNode {
  const parts = text.split(/(\s+)/);
  const long = (part: string) =>
    !/\s/.test(part) && units(part) > MAX_KEEP_UNITS && part.includes(".");
  if (!parts.some(long)) return keepText(text);
  const out = parts.map((part, i) => {
    if (!long(part)) return <Fragment key={i}>{keepText(part)}</Fragment>;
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
  return <span>{out}</span>;
}

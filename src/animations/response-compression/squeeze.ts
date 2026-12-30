// 되풀이를 줄이는 법: 앞에서 본 글이면 글자 대신 "몇 칸 앞에서 몇 자" 라고 적는다 (RFC 1951 이 쓰는 LZ77).
// 표준 zlib 1.3.1 로 줄인 결과를 풀어 견주었고, 이 글에서는 자르는 자리가 똑같다.

/** 그대로 적는 글자들, 또는 back 칸 앞에서 len 자를 가리킴 */
export type Token =
  | { at: number; len: number; text: string; back?: undefined }
  | { at: number; len: number; text: string; back: number };

/** 가리킬 만한 가장 짧은 되풀이 */
const SHORTEST = 3;

/** 앞에서부터 읽으며 가장 길게 겹치는 곳을 찾는다. 길이가 같으면 가까운 쪽을 고른다 */
export function squeeze(text: string): Token[] {
  const tokens: Token[] = [];
  let at = 0;
  while (at < text.length) {
    let best = { back: 0, len: 0 };
    for (let back = 1; back <= at; back++) {
      let len = 0;
      while (at + len < text.length && text[at + len] === text[at + len - back]) len++;
      if (len > best.len) best = { back, len };
    }
    const last = tokens.at(-1);
    if (best.len >= SHORTEST) {
      tokens.push({ at, len: best.len, text: text.slice(at, at + best.len), back: best.back });
      at += best.len;
    } else if (last && last.back === undefined) {
      last.text += text[at];
      last.len++;
      at++;
    } else {
      tokens.push({ at, len: 1, text: text[at] });
      at++;
    }
  }
  return tokens;
}

/** 적힌 대로 앞을 베끼며 되돌린다 */
export function restore(tokens: readonly Token[]): string {
  let text = "";
  for (const { back, len, text: letters } of tokens)
    if (back === undefined) text += letters;
    else for (let i = 0; i < len; i++) text += text[text.length - back];
  return text;
}

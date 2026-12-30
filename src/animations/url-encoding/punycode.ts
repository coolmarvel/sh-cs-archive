// 이름의 한 조각을 영문자와 숫자로 바꾼다: 퓨니코드 (RFC 3492 6절). 끼울 글자마다 수 하나를 만들고 그 수를 글자로 적는다.
const BASE = 36;
const SIGNS = "abcdefghijklmnopqrstuvwxyz0123456789";
/** ASCII 가 아닌 첫 번호 */
export const FIRST = 128;

/** 수 하나를 적은 글자. value 에 weight 를 곱해 모두 더하면 그 수다 */
export interface Sign {
  sign: string;
  value: number;
  weight: number;
}
/** 빼낸 글자 하나를 되돌리는 데 필요한 것 */
export interface Insert {
  letter: string;
  /** 글자의 번호 */
  code: number;
  /** 들어갈 수 있는 자리의 수와, 0부터 센 자리 */
  slots: number;
  slot: number;
  /** 앞에서 멈춘 곳부터 지나온 자리의 수. 이것을 적는다 */
  steps: number;
  signs: readonly Sign[];
}

const edge = (place: number, bias: number) => Math.min(26, Math.max(1, BASE * (place + 1) - bias));

function write(steps: number, bias: number): Sign[] {
  const signs: Sign[] = [];
  const put = (value: number, weight: number) => signs.push({ sign: SIGNS[value], value, weight });
  let [rest, weight] = [steps, 1];
  for (let place = 0; ; place++) {
    const t = edge(place, bias);
    if (rest < t) {
      put(rest, weight);
      return signs;
    }
    put(t + ((rest - t) % (BASE - t)), weight);
    rest = Math.floor((rest - t) / (BASE - t));
    weight *= BASE - t;
  }
}

function nextBias(steps: number, slots: number, first: boolean) {
  let delta = Math.floor(steps / (first ? 700 : 2));
  delta += Math.floor(delta / slots);
  let k = 0;
  for (; delta > 455; k += BASE) delta = Math.floor(delta / 35);
  return k + Math.floor((36 * delta) / (delta + 38));
}

export function punycode(label: string) {
  const letters = Array.from(label);
  const codes = letters.map((c) => c.codePointAt(0)!);
  const basic = letters.filter((_, i) => codes[i] < FIRST).join("");
  const inserts: Insert[] = [];
  let [code, steps, bias, done] = [FIRST, 0, 72, basic.length];
  while (done < letters.length) {
    const next = Math.min(...codes.filter((c) => c >= code));
    steps += (next - code) * (done + 1);
    code = next;
    let slot = 0;
    codes.forEach((c, i) => {
      if (c < code) [steps, slot] = [steps + 1, slot + 1];
      if (c !== code) return;
      inserts.push({
        letter: letters[i],
        code,
        slots: done + 1,
        slot,
        steps,
        signs: write(steps, bias),
      });
      bias = nextBias(steps, done + 1, inserts.length === 1);
      [steps, done, slot] = [0, done + 1, slot + 1];
    });
    [steps, code] = [steps + 1, code + 1];
  }
  const tail = inserts.flatMap(({ signs }) => signs.map(({ sign }) => sign)).join("");
  return { basic, inserts, tail };
}

export const PREFIX = "xn--";
/** 점으로 나뉜 조각마다 바꾼다. 영문자와 숫자뿐인 조각은 그대로다 */
export const dnsName = (host: string) =>
  host
    .split(".")
    .map((label) => {
      const { basic, inserts, tail } = punycode(label);
      return inserts.length ? PREFIX + (basic ? `${basic}-` : "") + tail : label;
    })
    .join(".");

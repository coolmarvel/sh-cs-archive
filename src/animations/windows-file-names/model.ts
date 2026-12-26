// 파일 이름이 지나는 관문의 모형 (OS-003). Win32 "Naming Files, Paths, and Namespaces" 의 규칙을 따르고,
// 결과와 관문의 차례는 윈도우 10(19045)의 CreateFile 로 만들어 본 것과 맞춰 본다(frames.test.ts).
// 장치 이름을 가장 먼저 본다: NUL.a?b 는 쓸 수 없는 글자가 있는데도 오류가 아니라 장치로 갔다.

/** 이름에 쓸 수 없는 글자. : 는 따로다(파일 안의 다른 흐름을 가리킨다). \ 와 / 는 폴더를 나누는 글자라 이름이 될 수 없다 */
const BAD = /[<>"/\\|?*\u0000-\u001f]/;
const DEVICES = /^(con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3])$/i;

export interface Verdict {
  /** 장치 이름. 아니면 null */
  device: string | null;
  /** 끝의 마침표와 공백을 자른 이름 */
  trimmed: string;
  /** 쓸 수 없는 글자. 없으면 null */
  bad: string | null;
  /** 폴더에 이미 있는, 대소문자만 다르거나 같은 이름. 없으면 null */
  same: string | null;
  outcome: "error" | "device" | "opened" | "created";
}

export function judge(name: string, folder: readonly string[]): Verdict {
  const base = name.split(".")[0].trimEnd();
  const device = DEVICES.test(base) ? base.toUpperCase() : null;
  const trimmed = name.replace(/[. ]+$/, "");
  const bad = BAD.exec(trimmed)?.[0] ?? null;
  const same = folder.find((f) => f.toLowerCase() === trimmed.toLowerCase()) ?? null;
  const outcome = device ? "device" : bad ? "error" : same ? "opened" : "created";
  return { device, trimmed, bad, same, outcome };
}

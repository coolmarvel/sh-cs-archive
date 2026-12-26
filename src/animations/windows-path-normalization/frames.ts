// 경로를 다듬는 다섯 단계 (OS-003). 첫 시나리오는 한 경로가 거치는 단계, 둘째는 .. 와 뿌리(바닥),
// 셋째는 이름을 검사하는 차례다. 글자 계산은 windows-path-kinds/model.ts 의 모형을 그대로 쓴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { fullPath, rootLength, type Places } from "../windows-path-kinds/model";

export const PLACES: Places = { cwd: "C:\\Users\\sh", drives: {} };
export const GIVEN = "..\\Public//notes.txt.";

export interface Part {
  id: string;
  text: string;
  mark?: "new" | "look" | "gone" | "end";
}

export interface StepsState {
  kind: "steps";
  /** 지금 하는 단계. 0 이면 아직 시작 전 */
  now: 0 | 1 | 2 | 3 | 4 | 5;
  parts: Part[];
}

/** 화면에 남아 있는 조각을 이은 글자. 지우는 중인 조각도 아직 들어 있다 */
export const joined = (parts: readonly Part[]) => parts.map((p) => p.text).join("");

export interface StackState {
  kind: "stack";
  root: string;
  parts: string[];
  /** 읽은 조각의 수 */
  read: number;
  stack: string[];
  /** 방금 읽은 .. 가 바닥에 막혔나 */
  blocked: boolean;
}

/** 경로를 왼쪽부터 읽으며 쌓는다. 단계마다의 모습을 모두 돌려준다 */
export function pile(path: string): StackState[] {
  const root = path.slice(0, rootLength(path));
  const parts = path
    .slice(root.length)
    .split("\\")
    .filter((p) => p !== "");
  const out: StackState[] = [{ kind: "stack", root, parts, read: 0, stack: [], blocked: false }];
  for (const part of parts) {
    const last = out[out.length - 1];
    const up = part === "..";
    out.push({
      ...last,
      read: last.read + 1,
      stack: up ? last.stack.slice(0, -1) : [...last.stack, part],
      blocked: up && last.stack.length === 0,
    });
  }
  return out;
}

/** 쌓인 것을 아래부터 읽은 경로 */
export const pileText = (s: StackState) =>
  s.stack.length === 0 ? s.root : s.root + (s.root.endsWith("\\") ? "" : "\\") + s.stack.join("\\");

export const ALLOWED = "C:\\site\\files\\";
export const ASKED = "..\\..\\secret.txt";

export interface CheckState {
  kind: "check";
  /** raw: 이어 붙인 글자를 검사, clean: 다듬은 글자를 검사 */
  order: "raw" | "clean";
  /** 보이는 데까지: 0 요청, 1 이어 붙임, 2 둘째 칸, 3 셋째 칸 */
  shown: 0 | 1 | 2 | 3;
  /** 검사 결과. 아직이면 null */
  passed: boolean | null;
  /** 파일이 열렸나 */
  opened: boolean;
}

export const RAW = ALLOWED + ASKED;
export const CLEAN = fullPath(RAW, PLACES);

export type NormalState = StepsState | StackState | CheckState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: NormalState): string {
  if (s.kind === "steps") return `step ${s.now} of 5 | ${joined(s.parts)}`;
  if (s.kind === "stack")
    return `read ${s.read} of ${s.parts.length} | ${pileText(s)}${s.blocked ? " | stopped at the root" : ""}`;
  const verdict = s.passed === null ? "not checked" : s.passed ? "passed" : "refused";
  return `${s.order === "raw" ? "check first" : "clean first"} | shown ${s.shown} | ${verdict}${s.opened ? ` | opened ${CLEAN}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<NormalState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: NormalState, ko: string, en: string): Frame<NormalState> => ({
    state,
    caption: say(ko, en),
  });
  const steps = (now: StepsState["now"], parts: Part[]): StepsState => ({
    kind: "steps",
    now,
    parts,
  });
  const up: Part = { id: "up", text: "..\\" };
  const pub: Part = { id: "public", text: "Public//" };
  const file: Part = { id: "file", text: "notes.txt." };
  const home: Part[] = [
    { id: "root", text: "C:\\" },
    { id: "users", text: "Users\\" },
    { id: "sh", text: "sh\\" },
  ];
  const fixed: Part = { id: "public", text: "Public\\" };
  const check = (more: Partial<CheckState>): CheckState => ({
    kind: "check",
    order: "raw",
    shown: 0,
    passed: null,
    opened: false,
    ...more,
  });
  const drive = pile("C:\\logs\\..\\..\\a.txt");
  const share = pile("\\\\server\\share\\..\\..\\x.txt");
  return [
    {
      label: say("다섯 단계", "The five steps"),
      frames: [
        step(
          steps(0, [up, pub, file]),
          "프로그램이 넘긴 글자입니다. 윈도우는 파일을 찾기 전에 이것을 다듬습니다.",
          "This is the text a program handed over. Windows tidies it before looking for a file.",
        ),
        step(
          steps(1, [{ ...up, mark: "look" }, pub, file]),
          "첫째, 앞부분을 봅니다. 드라이브도 \\ 도 없으니 지금 있는 폴더가 기준입니다.",
          "First, look at the front. No drive and no \\, so the path starts from the current folder.",
        ),
        step(
          steps(2, [...home.map((p) => ({ ...p, mark: "new" as const })), up, pub, file]),
          "둘째, 지금 있는 폴더 C:\\Users\\sh 를 앞에 붙입니다.",
          "Second, put the current folder C:\\Users\\sh in front.",
        ),
        step(
          steps(3, [...home, up, { ...fixed, mark: "look" }, file]),
          "셋째, / 는 \\ 로 바꾸고 잇달아 나온 것은 하나로 줄입니다.",
          "Third, turn every / into \\ and squeeze repeated ones into one.",
        ),
        step(
          steps(4, [
            home[0],
            home[1],
            { ...home[2], mark: "gone" },
            { ...up, mark: "gone" },
            fixed,
            file,
          ]),
          "넷째, .. 를 바로 앞 조각과 짝지어 지웁니다. 여기서는 sh 가 짝입니다.",
          "Fourth, .. is removed together with the part before it. Here that part is sh.",
        ),
        step(
          steps(4, [home[0], home[1], fixed, file]),
          "글자만 셈한 것입니다. 그런 폴더가 정말 있는지는 보지 않았습니다.",
          "All this was done on the text alone. Nobody checked whether such folders exist.",
        ),
        step(
          steps(5, [home[0], home[1], fixed, { id: "file", text: "notes.txt", mark: "end" }]),
          "다섯째, 맨 끝의 마침표와 공백을 자릅니다. 이제 이 경로로 파일을 찾습니다.",
          "Fifth, trim dots and spaces at the very end. Now this path is used to find the file.",
        ),
      ],
    },
    {
      label: say("뿌리는 바닥", "The root is the floor"),
      frames: [
        step(
          drive[0],
          "넷째 단계를 자세히 봅니다. 조각을 왼쪽부터 읽어 뿌리 C:\\ 위에 쌓습니다.",
          "A closer look at step four. The parts are read from the left and piled on the root C:\\.",
        ),
        step(drive[1], "이름이면 위에 쌓습니다.", "A name goes on top."),
        step(drive[2], ".. 이면 맨 위의 조각을 치웁니다.", "A .. takes the top part away."),
        step(
          drive[3],
          "또 .. 인데 바닥만 남았습니다. 바닥은 치울 수 없어 그냥 지나갑니다.",
          "Another .., but only the floor is left. The floor stays, so nothing happens.",
        ),
        step(
          drive[4],
          "마지막 이름을 쌓고 아래부터 읽으면 C:\\a.txt 입니다. 오류는 없습니다.",
          "The last name goes on top. Read from below it says C:\\a.txt. There was no error.",
        ),
        step(
          share[3],
          "공유 폴더는 \\\\server\\share 가 통째로 바닥입니다. 역시 그 위로 못 갑니다.",
          "For a shared folder all of \\\\server\\share is the floor. No .. gets above it either.",
        ),
      ],
    },
    {
      label: say("검사하는 차례", "When to check"),
      frames: [
        step(
          check({}),
          "서버가 C:\\site\\files 안의 파일만 내주려 합니다. 이상한 이름이 왔습니다.",
          "A server means to hand out only files inside C:\\site\\files. An odd name comes in.",
        ),
        step(
          check({ shown: 1 }),
          "받은 이름을 폴더 뒤에 이어 붙입니다.",
          "It puts the name it was given after the folder.",
        ),
        step(
          check({ shown: 2, passed: true }),
          "이 글자를 검사합니다. C:\\site\\files\\ 로 시작하니 통과입니다.",
          "It checks this text. It begins with C:\\site\\files\\, so it passes.",
        ),
        step(
          check({ shown: 3, passed: true, opened: true }),
          "열 때 윈도우가 다듬습니다. 폴더 밖의 C:\\secret.txt 가 나갔습니다.",
          "Windows tidies the path on opening. C:\\secret.txt, outside the folder, is handed out.",
        ),
        step(
          check({ order: "clean", shown: 2 }),
          "차례를 바꿉니다. 이어 붙인 뒤 먼저 다듬습니다.",
          "Now the other order. After joining, tidy the path first.",
        ),
        step(
          check({ order: "clean", shown: 3, passed: false }),
          "그다음 검사합니다. C:\\site\\files\\ 로 시작하지 않으니 거절합니다.",
          "Check after that. The path does not begin with C:\\site\\files\\, so it is refused.",
        ),
      ],
    },
  ];
}

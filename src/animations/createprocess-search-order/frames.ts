// 프로그램이 이름만 주고 다른 프로그램을 띄울 때 (OS-005). 첫 시나리오는 CreateProcess 가 보는 여섯 곳, 둘째는 명령
// 프롬프트가 모르는 App Paths 등록표를 실행 창과 start 가 보는 모습이다. 실행 창이 쓰는 함수는 등록표를 폴더보다 먼저,
// start 는 폴더를 다 본 뒤에 본다. 모두 윈도우 10 에서 같은 결과를 확인했다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Place = "app" | "current" | "system32" | "system" | "windows" | "path";
export const PLACES: readonly Place[] = ["app", "current", "system32", "system", "windows", "path"];

/** 이름에 확장자가 없으면 .exe 하나만 붙인다 */
export const withExe = (name: string): string => (/\.[^.\\]*$/.test(name) ? name : `${name}.exe`);

/** 여섯 곳을 차례로 보고 처음 찾은 곳 */
export function search(name: string, files: Partial<Record<Place, string>>): Place | null {
  return PLACES.find((p) => files[p] === withExe(name)) ?? null;
}

export interface SixState {
  kind: "six";
  name: string;
  /** 확장자를 붙였는지 */
  full: boolean;
  files: Partial<Record<Place, string>>;
  /** 이미 본 곳의 수, 그리고 이번 단계에 처음 본 곳의 수 */
  passed: number;
  fresh: number;
  run: Place | null;
}

export type Asker = "cmd" | "run" | "start";
export type Spot = "folders" | "register";
/** 보는 곳과 그 차례. 명령 프롬프트는 App Paths 등록표를 모른다 */
export const ORDER: Record<Asker, readonly Spot[]> = {
  cmd: ["folders"],
  run: ["register", "folders"],
  start: ["folders", "register"],
};
export const knowsRegister = (who: Asker): boolean => ORDER[who].includes("register");

export interface RegisterState {
  kind: "register";
  who: Asker;
  typed: string;
  /** 막 물어본 참이다: 첫 곳을 보기 시작했고 아직 결과가 없다 */
  asking: boolean;
}

/** 엑셀은 어느 폴더에도 없고 등록표에만 적혀 있다. 거기까지 가면서 본 곳 */
export function looked(s: RegisterState): readonly Spot[] {
  const order = ORDER[s.who];
  const at = order.indexOf("register");
  return s.asking ? order.slice(0, 1) : order.slice(0, at < 0 ? order.length : at + 1);
}
export const opens = (s: RegisterState): boolean => !s.asking && knowsRegister(s.who);

export type StartState = SixState | RegisterState;

export function scenarios(locale: Locale): Scenario<StartState>[] {
  const ko = locale === "ko";
  const files: SixState["files"] = { current: "helper.bat", path: "helper.exe" };
  const beside: SixState["files"] = { ...files, app: "helper.exe" };
  const six = (part: Partial<SixState>, caption: string): Frame<StartState> => ({
    state: {
      kind: "six",
      name: "helper",
      full: true,
      files,
      passed: 0,
      fresh: 0,
      run: null,
      ...part,
    },
    caption,
  });
  const ask = (who: Asker, typed: string, asking: boolean, caption: string): Frame<StartState> => ({
    state: { kind: "register", who, typed, asking },
    caption,
  });

  return [
    {
      label: ko ? "찾는 곳 여섯" : "Six places",
      frames: [
        six(
          { full: false },
          ko
            ? "main.exe 가 helper 라는 이름만 주고 띄워 달라고 합니다. 명령 창을 거치지 않습니다."
            : "main.exe asks for a program and gives only the name helper. No command window is involved.",
        ),
        six(
          {},
          ko
            ? "확장자가 없으면 .exe 하나만 붙입니다. PATHEXT 는 쓰지 않습니다."
            : "If the extension is missing, only .exe is added. PATHEXT is not used.",
        ),
        six(
          { passed: 1, fresh: 1 },
          ko
            ? "맨 먼저 main.exe 가 들어 있는 폴더를 봅니다. 여기에는 없습니다."
            : "First comes the folder that holds main.exe. It is not there.",
        ),
        six(
          { passed: 2, fresh: 1 },
          ko
            ? "다음은 지금 폴더입니다. helper.bat 이 있지만 찾는 이름은 helper.exe 입니다."
            : "Next is the current folder. There is a helper.bat, but the name wanted is helper.exe.",
        ),
        six(
          { passed: 5, fresh: 3 },
          ko
            ? "윈도우의 폴더 셋을 차례로 봅니다. 여기에도 없습니다."
            : "Then three folders of Windows, one after another. Not there either.",
        ),
        six(
          { passed: 6, fresh: 1, run: search("helper", files) },
          ko
            ? "마지막이 PATH 의 폴더들입니다. 거기서 helper.exe 를 찾아 실행합니다."
            : "The folders of PATH come last. helper.exe is found there and runs.",
        ),
        six(
          { files: beside, passed: 1, fresh: 1, run: search("helper", beside) },
          ko
            ? "main.exe 옆에 helper.exe 를 두면 첫 자리에서 끝납니다. 짝이 되는 파일은 함께 둡니다."
            : "With a helper.exe beside main.exe it ends at the first place. So partners belong in one folder.",
        ),
      ],
    },
    {
      label: ko ? "실행 창만 아는 등록표" : "A register only some know",
      frames: [
        ask(
          "cmd",
          "excel",
          false,
          ko
            ? "명령 프롬프트에 excel 을 쳤습니다. 폴더를 다 보아도 없으니 찾을 수 없다고 나옵니다."
            : "excel is typed in the Command Prompt. None of the folders has it, so it is not recognized.",
        ),
        ask(
          "run",
          "excel",
          true,
          ko
            ? "윈도우 키와 R 로 여는 실행 창에 같은 이름을 칩니다. App Paths 등록표부터 봅니다."
            : "The same name goes into the Run box (Windows key and R). It looks at the App Paths register first.",
        ),
        ask(
          "run",
          "excel",
          false,
          ko
            ? "설치할 때 적어 둔 자리가 있어 엑셀이 열립니다. 폴더는 볼 필요도 없습니다."
            : "The place was noted there at installation, so Excel opens. No need to look in the folders.",
        ),
        ask(
          "start",
          "start excel",
          false,
          ko
            ? "명령 프롬프트에서도 앞에 start 를 붙이면, 폴더에 없을 때 같은 등록표를 보아 열립니다."
            : "In the Command Prompt, start looks in the folders and then in the same register, so it opens too.",
        ),
      ],
    },
  ];
}

export function describe(s: StartState): string {
  if (s.kind === "six") {
    const seen = PLACES.slice(0, s.passed).map((p) => `${p}: ${s.files[p] ?? "nothing"}`);
    return `main.exe asks for ${s.full ? withExe(s.name) : s.name}; ${seen.join(", ") || "no place looked at yet"}${s.run ? `; runs from ${s.run}` : ""}`;
  }
  const end = opens(s)
    ? "found in App Paths, opens"
    : s.asking
      ? "no result yet"
      : "not recognized";
  return `${s.who} ${s.typed}; looks at ${looked(s).join(", ")}; ${end}`;
}

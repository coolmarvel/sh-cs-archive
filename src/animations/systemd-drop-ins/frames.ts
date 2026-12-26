// 드롭인과 daemon-reload (OS-010). 디스크의 파일 둘과 systemd 가 메모리에 쥔 값을 따로 두고, 읽을 때만 합친다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 설정 줄: 이름 -> 값 (적힌 차례를 지킨다) */
export type Settings = Record<string, string>;

/** 패키지가 까는 본 파일의 세 판. 멈춤 제한 시간이 판마다 짧아진다 (예시) */
export const PACKAGE: readonly Settings[] = [
  { Restart: "no", TimeoutStopSec: "90s" },
  { Restart: "no", TimeoutStopSec: "60s" },
  { Restart: "no", TimeoutStopSec: "30s" },
];
export const DROP_IN: Settings = { Restart: "always" };

/** 본 파일을 먼저 읽고 드롭인을 그 위에 덮는다. 값이 하나인 설정은 뒤에 읽은 것이 이긴다 */
export function merge(main: Settings, dropIn: Settings | null): Settings {
  return { ...main, ...dropIn };
}

export interface DropInState {
  /** /usr/lib 의 본 파일 */
  main: Settings;
  /** /etc 의 드롭인. 아직 없으면 null */
  dropIn: Settings | null;
  /** systemd 가 메모리에 쥔 값 */
  memory: Settings;
  /** 이번 단계에 읽는 파일 */
  reading: "main" | "dropIn" | null;
  /** 이번 단계에 바뀐 줄 (어디의 어느 설정) */
  changed: { where: "main" | "dropIn" | "memory"; key: string } | null;
  /** 바뀐 줄이 잃은 것이면 true */
  lost: boolean;
  /** 본 파일의 판 번호 */
  version: number;
}

const line = (s: Settings | null) =>
  s
    ? Object.entries(s)
        .map(([k, v]) => `${k}=${v}`)
        .join(" ")
    : "none";

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: DropInState): string {
  return `package ${s.version}: ${line(s.main)} | drop-in: ${line(s.dropIn)} | systemd holds: ${line(s.memory)} | reads ${s.reading ?? "nothing"}`;
}

export function scenarios(locale: Locale): Scenario<DropInState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<DropInState>[] = [];
  let s: DropInState = {
    main: PACKAGE[0],
    dropIn: null,
    memory: merge(PACKAGE[0], null),
    reading: null,
    changed: null,
    lost: false,
    version: 1,
  };
  const push = (next: Partial<DropInState>, ko: string, en: string) => {
    s = { ...s, reading: null, changed: null, lost: false, ...next };
    frames.push({ state: s, caption: say(ko, en) });
  };
  const upgrade = (version: number) => ({ version, main: PACKAGE[version - 1] });

  push(
    {},
    "패키지가 깐 본 파일입니다. systemd 는 이 값을 읽어 메모리에 쥐고 있습니다.",
    "The main file came with a package. systemd has read it and holds the values in memory.",
  );
  push(
    { main: { ...s.main, Restart: "always" }, changed: { where: "main", key: "Restart" } },
    "죽으면 늘 다시 뜨게 하고 싶어 본 파일을 직접 고쳤습니다.",
    "You want it always restarted, so you edit the main file directly.",
  );
  push(
    { ...upgrade(2), changed: { where: "main", key: "Restart" }, lost: true },
    "패키지를 갱신하자 2판이 덮어썼습니다. 60초가 들어오고 고친 줄은 사라졌습니다.",
    "A package upgrade writes version 2 over it. 60 seconds is new, and your line is gone.",
  );
  push(
    { dropIn: DROP_IN, changed: { where: "dropIn", key: "Restart" } },
    "이번에는 /etc 에 드롭인 파일을 따로 두고, 바꿀 한 줄만 적습니다.",
    "This time you put a separate drop-in under /etc, with only the line to change.",
  );
  push(
    { changed: { where: "memory", key: "Restart" }, lost: true },
    "디스크만 바뀌었습니다. systemd 는 아직 처음에 읽은 값을 씁니다.",
    "Only the disk has changed. systemd still uses the values it read at first.",
  );
  push(
    {
      reading: "main",
      memory: merge(s.main, null),
      changed: { where: "memory", key: "TimeoutStopSec" },
    },
    "daemon-reload 를 하면 본 파일부터 다시 읽습니다. 60초도 이제 들어옵니다.",
    "daemon-reload reads the main file again first. The 60 seconds arrive now too.",
  );
  push(
    {
      reading: "dropIn",
      memory: merge(s.main, s.dropIn),
      changed: { where: "memory", key: "Restart" },
    },
    "이어서 드롭인을 읽어 위에 덮습니다. 적힌 Restart= 만 바뀝니다.",
    "Then it reads the drop-in on top. Only Restart=, the line written there, changes.",
  );
  push(
    { ...upgrade(3), changed: { where: "main", key: "TimeoutStopSec" } },
    "패키지가 또 갱신되었습니다. 본 파일만 바뀌고 드롭인은 그대로입니다.",
    "The package is upgraded again. The main file changes, and the drop-in stays.",
  );
  push(
    { memory: merge(s.main, s.dropIn), changed: { where: "memory", key: "TimeoutStopSec" } },
    "다시 읽으면 새 본 파일 위에 내 한 줄이 덮입니다. 둘 다 살아 있습니다.",
    "Reloaded, your one line sits on top of the new main file. Both survive.",
  );
  return [{ label: say("한 줄만 덮기", "Override one line"), frames }];
}

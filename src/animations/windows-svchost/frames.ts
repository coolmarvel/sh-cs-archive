// svchost (OS-009). 윈도우의 많은 서비스는 알맹이가 DLL 이고, svchost.exe 는 그것을 담아 돌리는 껍데기다.
// 첫 시나리오는 Dnscache 가 뜨기까지, 둘째는 여럿을 한 프로세스에 묶을 때와 하나씩 나눌 때다.
// 세 서비스의 DLL 이름은 윈도우 10 에서 본 것이고, A 부터 D 는 지어낸 서비스다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const HOST = "svchost.exe";
/** 서비스마다 알맹이인 DLL */
export const DLLS = {
  Dnscache: "dnsrslvr.dll",
  Dhcp: "dhcpcore.dll",
  EventLog: "wevtsvc.dll",
} as const;
export type Known = keyof typeof DLLS;

export interface LoadState {
  kind: "load";
  /** svchost.exe 프로세스가 떴나 */
  host: boolean;
  /** DLL 을 실었나 */
  loaded: boolean;
  /** 프로세스 목록에 다른 서비스의 껍데기도 보이나 */
  others: boolean;
  /** 프로세스 목록을 보는 단계인가 */
  look: boolean;
  /** 지금 읽는 레지스트리의 값 */
  reads: "ImagePath" | "ServiceDll" | null;
}

/** 프로세스 목록의 줄마다 담은 서비스. 빈 껍데기는 null */
export function listed(s: LoadState): readonly (Known | null)[] {
  if (!s.host) return [];
  return [s.loaded ? "Dnscache" : null, ...(s.others ? (["Dhcp", "EventLog"] as const) : [])];
}

export const LETTERS = ["A", "B", "C", "D"] as const;
export type Letter = (typeof LETTERS)[number];

export interface GroupState {
  kind: "group";
  /** 하나씩 나누었나 */
  split: boolean;
  /** 잘못한 서비스 */
  crash: Letter | null;
  dead: readonly Letter[];
}

/** 한 서비스가 프로세스를 죽이면 같은 프로세스에 있던 서비스가 모두 죽는다 */
export function fallen(split: boolean, crash: Letter | null): readonly Letter[] {
  if (!crash) return [];
  return split ? [crash] : LETTERS;
}
/** 아직 도는 프로세스의 수. 잘못이 있으면 하나가 죽는다 */
export const processes = (split: boolean, crash: Letter | null): number =>
  (split ? LETTERS.length : 1) - (crash ? 1 : 0);

export type SvchostState = LoadState | GroupState;

export function scenarios(locale: Locale): Scenario<SvchostState>[] {
  const ko = locale === "ko";
  const load = (s: Omit<LoadState, "kind">, caption: string): Frame<SvchostState> => ({
    state: { kind: "load", ...s },
    caption,
  });
  const group = (split: boolean, crash: Letter | null, caption: string): Frame<SvchostState> => ({
    state: { kind: "group", split, crash, dead: fallen(split, crash) },
    caption,
  });
  return [
    {
      label: ko ? "DLL 싣기" : "Loading a DLL",
      frames: [
        load(
          { host: false, loaded: false, reads: null, others: false, look: false },
          ko
            ? "Dnscache 는 이름을 찾아 주는 서비스입니다. 알맹이가 DLL 이라 혼자 돌 수 없습니다."
            : "Dnscache is the service that looks up names. Its code is a DLL, which cannot run alone.",
        ),
        load(
          { host: true, loaded: false, reads: "ImagePath", others: false, look: false },
          ko
            ? "SCM 은 ImagePath 에 적힌 svchost.exe 를 띄웁니다. 아직 빈 껍데기입니다."
            : "The SCM starts svchost.exe, which ImagePath names. It is still an empty shell.",
        ),
        load(
          { host: true, loaded: true, reads: "ServiceDll", others: false, look: false },
          ko
            ? "svchost.exe 가 ServiceDll 에 적힌 DLL 을 제 안에 싣습니다. 이제 서비스가 돕니다."
            : "svchost.exe loads the DLL that ServiceDll names into itself. Now the service runs.",
        ),
        load(
          { host: true, loaded: true, reads: null, others: false, look: true },
          ko
            ? "프로세스 목록에 보이는 파일 이름은 알맹이가 아니라 껍데기의 이름입니다."
            : "The file name in the list of processes is that of the shell, not that of the DLL.",
        ),
        load(
          { host: true, loaded: true, reads: null, others: true, look: true },
          ko
            ? "다른 서비스도 껍데기가 같습니다. 그래서 같은 이름이 여러 줄 보입니다."
            : "Other services use the same shell. That is why the same name fills several lines.",
        ),
      ],
    },
    {
      label: ko ? "묶기와 나누기" : "Shared or split",
      frames: [
        group(
          false,
          null,
          ko
            ? "네 서비스가 프로세스 하나에 함께 삽니다. 메모리를 덜 씁니다."
            : "Four services live together in one process. This takes less memory.",
        ),
        group(
          false,
          "C",
          ko
            ? "C 가 잘못해 프로세스가 죽었습니다. 함께 살던 넷이 모두 멈춥니다."
            : "C makes a mistake and the process dies. All four that lived in it are gone.",
        ),
        group(
          true,
          null,
          ko
            ? "이번에는 하나씩 나눴습니다. 껍데기가 넷이라 메모리를 더 씁니다."
            : "This time each has a process of its own. Four shells take more memory.",
        ),
        group(
          true,
          "C",
          ko
            ? "C 가 또 잘못했습니다. C 만 죽고 나머지 셋은 그대로 돕니다."
            : "C makes the same mistake. Only C dies, and the other three keep running.",
        ),
      ],
    },
  ];
}

export function describe(s: SvchostState): string {
  if (s.kind === "group") {
    const n = processes(s.split, s.crash);
    return `${n} ${n === 1 ? "process" : "processes"} running; dead: ${s.dead.join(", ") || "none"}`;
  }
  const inside = s.loaded ? `with ${DLLS.Dnscache}` : "empty";
  return `${s.host ? `${HOST}, ${inside}` : "no process"}; listed ${listed(s).length} times`;
}

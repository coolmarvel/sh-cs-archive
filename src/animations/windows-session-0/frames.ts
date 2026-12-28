// 세션 0 (OS-009). 서비스는 세션 0 에서 돌고 로그인한 사람은 세션 1 부터 받는다. 모니터에는 한 세션만 보인다.
// 첫 시나리오는 서비스가 띄운 창이 보이지 않는 까닭, 둘째는 사람이 드나들어도 서비스가 남는 까닭이다.
// sh 와 kim 은 지어낸 사용자다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 서비스가 사는 세션 */
export const SERVICE_SESSION = 0;

export interface WindowState {
  kind: "window";
  /** 로그인해 세션 1 에 내 프로그램이 있나 */
  user: boolean;
  /** 창이 생긴 세션. 아직 없으면 null */
  dialog: 0 | 1 | null;
  /** 서비스가 대답을 기다리며 멎어 있나 */
  stuck: boolean;
}

/** 모니터에 보이는 세션. 로그인한 사람이 없으면 아무 세션도 보이지 않는다 */
export const visible = (s: WindowState): 1 | null => (s.user ? 1 : null);

export interface Person {
  id: 1 | 2;
  name: "sh" | "kim";
}

export interface PeopleState {
  kind: "people";
  people: readonly Person[];
  /** 모니터에 보이는 세션 */
  shown: 1 | 2 | null;
  /** 이 단계에서 눈여겨볼 세션 */
  look: 0 | 1 | 2;
}

export type SessionState = WindowState | PeopleState;

export function scenarios(locale: Locale): Scenario<SessionState>[] {
  const ko = locale === "ko";
  const win = (
    user: boolean,
    dialog: 0 | 1 | null,
    stuck: boolean,
    caption: string,
  ): Frame<SessionState> => ({ state: { kind: "window", user, dialog, stuck }, caption });
  const sh: Person = { id: 1, name: "sh" };
  const kim: Person = { id: 2, name: "kim" };
  const crowd = (
    people: readonly Person[],
    shown: 1 | 2 | null,
    look: 0 | 1 | 2,
    caption: string,
  ): Frame<SessionState> => ({ state: { kind: "people", people, shown, look }, caption });
  return [
    {
      label: ko ? "안 보이는 창" : "Unseen window",
      frames: [
        win(
          false,
          null,
          false,
          ko
            ? "컴퓨터를 켰습니다. 서비스는 벌써 세션 0 에서 돕니다. 로그인한 사람은 없습니다."
            : "The computer is on. The service already runs in session 0. Nobody has logged on.",
        ),
        win(
          true,
          null,
          false,
          ko
            ? "로그인하면 내 프로그램은 세션 1 에서 돕니다. 모니터에 보이는 것도 세션 1 입니다."
            : "I log on and my programs run in session 1. The monitor shows session 1 as well.",
        ),
        win(
          true,
          0,
          false,
          ko
            ? "서비스가 창을 띄웁니다. 창은 세션 0 에 생기고 모니터에는 나오지 않습니다."
            : "The service opens a window. It appears in session 0, and the monitor does not show it.",
        ),
        win(
          true,
          0,
          true,
          ko
            ? "확인을 눌러 줄 사람이 없습니다. 서비스는 대답을 기다리며 멎어 있습니다."
            : "Nobody can press OK. The service keeps waiting for an answer and does nothing else.",
        ),
        win(
          true,
          1,
          false,
          ko
            ? "그래서 창은 세션 1 에서 도는 작은 프로그램이 띄웁니다. 서비스는 할 말만 보냅니다."
            : "So a small program in session 1 opens the window. The service only sends it the words.",
        ),
      ],
    },
    {
      label: ko ? "두 사람" : "Two people",
      frames: [
        crowd(
          [sh],
          1,
          1,
          ko
            ? "sh 가 로그인해 있습니다. sh 의 프로그램은 세션 1 에, 서비스는 세션 0 에 있습니다."
            : "sh is logged on. The programs of sh are in session 1, the services in session 0.",
        ),
        crowd(
          [sh, kim],
          2,
          2,
          ko
            ? "로그아웃하지 않고 사용자를 바꿔 kim 이 로그인합니다. 세션 2 가 생깁니다."
            : "The user is switched without logging off, and kim logs on. Session 2 appears.",
        ),
        crowd(
          [sh, kim],
          2,
          1,
          ko
            ? "세션 1 은 모니터에서 사라졌을 뿐입니다. sh 의 프로그램은 계속 돌고 있습니다."
            : "Session 1 has only left the monitor. The programs of sh are still running.",
        ),
        crowd(
          [sh],
          null,
          0,
          ko
            ? "kim 이 로그아웃하면 세션 2 의 프로그램이 모두 끝납니다. 서비스는 그대로입니다."
            : "When kim logs off, all programs in session 2 end. The services are still there.",
        ),
      ],
    },
  ];
}

export function describe(s: SessionState): string {
  if (s.kind === "window") {
    const dialog = s.dialog === null ? "no window" : `window in session ${s.dialog}`;
    return `monitor shows ${visible(s) === null ? "the logon screen" : "session 1"}; ${dialog}${s.stuck ? "; the service waits" : ""}`;
  }
  const people = s.people.map((p) => `${p.name} in session ${p.id}`).join(", ");
  return `services in session 0; ${people}; monitor shows ${s.shown === null ? "the logon screen" : `session ${s.shown}`}`;
}

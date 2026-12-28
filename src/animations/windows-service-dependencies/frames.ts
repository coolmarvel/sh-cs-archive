// 서비스의 의존 관계 (OS-009). 아래에 놓인 것이 먼저 떠야 하는 것이다.
// 첫 시나리오는 시작할 때(아래부터), 둘째는 멈출 때(위부터), 셋째는 컴퓨터를 끌 때(차례를 따지지 않는다)다.
// DB, Web, Report 는 규칙을 보이려고 지어낸 이름이다. 차례와 거절은 NEEDS 하나에서 계산한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 위에서 아래로. 바로 아래 것이 있어야 한다 */
export const NAMES = ["Report", "Web", "DB"] as const;
export type Name = (typeof NAMES)[number];
export const NEEDS: Record<Name, Name | null> = { Report: "Web", Web: "DB", DB: null };

/** 이 서비스를 시작할 때 띄우는 차례. 먼저 떠야 하는 것부터 */
export function startOrder(name: Name): Name[] {
  const before = NEEDS[name];
  return before ? [...startOrder(before), name] : [name];
}

/** 이 서비스에 기대는 것들. 시작하는 차례의 거꾸로라 이 차례로 멈추면 된다 */
export function dependents(name: Name): Name[] {
  return NAMES.filter((n) => n !== name && startOrder(n).includes(name)).sort(
    (a, b) => startOrder(b).length - startOrder(a).length,
  );
}

export type Cell = "STOPPED" | "RUNNING" | "failed" | "closing";
export type Cells = Record<Name, Cell>;
export type Ask = "start" | "stop" | "shutdown";

/** 의존하는 것이 시작하지 못했다, 기대는 서비스가 돌고 있다 */
export const DEPENDENCY_FAILED = 1068;
export const DEPENDENTS_RUNNING = 1051;

export interface DependState {
  ask: Ask | null;
  target: Name | null;
  cells: Cells;
  /** 이번 단계에 바뀐 것 */
  now: readonly Name[];
  /** 여기까지 띄우거나 멈춘 차례 */
  order: readonly Name[];
  code: typeof DEPENDENCY_FAILED | typeof DEPENDENTS_RUNNING | null;
}

export const all = (cell: Cell): Cells => ({ Report: cell, Web: cell, DB: cell });

/** 돌고 있는 것이 기대고 있으면 멈출 수 없다 */
export const refusal = (name: Name, cells: Cells) =>
  dependents(name).some((n) => cells[n] === "RUNNING") ? DEPENDENTS_RUNNING : null;

export function scenarios(locale: Locale): Scenario<DependState>[] {
  const ko = locale === "ko";
  const still = (
    cells: Cells,
    caption: string,
    more: Partial<DependState> = {},
  ): Frame<DependState> => ({
    state: { ask: null, target: null, cells, now: [], order: [], code: null, ...more },
    caption,
  });
  /** 차례대로 하나씩 바꿔 가며 단계를 만든다 */
  const walk = (
    ask: Ask,
    target: Name,
    from: Cells,
    order: readonly Name[],
    to: Cell,
    captions: readonly string[],
  ): Frame<DependState>[] => {
    let cells = from;
    return order.map((name, i) => {
      cells = { ...cells, [name]: to };
      return still(cells, captions[i], {
        ask,
        target,
        now: [name],
        order: order.slice(0, i + 1),
      });
    });
  };
  const stopped = all("STOPPED");
  const running = all("RUNNING");
  return [
    {
      label: ko ? "시작할 때" : "Starting",
      frames: [
        still(
          stopped,
          ko
            ? "Report 는 Web 이, Web 은 DB 가 돌고 있어야 합니다. 셋 다 멈춰 있습니다."
            : "Report needs Web to be running, and Web needs DB. All three are stopped.",
        ),
        still(
          stopped,
          ko
            ? "Report 를 시작하라고 했습니다. SCM 은 먼저 떠야 할 것부터 찾아 내려갑니다."
            : "A start of Report is requested. The SCM first looks for what has to run before it.",
          { ask: "start", target: "Report" },
        ),
        ...walk("start", "Report", stopped, startOrder("Report"), "RUNNING", [
          ko
            ? "맨 아래의 DB 를 먼저 띄웁니다. 시작 유형이 수동이어도 함께 뜹니다."
            : "DB at the bottom is started first. It is started even if its start type is manual.",
          ko
            ? "DB 가 RUNNING 이 되면 그 위의 Web 을 띄웁니다."
            : "When DB is RUNNING, the SCM starts Web on top of it.",
          ko
            ? "Web 까지 돌고 있으니 부탁받은 Report 를 띄웁니다."
            : "With Web running too, the SCM starts Report, the one that was asked for.",
        ]),
        still(
          { ...stopped, DB: "failed" },
          ko
            ? "다른 날에는 DB 가 뜨지 못했습니다. 그러면 Report 도 1068 로 실패합니다."
            : "On another day DB cannot start. Then the start of Report fails as well, with 1068.",
          { ask: "start", target: "Report", now: ["DB"], code: DEPENDENCY_FAILED },
        ),
      ],
    },
    {
      label: ko ? "멈출 때" : "Stopping",
      frames: [
        still(
          running,
          ko
            ? "셋이 모두 돌고 있습니다. 아래에 있을수록 기대는 서비스가 많습니다."
            : "All three are running. The lower a service is, the more services rely on it.",
        ),
        still(
          running,
          ko
            ? "DB 를 멈추라고 했습니다. Web 과 Report 가 기대고 있어 1051 로 거절됩니다."
            : "A stop of DB is requested. Web and Report rely on it, so it is refused with 1051.",
          { ask: "stop", target: "DB", now: ["DB"], code: refusal("DB", running) },
        ),
        ...walk("stop", "DB", running, [...dependents("DB"), "DB"], "STOPPED", [
          ko
            ? "그래서 위에서부터 멈춥니다. 아무도 기대지 않는 Report 가 먼저입니다."
            : "So we stop from the top. Report comes first, because nothing relies on it.",
          ko
            ? "Report 가 멈췄으니 이제 Web 을 멈출 수 있습니다."
            : "Now that Report has stopped, Web can be stopped.",
          ko
            ? "기대는 서비스가 없어진 DB 를 마지막으로 멈춥니다."
            : "Nothing relies on DB any more, so it is stopped last.",
        ]),
      ],
    },
    {
      label: ko ? "컴퓨터를 끌 때" : "Shutting down",
      frames: [
        still(
          running,
          ko
            ? "셋이 돌고 있을 때 컴퓨터를 다시 시작합니다. 먼저 윈도우가 꺼집니다."
            : "The computer is restarted while all three are running. First Windows shuts down.",
          { ask: "shutdown" },
        ),
        still(
          all("closing"),
          ko
            ? "SCM 은 기대는 관계를 보지 않습니다. 셋 모두 곧 꺼진다는 알림을 받습니다."
            : "The SCM does not look at who needs whom. All three are told about the shutdown.",
          { ask: "shutdown", now: NAMES },
        ),
        still(
          { ...all("closing"), DB: "STOPPED" },
          ko
            ? "DB 가 먼저 끝났습니다. 아직 정리하던 Web 은 저장할 곳을 잃습니다."
            : "DB ends first. Web, still cleaning up, has lost the place where it stores data.",
          { ask: "shutdown", now: ["DB"] },
        ),
        still(
          stopped,
          ko
            ? "정해진 시간이 지나면 정리가 덜 끝났어도 윈도우는 꺼집니다."
            : "After a set time Windows shuts down, whether or not the cleanup is done.",
          { ask: "shutdown", now: ["Report", "Web"] },
        ),
      ],
    },
  ];
}

export function describe(s: DependState): string {
  const rows = NAMES.map((n) => `${n} ${s.cells[n]}`).join(", ");
  const ask = s.ask ? `${s.ask}${s.target ? ` ${s.target}` : ""}: ` : "";
  return `${ask}${rows}${s.order.length ? `; order ${s.order.join(", ")}` : ""}${s.code ? `; error ${s.code}` : ""}`;
}

// 부르기(Wants=, Requires=)와 순서(After=) (OS-010). app 하나를 시작하면 systemd 가 할 일을 만들고
// 한 박자씩 진행하는 작은 모의실험이다. db 는 시작에 두 박자, app 은 한 박자가 걸린다 (예시).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Phase = "stopped" | "starting" | "running" | "failed";
export type UnitName = "db" | "app";

/** app.service 에 적은 관계와, db 가 이번에 실패하는지 */
export interface Relation {
  wants: boolean;
  requires: boolean;
  after: boolean;
  dbFails?: boolean;
}

export interface Snapshot {
  db: Phase;
  app: Phase;
  /** app 이 After= 때문에 차례를 기다린다 */
  waiting: boolean;
  /** Requires= 로 부른 db 가 실패해 시작하지 않았다 */
  refused: boolean;
}

const TICKS: Record<UnitName, number> = { db: 2, app: 1 };

/** app 을 시작하고 무언가 바뀔 때마다 찍은 사진. 첫 장은 시작 전이다 */
export function start(r: Relation): Snapshot[] {
  const phase: Record<UnitName, Phase> = { db: "stopped", app: "stopped" };
  const left: Record<UnitName, number> = { ...TICKS };
  const pulled = r.wants || r.requires;
  let queue: UnitName[] = pulled ? ["db", "app"] : ["app"];
  let refused = false;
  const shots: Snapshot[] = [{ ...phase, waiting: false, refused }];
  while (queue.length || phase.db === "starting" || phase.app === "starting") {
    // 시작 중이던 것이 한 박자 나아간다
    for (const name of ["db", "app"] as const)
      if (phase[name] === "starting" && --left[name] === 0)
        phase[name] = name === "db" && r.dbFails ? "failed" : "running";
    // 차례가 된 일을 시작한다. db 를 먼저 꺼내므로 app 은 이번 박자의 db 를 본다
    queue = queue.filter((name) => {
      const dbPending = pulled && (phase.db === "stopped" || phase.db === "starting");
      if (name === "app" && r.after && dbPending) return true;
      if (name === "app" && r.after && r.requires && phase.db === "failed") refused = true;
      else phase[name] = "starting";
      return false;
    });
    const shot = { ...phase, waiting: queue.includes("app"), refused };
    if (JSON.stringify(shot) !== JSON.stringify(shots.at(-1))) shots.push(shot);
  }
  return shots;
}

/** 둘 다 멈추는 차례. After= 가 있으면 시작의 거꾸로다 */
export function stopOrder(r: Relation): UnitName[][] {
  return r.after ? [["app"], ["db"]] : [["app", "db"]];
}

export interface WantsAfterState extends Snapshot {
  relation: Relation;
  /** app 이 db 에 접속한 결과 */
  call: "ok" | "refused" | null;
}

/** app.service 의 [Unit] 에 적은 줄 */
export function lines(r: Relation): string[] {
  return [
    ...(r.requires ? ["Requires=db.service"] : r.wants ? ["Wants=db.service"] : []),
    ...(r.after ? ["After=db.service"] : []),
  ];
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: WantsAfterState): string {
  const app = s.waiting ? "waiting" : s.refused ? "not started, dependency failed" : s.app;
  return `${lines(s.relation).join(" ")} | db ${s.db} | app ${app}${s.call ? ` | app to db: ${s.call}` : ""}`;
}

export const AFTER: Relation = { wants: false, requires: false, after: true };
export const WANTS: Relation = { wants: true, requires: false, after: false };
export const BOTH: Relation = { wants: true, requires: false, after: true };
export const REQUIRES: Relation = { wants: false, requires: true, after: true };

type Line = [ko: string, en: string, call?: WantsAfterState["call"]];

export function scenarios(locale: Locale): Scenario<WantsAfterState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  /** 모의실험의 사진마다 설명 한 줄 */
  const play = (relation: Relation, captions: Line[]): Frame<WantsAfterState>[] => {
    const shots = start(relation);
    if (shots.length !== captions.length) throw new Error(`사진 ${shots.length}장`);
    return captions.map(([ko, en, call = null], i) => ({
      state: { ...shots[i], relation, call },
      caption: say(ko, en),
    }));
  };
  /** 다 뜬 다음 멈춘다 */
  const stop = (from: Frame<WantsAfterState>, captions: Line[]): Frame<WantsAfterState>[] => {
    let state = from.state;
    return stopOrder(state.relation).map((names, i) => {
      state = { ...state, call: null };
      for (const name of names) state = { ...state, [name]: "stopped" };
      return { state, caption: say(captions[i][0], captions[i][1]) };
    });
  };
  const both = play(BOTH, [
    [
      "Wants=db 와 After=db 를 함께 적고 app 을 시작합니다.",
      "app says both Wants=db and After=db, and you start it.",
    ],
    [
      "Wants= 가 db 를 부르고, After= 가 app 을 기다리게 합니다.",
      "Wants= calls db, and After= makes app wait for it.",
    ],
    [
      "db 가 시작을 마치자 app 의 차례가 됩니다.",
      "Once db has finished starting, it is app's turn.",
    ],
    [
      "app 이 떴을 때 db 는 이미 돌고 있습니다. 접속이 한 번에 됩니다.",
      "When app is up, db is already running. The connection works at once.",
      "ok",
    ],
  ]);
  return [
    {
      label: say("하나만 적으면", "Only one of them"),
      frames: [
        ...play(AFTER, [
          [
            "app 에 After=db 만 적었습니다. 둘 다 멈춰 있고, app 을 시작합니다.",
            "app says only After=db. Both are stopped, and you start app.",
          ],
          [
            "app 만 시작합니다. After= 는 순서일 뿐이라 db 를 부르지 않습니다.",
            "Only app starts. After= is an order, so it does not call db.",
          ],
          [
            "app 은 떴지만 db 가 없습니다. 접속이 거절됩니다.",
            "app is up, but there is no db. The connection is refused.",
            "refused",
          ],
        ]),
        ...play(WANTS, [
          [
            "이번에는 Wants=db 만 적고 다시 시작합니다. db 도 함께 불러 달라는 말입니다.",
            "Now only Wants=db, and start again. It asks for db to be called as well.",
          ],
          [
            "둘 다 불렸습니다. 순서를 적지 않아 동시에 시작합니다.",
            "Both are called. With no order written, they start at the same time.",
          ],
          [
            "app 이 먼저 떴고 db 는 아직 시작하는 중입니다. 이번에도 거절됩니다.",
            "app is up first while db is still starting. Refused again.",
            "refused",
          ],
          [
            "조금 뒤 db 도 떴지만 늦었습니다. 부르기와 순서는 따로 적어야 합니다.",
            "db is up a moment later, too late. Calling and order are written separately.",
          ],
        ]),
      ],
    },
    {
      label: say("둘 다 적으면", "Both of them"),
      frames: [
        ...both,
        ...stop(both.at(-1)!, [
          [
            "컴퓨터를 끕니다. 멈출 때는 거꾸로라 app 이 먼저 멈춥니다.",
            "The machine shuts down. Stopping goes the other way: app stops first.",
          ],
          [
            "app 이 다 멈춘 다음 db 가 멈춥니다. app 은 끝까지 db 를 쓸 수 있습니다.",
            "db stops after app is done. app could use db to the very end.",
          ],
        ]),
      ],
    },
    {
      label: say("db 가 실패하면", "When db fails"),
      frames: [
        ...play({ ...BOTH, dbFails: true }, [
          [
            "Wants= 와 After= 를 적었습니다. 이번에는 db 가 시작하다 실패합니다.",
            "Wants= and After= are written. This time db will fail to start.",
          ],
          ["db 를 부르고 app 은 기다립니다.", "db is called, and app waits."],
          [
            "db 가 실패했습니다. Wants= 는 바람일 뿐이라 app 은 그래도 시작합니다.",
            "db failed. Wants= is only a wish, so app starts anyway.",
          ],
          [
            "app 은 떴습니다. db 없이도 버티게 만든 app 이라면 이것으로 좋습니다.",
            "app is up. If app is built to cope without db, this is what you want.",
          ],
        ]),
        ...play({ ...REQUIRES, dbFails: true }, [
          [
            "Requires= 로 바꿔 적고 다시 시작합니다. db 없이는 안 된다는 뜻입니다.",
            "Now it says Requires= instead: app must not run without db. Start again.",
          ],
          ["똑같이 db 를 부르고 app 은 기다립니다.", "db is called and app waits, just as before."],
          [
            "db 가 실패하자 app 은 시작하지 않습니다. After= 도 함께 적었기 때문입니다.",
            "db fails, and app is not started. That also takes the After= line.",
          ],
        ]),
      ],
    },
  ];
}

// 쓰러진 서버를 알아채고 빼기 (NET-023): 1초마다 말을 걸어 세 번 놓치면 빼고, 무엇을 물어볼지와 끄기 전에 비우는 일을 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ServerId = "s1" | "s2" | "s3";
export const SERVERS: readonly ServerId[] = ["s1", "s2", "s3"];
/** 이만큼 연달아 놓치면 빼고, 이만큼 연달아 대답하면 다시 넣는다 */
export const FALL = 3;
export const RISE = 2;

/** 서버의 형편: 멀쩡함, 꺼짐, 연결은 받지만 답이 500 */
export type Health = "fine" | "off" | "broken";
/** 살피는 법: 연결만 되나, 물어보고 답까지 */
export type Probe = "connect" | "ask";

export interface Watch {
  health: Health;
  /** 연달아 놓친 수와 연달아 대답한 수 */
  missed: number;
  passed: number;
  out: boolean;
}

export const passes = (health: Health, probe: Probe) =>
  health === "fine" || (health === "broken" && probe === "connect");

/** 한 번 살핀다 */
export function check(w: Watch, probe: Probe): Watch {
  if (passes(w.health, probe)) {
    const passed = w.passed + 1;
    return { ...w, missed: 0, passed, out: w.out && passed < RISE };
  }
  const missed = w.missed + 1;
  return { ...w, missed, passed: 0, out: w.out || missed >= FALL };
}

export interface WatchState {
  view: "watch";
  probe: Probe;
  servers: Record<ServerId, Watch>;
  /** 이 단계에 살피기만 했나 */
  asking: boolean;
  /** 이 단계에 손님을 보냈나. 뺀 서버로는 가지 않는다 */
  serving: boolean;
  /** 지금까지 실패한 손님 */
  failed: number;
  /** 셋이 함께 쓰는 데이터베이스 */
  shared: "none" | "fine" | "off";
  done: boolean;
}

/** 큰 파일을 받는 손님 하나: 받은 만큼(%)과 끝 */
export interface Download {
  got: number;
  end: "cut" | "whole" | null;
}

export interface DrainState {
  view: "drain";
  /** s2 의 모습: 일하는 중, 비우는 중, 꺼짐 */
  mode: "ready" | "drain" | "off";
  downloads: readonly Download[];
  /** 새 손님이 가는 곳 */
  fresh: readonly ServerId[];
  done: boolean;
}

export type OutState = WatchState | DrainState;

const well: Watch = { health: "fine", missed: 0, passed: RISE, out: false };
const each = (change: (id: ServerId) => Watch): Record<ServerId, Watch> => ({
  s1: change("s1"),
  s2: change("s2"),
  s3: change("s3"),
});

/** 손님 셋이 온다. 남은 서버에 하나씩 가고, 보낼 곳이 없으면 셋 다 실패한다 */
export const lost = (servers: Record<ServerId, Watch>) => {
  const open = SERVERS.filter((id) => !servers[id].out);
  return open.length ? open.filter((id) => servers[id].health !== "fine").length : SERVERS.length;
};

/** 아직 받고 있는 손님의 수 */
export const stillOpen = (s: DrainState) => s.downloads.filter(({ end }) => end === null).length;

export function describe(s: OutState): string {
  if (s.view === "drain")
    return [
      `s2 ${s.mode}`,
      s.downloads.map(({ got, end }) => `${got}%${end ? ` ${end}` : ""}`).join(", "),
      s.fresh.length ? `new to ${s.fresh.join(",")}` : "",
      s.done ? "done" : "",
    ]
      .filter(Boolean)
      .join(" | ");
  return [
    `probe ${s.probe}`,
    ...SERVERS.map((id) => {
      const w = s.servers[id];
      return `${id} ${w.health}${w.missed ? ` missed ${w.missed}` : ""}${w.out ? " out" : ""}`;
    }),
    s.asking ? "checking" : s.serving ? "serving" : "",
    `failed ${s.failed}`,
    s.shared === "none" ? "" : `shared ${s.shared}`,
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<OutState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const watch = (start: Partial<WatchState>) => {
    const frames: Frame<OutState>[] = [];
    let s: WatchState = {
      view: "watch",
      probe: "connect",
      servers: each(() => well),
      asking: false,
      serving: false,
      failed: 0,
      shared: "none",
      done: false,
      ...start,
    };
    return {
      frames,
      /** 바뀐 것을 넣고, 몇 번 살피고, 손님을 보낸다 */
      show: (
        change: Partial<WatchState>,
        act: { check?: number; serve?: boolean },
        ko: string,
        en: string,
      ) => {
        s = { ...s, ...change, asking: !!act.check && !act.serve, serving: !!act.serve };
        for (let i = 0; i < (act.check ?? 0); i++)
          s = { ...s, servers: each((id) => check(s.servers[id], s.probe)) };
        if (act.serve) s = { ...s, failed: s.failed + lost(s.servers) };
        frames.push({ state: s, caption: say(ko, en) });
      },
    };
  };

  const only = (health: Health) =>
    each((id) => ({ ...well, health: id === "s2" ? health : "fine" }));

  const three = watch({});
  three.show(
    {},
    { check: 1 },
    "분산 장비가 1초마다 서버 셋에 말을 걸어 봅니다. 지금은 모두 대답합니다.",
    "Every second the balancer says hello to all three servers. For now, all of them answer.",
  );
  three.show(
    { servers: only("off") },
    { serve: true },
    "s2 가 꺼졌습니다. 장비는 아직 모르니 그대로 보내고, s2 로 간 손님은 실패합니다.",
    "s2 goes down. The balancer does not know yet, so customers still go there, and fail.",
  );
  three.show(
    {},
    { check: 1, serve: true },
    "s2 가 첫 대답을 놓칩니다. 잠깐 느린 것일 수도 있어 한 번으로는 빼지 않습니다.",
    "s2 misses a check. It may only be slow for a moment, so one miss does not take it out.",
  );
  three.show(
    {},
    { check: 1, serve: true },
    "두 번째도 놓칩니다. 그동안에도 손님 셋에 하나는 s2 로 가서 실패합니다.",
    "It misses the second one too. Meanwhile, one customer in three still goes to s2 and fails.",
  );
  three.show(
    {},
    { check: 1, serve: true },
    "세 번 연달아 놓치자 s2 를 뺍니다. 이제 s1 과 s3 로만 보내니 실패가 멈춥니다.",
    "After three misses in a row, s2 is taken out. Only s1 and s3 get customers. No more failures.",
  );
  three.show(
    { servers: { s1: well, s2: { ...well, passed: 0, out: true }, s3: well }, done: true },
    { check: RISE, serve: true },
    "s2 가 다시 켜져 두 번 연달아 대답하자 도로 넣습니다. 실패한 손님은 모두 셋입니다.",
    "s2 is back up. After two answers in a row it is put back in. Three customers failed in all.",
  );

  const door = watch({ servers: only("broken"), shared: "fine" });
  door.show(
    {},
    {},
    "s2 의 앱이 고장 났습니다. 연결은 받는데, 무엇을 물어도 500(서버 오류)이라고 답합니다.",
    "The app on s2 is broken. It accepts connections, but answers 500 (server error) to anything.",
  );
  door.show(
    {},
    { check: 3, serve: true },
    "연결이 되는지만 살피면 s2 도 멀쩡해 보입니다. 손님 셋에 하나는 계속 500 을 받습니다.",
    "If only the connection is checked, s2 looks fine. One customer in three keeps getting a 500.",
  );
  door.show(
    { probe: "ask" },
    { check: 3, serve: true },
    "이제 손님처럼 물어보고 답까지 봅니다. 500 도 놓친 것으로 쳐서, 세 번 만에 뺍니다.",
    "Now it asks like a customer and reads the answer. A 500 is a miss, so s2 is out after three.",
  );
  door.show(
    { servers: each(() => ({ ...well, health: "broken" })), shared: "off", failed: 0 },
    { serve: true },
    "이번에는 셋이 함께 쓰는 데이터베이스가 멈췄습니다. 앱은 멀쩡한데 셋 다 500 을 냅니다.",
    "This time the database all three share has stopped. The apps are fine, yet all answer 500.",
  );
  door.show(
    {},
    { check: 3, serve: true },
    "셋이 한꺼번에 빠져 보낼 곳이 없습니다. 서버를 뺀다고 나을 고장이 아니었습니다.",
    "All three are taken out at once, and nobody can be served. Taking servers out cured nothing.",
  );

  const drain: Frame<OutState>[] = [];
  const look = (change: Partial<DrainState>, ko: string, en: string) =>
    drain.push({
      state: {
        view: "drain",
        mode: "ready",
        downloads: [
          { got: 30, end: null },
          { got: 70, end: null },
        ],
        fresh: [],
        done: false,
        ...change,
      },
      caption: say(ko, en),
    });
  look(
    {},
    "새 판으로 바꾸려고 s2 를 끄려 합니다. 그런데 큰 파일을 받는 손님 둘이 붙어 있습니다.",
    "s2 is to be switched off for an update, but two customers are still downloading from it.",
  );
  look(
    {
      mode: "off",
      downloads: [
        { got: 30, end: "cut" },
        { got: 70, end: "cut" },
      ],
    },
    "그냥 끄면 둘 다 받다가 끊깁니다. 고장도 아닌데 손님이 실패합니다.",
    "Switch it off right away and both are cut halfway. Customers fail though nothing was broken.",
  );
  look(
    { mode: "drain", fresh: ["s1", "s3"] },
    "처음으로 돌아가 먼저 비웁니다. 새 손님은 s1 과 s3 로만 보내고, 받던 둘은 둡니다.",
    "Back to the start, and drain it first. New customers go to s1 and s3. The two are left alone.",
  );
  look(
    {
      mode: "drain",
      downloads: [
        { got: 60, end: null },
        { got: 100, end: "whole" },
      ],
      fresh: ["s1", "s3"],
    },
    "하나가 다 받고 나갔습니다. 새로 오는 손님이 없으니 s2 의 연결은 줄기만 합니다.",
    "One has finished and left. With nobody new coming in, the connections on s2 only go down.",
  );
  look(
    {
      mode: "off",
      downloads: [
        { got: 100, end: "whole" },
        { got: 100, end: "whole" },
      ],
      fresh: ["s1", "s3"],
      done: true,
    },
    "열린 연결이 하나도 없습니다. 이제 꺼도 실패하는 손님이 없습니다.",
    "No connection is left open. Now it can be switched off, and nobody fails.",
  );

  return [
    { label: say("세 번 놓치면", "Three misses"), frames: three.frames },
    { label: say("무엇을 물어볼까", "What to ask"), frames: door.frames },
    { label: say("비우고 끄기", "Drain, then stop"), frames: drain },
  ];
}

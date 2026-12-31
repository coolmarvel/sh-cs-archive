// 다음 손님은 누구에게 (NET-023): 같은 손님 아홉을 차례대로, 그리고 연결이 가장 적은 서버로 나눠 보고, 새로 든 서버에 무슨 일이 생기는지 본다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type ServerId = "s1" | "s2" | "s3" | "s4";
export const THREE: readonly ServerId[] = ["s1", "s2", "s3"];
export const FOUR: readonly ServerId[] = ["s1", "s2", "s3", "s4"];

/** 손님 아홉의 일. 셋에 하나는 긴 일(6칸), 나머지는 짧은 일(1칸)이고 한 칸에 하나씩 온다 */
export const LONG = 6;
export const SIZES: readonly number[] = [LONG, 1, 1, LONG, 1, 1, LONG, 1, 1];

export type Way = "turns" | "fewest";

/** 맡은 일 하나. 서버는 한 번에 하나씩 온 차례대로 하므로, 앞의 일이 남았으면 기다렸다 시작한다 */
export interface Job {
  id: number;
  came: number;
  from: number;
  until: number;
  to: ServerId;
}

/** 때 at 에 서버가 들고 있는 연결. 하는 중인 것과 기다리는 것을 모두 센다 */
export const holding = (jobs: readonly Job[], id: ServerId, at: number) =>
  jobs.filter((job) => job.to === id && job.came <= at && job.until > at).length;

/** 앞의 count 명을 나눠 준다 */
export function share(way: Way, count = SIZES.length): readonly Job[] {
  const jobs: Job[] = [];
  let last = THREE.length - 1;
  for (let i = 0; i < count; i++) {
    // 지난번 다음 서버부터 둘러본다. 연결의 수가 같으면 먼저 만난 쪽이다
    const round = THREE.map((_, k) => (last + 1 + k) % THREE.length);
    const least = Math.min(...THREE.map((id) => holding(jobs, id, i)));
    last = way === "turns" ? round[0] : round.find((k) => holding(jobs, THREE[k], i) === least)!;
    const to = THREE[last];
    const busy = Math.max(i, ...jobs.filter((job) => job.to === to).map((job) => job.until));
    jobs.push({ id: i + 1, came: i, from: busy, until: busy + SIZES[i], to });
  }
  return jobs;
}

export interface LineState {
  view: "line";
  way: Way;
  jobs: readonly Job[];
  now: number;
  done: boolean;
}

export interface FreshState {
  view: "fresh";
  /** 서버마다 전부터 들고 있던 연결 */
  held: Record<ServerId, number>;
  /** 새로 온 연결이 간 곳 */
  given: readonly ServerId[];
  /** 이 단계에 온 것의 첫 차례 */
  since: number;
  /** s4 의 몫(%). null 이면 처음부터 온 몫이다 */
  weight: number | null;
  crowded: boolean;
  done: boolean;
}

export type PickState = LineState | FreshState;

const HELD: Record<ServerId, number> = { s1: 4, s2: 4, s3: 4, s4: 0 };
/** 새 연결이 하나 올 때마다 s4 의 몫이 느는 양 (%) */
export const GROWS = 10;

/** 연결이 가장 적은 쪽으로 count 개를 보낸다. slow 면 s4 의 몫이 조금씩 는다 */
export function welcome(count: number, slow: boolean): readonly ServerId[] {
  const now = { ...HELD };
  const given: ServerId[] = [];
  for (let i = 1; i <= count; i++) {
    const weight = (id: ServerId) => (slow && id === "s4" ? Math.min(100, i * GROWS) : 100) / 100;
    // 하나를 더 맡았을 때의 연결 수를 몫으로 나눈 값이 가장 작은 쪽. 아무것도 없는 서버가 먼저다
    const score = (id: ServerId) => (now[id] ? (now[id] + 1) / weight(id) : 0);
    const to = FOUR.reduce((best, id) => (score(id) < score(best) - 1e-9 ? id : best));
    now[to] += 1;
    given.push(to);
  }
  return given;
}

export const heldBy = (s: FreshState, id: ServerId) =>
  s.held[id] + s.given.filter((to) => to === id).length;

export function describe(s: PickState): string {
  if (s.view === "line")
    return [
      s.way,
      `now ${s.now}`,
      ...THREE.map(
        (id) =>
          `${id} ${
            s.jobs
              .filter((job) => job.to === id)
              .map((job) => `${job.from}-${job.until}`)
              .join(" ") || "-"
          }`,
      ),
      s.done ? "done" : "",
    ]
      .filter(Boolean)
      .join(" | ");
  return [
    FOUR.map((id) => `${id} ${heldBy(s, id)}`).join(", "),
    `given ${s.given.join(" ") || "-"}`,
    s.weight === null ? "" : `share of s4 ${s.weight}%`,
    s.crowded ? "crowded" : "",
    s.done ? "done" : "",
  ]
    .filter(Boolean)
    .join(" | ");
}

export function scenarios(locale: Locale): Scenario<PickState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const line = (way: Way) => {
    const frames: Frame<PickState>[] = [];
    return {
      frames,
      /** 손님 count 명이 온 때 */
      show: (count: number, now: number, ko: string, en: string) =>
        frames.push({
          state: { view: "line", way, jobs: share(way, count), now, done: now >= 12 },
          caption: say(ko, en),
        }),
    };
  };

  const turns = line("turns");
  turns.show(
    0,
    0,
    "손님 아홉이 하나씩 옵니다. 셋에 하나는 긴 일(6칸), 나머지는 짧은 일(1칸)입니다.",
    "Nine customers come one by one. One in three brings a long job (6), the rest short ones (1).",
  );
  turns.show(
    3,
    2,
    "차례대로 하나씩 줍니다. 긴 일은 s1 이, 짧은 일 둘은 s2 와 s3 가 받았습니다.",
    "Each server gets one in turn. s1 got the long job, s2 and s3 got the short ones.",
  );
  turns.show(
    4,
    3,
    "넷째는 다시 s1 차례이고 또 긴 일입니다. 앞의 일이 끝날 때까지 기다립니다.",
    "The fourth goes to s1 again, and it is another long job. It waits for the first to finish.",
  );
  turns.show(
    7,
    6,
    "일곱째도 s1 입니다. s1 앞에는 긴 일이 쌓이는데 s2 와 s3 는 놀고 있습니다.",
    "The seventh is s1's too. Long jobs pile up there while s2 and s3 have nothing to do.",
  );
  turns.show(
    9,
    18,
    "셋씩 똑같이 받았지만 일은 18칸, 3칸, 3칸입니다. 모두 끝나는 데 18칸이 걸렸습니다.",
    "Three customers each, but 18, 3 and 3 units of work. It took 18 units to finish them all.",
  );

  const fewest = line("fewest");
  fewest.show(
    0,
    0,
    "같은 손님 아홉입니다. 이번에는 들고 있는 연결이 가장 적은 서버에 줍니다.",
    "The same nine customers. This time each goes to the server holding the fewest connections.",
  );
  fewest.show(
    3,
    2,
    "비어 있는 서버가 있으니 하나씩 갑니다. 여기까지는 차례대로와 똑같습니다.",
    "There is an empty server each time, so each gets one. So far it looks just like taking turns.",
  );
  fewest.show(
    4,
    3,
    "넷째는 긴 일입니다. s1 은 아직 하나를 들고 있으니 비어 있는 s2 로 보냅니다.",
    "The fourth is a long job. s1 is still holding one, so it goes to s2, which is empty.",
  );
  fewest.show(
    6,
    5,
    "짧은 일 둘은 모두 s3 로 갑니다. s1 과 s2 는 하나씩 들고 있기 때문입니다.",
    "The next two short jobs both go to s3, because s1 and s2 are holding one each.",
  );
  fewest.show(
    7,
    6,
    "일곱째 긴 일이 올 때 s1 이 막 비었습니다. 기다리지 않고 바로 시작합니다.",
    "When the seventh, a long one, arrives, s1 has just become empty. It starts without waiting.",
  );
  fewest.show(
    9,
    12,
    "받은 손님은 둘, 둘, 다섯이지만 일은 12칸, 7칸, 5칸입니다. 12칸 만에 끝났습니다.",
    "Two, two and five customers, but 12, 7 and 5 units of work. All finished after 12 units.",
  );

  const fresh: Frame<PickState>[] = [];
  const look = (change: Partial<FreshState>, ko: string, en: string) =>
    fresh.push({
      state: {
        view: "fresh",
        held: HELD,
        given: [],
        since: 0,
        weight: null,
        crowded: false,
        done: false,
        ...change,
      },
      caption: say(ko, en),
    });
  look(
    {},
    "셋이 연결을 넷씩 들고 있습니다. 새 서버 s4 가 들어왔고 아직 아무것도 없습니다.",
    "Three servers hold four connections each. A new server, s4, has just joined with none.",
  );
  look(
    { given: welcome(4, false) },
    "새 연결 넷이 옵니다. 가장 적게 든 쪽은 줄곧 s4 라서 넷이 모두 s4 로 갑니다.",
    "Four new connections arrive. s4 always holds the fewest, so all four of them go to s4.",
  );
  look(
    { given: welcome(4, false), since: 4, crowded: true },
    "갓 켠 서버는 아직 느릴 수 있는데, 넷을 한꺼번에 시작하느라 가장 바쁩니다.",
    "A server that has just started may still be slow, yet it is the busiest, starting four at once.",
  );
  look(
    { given: welcome(4, true), weight: 4 * GROWS },
    "s4 의 몫을 작게 시작해 조금씩 늘려 봅니다. 새 연결 넷 가운데 하나만 s4 로 갑니다.",
    "Now s4 starts with a small share that grows. Of four new connections, only one goes to s4.",
  );
  look(
    { given: welcome(8, true), since: 4, weight: 8 * GROWS, done: true },
    "몫이 커지는 만큼 s4 로 더 갑니다. 여덟이 온 뒤에는 넷이 거의 비슷해졌습니다.",
    "As its share grows, more go to s4. After eight new connections the four are nearly even.",
  );

  return [
    { label: say("차례대로", "Taking turns"), frames: turns.frames },
    { label: say("연결이 적은 쪽", "Fewest connections"), frames: fewest.frames },
    { label: say("새로 든 서버", "A new server"), frames: fresh },
  ];
}

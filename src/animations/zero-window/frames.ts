// 창 0 과 창 탐색 (NET-014). 물탱크 둘: 보내는 버퍼와 받는 버퍼. 받는 앱이 멈추면 뒤에서부터 차오른다.
// 창 0 을 받은 쪽은 persist 타이머를 켜고 탐색을 보낸다(RFC 9293 3.8.6.1). 탐색 간격은 두 배씩 늘린다.
// 자바로 치면 크기가 정해진 BlockingQueue 둘을 줄지어 놓은 파이프라인이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 탱크 크기 (KB, 설명을 위한 값) */
export const SEND_MAX = 8;
export const RECV_MAX = 4;

export interface ZeroWindowState {
  /** 보내는 버퍼, 받는 버퍼에 든 양 (KB) */
  send: number;
  recv: number;
  /** 보내는 쪽이 마지막으로 들은 창 */
  known: number;
  /** 길 위의 소식. 왼쪽에서 오른쪽이면 자료나 탐색, 거꾸로면 창 알림 */
  message: { text: "data" | "probe" | "window"; window?: number; lost?: boolean } | null;
  /** 쓰는 앱, 읽는 앱이 움직이는가 */
  writing: boolean;
  reading: boolean;
  /** persist 타이머가 기다리는 시간 (초). 꺼졌으면 null */
  timer: number | null;
}

export const free = (s: Pick<ZeroWindowState, "recv">) => RECV_MAX - s.recv;

export function describe(s: ZeroWindowState): string {
  const m = s.message;
  return [
    `send buffer ${s.send} of ${SEND_MAX} KB`,
    `receive buffer ${s.recv} of ${RECV_MAX} KB`,
    `sender knows window ${s.known}`,
    `really free ${free(s)}`,
    `on the road ${m ? `${m.text}${m.window === undefined ? "" : ` ${m.window}`}${m.lost ? " lost" : ""}` : "nothing"}`,
    `writer ${s.writing ? "running" : "blocked"}`,
    `reader ${s.reading ? "reading" : "stopped"}`,
    `persist timer ${s.timer === null ? "off" : `${s.timer} s`}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ZeroWindowState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function run(start: ZeroWindowState) {
    let s = start;
    const frames: Frame<ZeroWindowState>[] = [];
    return {
      frames,
      step: (change: Partial<ZeroWindowState>, ko: string, en: string) => {
        s = { ...s, ...change };
        frames.push({ state: s, caption: say(ko, en) });
      },
      get state() {
        return s;
      },
    };
  }

  const a = run({
    send: 2,
    recv: 1,
    known: 3,
    message: { text: "data" },
    writing: true,
    reading: true,
    timer: null,
  });
  a.step(
    {},
    "쓰는 앱이 왼쪽 탱크에 붓고, TCP 가 오른쪽으로 옮기고, 읽는 앱이 퍼 갑니다.",
    "The writer pours into the left tank, TCP carries it across, the reader scoops it out.",
  );
  a.step(
    { recv: RECV_MAX, known: 0, send: 4, reading: false, message: { text: "window", window: 0 } },
    "읽는 앱이 멈추자 오른쪽 탱크가 꽉 찼습니다. ACK 로 창 0 을 알립니다.",
    "The reader stops, and the right tank fills up. The ACK says: window 0.",
  );
  a.step(
    { send: SEND_MAX, message: null, writing: false },
    "보내지 못하니 왼쪽 탱크도 찹니다. 쓰는 앱의 write 가 그 자리에서 멈춥니다.",
    "Nothing can leave, so the left tank fills too. The writer's write() stops right there.",
  );
  a.step(
    { timer: 0.25 },
    "창이 언제 열릴지는 모릅니다. 그래서 persist 타이머를 켭니다.",
    "The sender cannot know when the window opens. So it starts the persist timer.",
  );
  a.step(
    { message: { text: "probe" } },
    "시간이 되면 창 탐색을 보냅니다. 지금 창이 얼마냐고 묻는 작은 조각입니다.",
    "When the time is up it sends a window probe, a tiny segment that asks for the window.",
  );
  a.step(
    { message: { text: "window", window: 0 }, timer: 0.5 },
    "답은 아직 창 0 입니다. 다음 탐색까지는 두 배를 기다립니다. 0.5초, 1초, 2초.",
    "The answer is still 0. The wait before the next probe doubles: 0.5 s, 1 s, 2 s.",
  );
  a.step(
    { recv: 0, known: 4, reading: true, message: { text: "window", window: 4 }, timer: null },
    "앱이 다시 읽어 오른쪽이 비었습니다. 창 4 를 알리니 타이머를 끕니다.",
    "The reader is back and the right tank is empty. Window 4 arrives, the timer stops.",
  );
  a.step(
    { send: 4, recv: 2, known: 2, writing: true, message: { text: "data" } },
    "자료가 다시 흐르고 write 도 풀립니다. 잃은 바이트는 하나도 없습니다.",
    "Data flows again and write() continues. Not one byte was lost.",
  );

  const b = run({
    send: SEND_MAX,
    recv: RECV_MAX,
    known: 0,
    message: null,
    writing: false,
    reading: false,
    timer: null,
  });
  b.step({}, "양쪽 탱크가 찼고 창은 0 입니다.", "Both tanks are full and the window is 0.");
  b.step(
    { recv: 0, reading: true, message: { text: "window", window: 4 } },
    "앱이 다 읽자 창 4 를 알리는 ACK 를 보냅니다. 자료가 없는 ACK 입니다.",
    "The app reads everything, so an ACK with window 4 goes out. It carries no data.",
  );
  b.step(
    { message: { text: "window", window: 4, lost: true } },
    "그 ACK 를 길에서 잃었습니다. 자료 없는 ACK 는 다시 보내 주지 않습니다.",
    "That ACK is lost on the way. An ACK without data is never sent again.",
  );
  b.step(
    { message: null, reading: false },
    "왼쪽은 창을, 오른쪽은 자료를 기다립니다. 이대로면 영원히 멈춥니다.",
    "The left waits for a window, the right waits for data. Like this they wait forever.",
  );
  b.step(
    { timer: 0.25, message: { text: "probe" } },
    "persist 타이머가 이 매듭을 풉니다. 시간이 되자 탐색을 보냅니다.",
    "The persist timer cuts the knot. When it runs out, a probe goes out.",
  );
  b.step(
    { message: { text: "window", window: 4 }, known: 4, timer: null },
    "탐색에는 반드시 답해야 합니다. 그 답에 창 4 가 적혀 옵니다.",
    "A probe must be answered, and the answer carries window 4.",
  );
  b.step(
    { send: 4, recv: 2, known: 2, reading: true, writing: true, message: { text: "data" } },
    "다시 흐릅니다. 알림 하나를 잃어도 연결이 굳지 않는 까닭입니다.",
    "Data flows again. This is why one lost announcement cannot freeze a connection.",
  );

  return [
    { label: say("창 0", "Window 0"), frames: a.frames },
    { label: say("알림을 잃으면", "Lost update"), frames: b.frames },
  ];
}

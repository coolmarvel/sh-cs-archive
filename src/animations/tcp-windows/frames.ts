// 흐름 제어와 혼잡 제어 (NET-014). 같은 여덟 조각을 두 길로 보낸다: 받는 버퍼가 좁은 길, 라우터의 줄이 좁은 길.
// 보내는 양은 언제나 min(받는 창, 혼잡 창) 이다(RFC 5681 2절). 자바로 치면 크기가 정해진 ArrayBlockingQueue 둘이 줄지어 있다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const PIECES = 8;
/** 좁은 곳의 칸 수. 첫 장면은 받는 버퍼, 둘째 장면은 라우터의 줄 */
export const SLOTS = 4;

/** 보낼 차례, 좁은 곳의 칸, 도착(앱이 가져감), 넘쳐서 버려짐 */
export type Place = "send" | "middle" | "done" | "lost";

export interface TcpWindowsState {
  kind: "receiver" | "road";
  /** 조각 1 ~ 8 이 있는 곳 */
  at: readonly Place[];
  /** 조각마다 잃은 횟수. 잃은 조각과 그 사본은 다른 물건이다 */
  copy: readonly number[];
  /** 보내는 쪽이 아는 받는 창. 아직 모르면 null */
  rwnd: number | null;
  /** 보내는 쪽이 스스로 정한 혼잡 창. 아직 없으면 null */
  cwnd: number | null;
  /** 이번 단계에 새로 정해지거나 알려진 창, 또는 둘을 견준다 */
  look: "rwnd" | "cwnd" | "min" | null;
}

const list = (s: TcpWindowsState, place: Place) =>
  s.at.flatMap((p, i) => (p === place ? [i + 1] : [])).join(", ") || "none";

export function describe(s: TcpWindowsState): string {
  return [
    `to send ${list(s, "send")}`,
    `${s.kind === "receiver" ? "receive buffer" : "router queue"} ${list(s, "middle")}`,
    `arrived ${list(s, "done")}`,
    `lost ${list(s, "lost")}`,
    `rwnd ${s.rwnd ?? "-"}`,
    `cwnd ${s.cwnd ?? "-"}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<TcpWindowsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  function world(kind: TcpWindowsState["kind"]) {
    const at: Place[] = Array.from({ length: PIECES }, () => "send");
    const copy = Array.from({ length: PIECES }, () => 0);
    let rwnd: number | null = null;
    let cwnd: number | null = null;
    const frames: Frame<TcpWindowsState>[] = [];
    const free = () => SLOTS - at.filter((p) => p === "middle").length;
    return {
      frames,
      free,
      set: (w: { rwnd?: number; cwnd?: number }) => {
        rwnd = w.rwnd ?? rwnd;
        cwnd = w.cwnd ?? cwnd;
      },
      /** 앞 번호부터 n 개를 보낸다. 빈칸이 없으면 버려진다 */
      send: (n: number) => {
        for (let i = 0; i < PIECES && n > 0; i++) {
          if (at[i] !== "send") continue;
          at[i] = free() > 0 ? "middle" : "lost";
          n--;
        }
      },
      /** 칸에 든 조각 n 개가 앞 번호부터 도착한다 */
      take: (n: number) => {
        for (let i = 0; i < PIECES && n > 0; i++) {
          if (at[i] !== "middle") continue;
          at[i] = "done";
          n--;
        }
      },
      /** 잃은 조각은 보내는 쪽이 남겨 둔 사본으로 되돌아온다 */
      restore: () =>
        at.forEach((p, i) => {
          if (p !== "lost") return;
          at[i] = "send";
          copy[i]++;
        }),
      limit: () => Math.min(rwnd ?? Infinity, cwnd ?? Infinity),
      snap: (look: TcpWindowsState["look"], ko: string, en: string) =>
        frames.push({
          state: { kind, at: [...at], copy: [...copy], rwnd, cwnd, look },
          caption: say(ko, en),
        }),
    };
  }

  const r = world("receiver");
  r.snap(
    null,
    "보낼 조각은 여덟, 받는 버퍼는 네 칸입니다. 다 보내면 넷은 버려집니다.",
    "Eight pieces to send, four places in the receive buffer. Send all, and four are dropped.",
  );
  r.set({ rwnd: r.free() });
  r.snap(
    "rwnd",
    "그래서 받는 쪽이 빈칸 수를 먼저 알려 줍니다. 이 수가 받는 창입니다.",
    "So the receiver says first how many places are free. That number is the receive window.",
  );
  r.send(r.limit());
  r.set({ rwnd: r.free() });
  r.snap(
    null,
    "보내는 쪽은 넷만 보내고 멈춥니다. 버퍼가 꽉 차 창은 0 입니다.",
    "The sender sends four and stops. The buffer is full, so the window is 0.",
  );
  r.take(2);
  r.set({ rwnd: r.free() });
  r.snap(
    "rwnd",
    "받는 앱이 둘을 읽습니다. 빈칸이 둘 생기자 창 2 를 알립니다.",
    "The receiving app reads two. Two places are free again, so the window is 2.",
  );
  r.send(r.limit());
  r.set({ rwnd: r.free() });
  r.snap(
    null,
    "둘을 더 보냅니다. 빈칸만큼만 오니 넘칠 일이 없습니다.",
    "Two more go out. Only as many come as there is room, so nothing overflows.",
  );
  r.take(4);
  r.set({ rwnd: r.free() });
  r.send(r.limit());
  r.set({ rwnd: r.free() });
  r.snap(
    null,
    "앱이 읽는 만큼만 나머지도 옵니다. 받는 쪽을 지키는 흐름 제어입니다.",
    "The rest comes only as fast as the app reads. This is flow control: it protects the receiver.",
  );

  const n = world("road");
  n.set({ rwnd: PIECES });
  n.snap(
    "rwnd",
    "이번에는 받는 쪽이 넉넉해 받는 창이 8 입니다. 그런데 길이 좁습니다.",
    "This time the receiver has plenty of room: its window is 8. But the road is narrow.",
  );
  n.send(n.limit());
  n.snap(
    null,
    "여덟을 한꺼번에 보내자 라우터의 줄 네 칸이 넘칩니다. 넷을 잃었습니다.",
    "All eight go out at once. The router's queue has four places, so four are lost.",
  );
  n.take(SLOTS);
  n.restore();
  n.snap(
    null,
    "줄에 선 넷은 도착했습니다. 받는 쪽은 길이 좁은 줄 몰라 창이 여전히 8 입니다.",
    "The four in the queue arrived. The receiver cannot see the road, so its window stays 8.",
  );
  n.set({ cwnd: SLOTS });
  n.snap(
    "cwnd",
    "보내는 쪽이 손실을 보고 스스로 한도를 정합니다. 혼잡 창 4 입니다.",
    "The sender noticed the loss and sets a limit of its own: a congestion window of 4.",
  );
  n.send(n.limit());
  n.snap(
    "min",
    "보내는 양은 두 창 가운데 작은 쪽입니다. 남은 넷이 줄에 꼭 맞습니다.",
    "It sends the smaller of the two windows. The remaining four just fit the queue.",
  );
  n.take(SLOTS);
  n.snap(
    null,
    "이번에는 하나도 잃지 않았습니다. 길을 지키는 혼잡 제어입니다.",
    "This time nothing is lost. This is congestion control: it protects the road.",
  );

  return [
    { label: say("받는 쪽이 좁다", "Small buffer"), frames: r.frames },
    { label: say("길이 좁다", "Narrow road"), frames: n.frames },
  ];
}

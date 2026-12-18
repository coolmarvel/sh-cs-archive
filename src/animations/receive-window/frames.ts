// 받는 창 (NET-014). 번호가 매겨진 바이트 줄 위로 틀이 미끄러진다: 왼쪽 끝은 ACK 번호, 오른쪽 끝은 ACK 번호 + 창.
// 창은 받는 버퍼의 빈자리이고(RFC 9293 3.8.6), 오른쪽 끝은 뒤로 물러나지 않는다(SHLD-14).
// 자바로 치면 rcvNxt, capacity, unread 세 필드를 가진 ReceiveBuffer 객체 하나를 돌린다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 조각 하나의 바이트 수 (설명을 위한 값) */
export const SEG = 1000;
export const SEGMENTS = 9;
/** 받는 버퍼의 칸 수 */
export const CAPACITY = 4;

export interface ReceiveWindowState {
  /** 다음에 받을 바이트 번호 = ACK 번호 */
  ack: number;
  /** 알린 창 (바이트) */
  window: number;
  /** 버퍼에서 앱을 기다리는 조각들 (0부터) */
  buffer: readonly number[];
  /** 앱이 가져간 조각 수 */
  read: number;
  /** 이번 단계에 움직인 틀의 끝 */
  moved: "left" | "right" | "both" | null;
  /** 바이트 줄만, 틀까지, 틀의 두 끝에 이름까지 */
  view: "bytes" | "frame" | "edges";
}

/** 조각 i 의 첫 바이트 번호 */
export const first = (i: number) => i * SEG + 1;

export function describe(s: ReceiveWindowState): string {
  return [
    `ACK ${s.ack}`,
    `window ${s.window}`,
    `may send ${s.window ? `${s.ack} to ${s.ack + s.window - 1}` : "nothing"}`,
    `buffer ${s.buffer.map(first).join(", ") || "empty"}`,
    `app read ${s.read * SEG} bytes`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ReceiveWindowState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<ReceiveWindowState>[] = [];
  let next = 0; // 다음에 받을 조각
  let read = 0;
  let buffer: number[] = [];
  let before = { ack: 1, right: 1 + CAPACITY * SEG };
  const window = () => (CAPACITY - buffer.length) * SEG;

  /** 틀 안에 있는 조각 n 개가 차례로 도착한다 */
  const arrive = (n: number) => {
    for (let i = 0; i < n && buffer.length < CAPACITY; i++) buffer.push(next++);
  };
  const take = (n: number) => {
    read += n;
    buffer = buffer.slice(n);
  };
  const snap = (ko: string, en: string, view: ReceiveWindowState["view"] = "frame") => {
    const ack = first(next);
    const right = ack + window();
    const left = ack !== before.ack;
    frames.push({
      state: {
        ack,
        window: window(),
        buffer: [...buffer],
        read,
        view,
        moved:
          left && right !== before.right
            ? "both"
            : left
              ? "left"
              : right !== before.right
                ? "right"
                : null,
      },
      caption: say(ko, en),
    });
    before = { ack, right };
  };

  snap(
    "보낼 바이트를 1000 개씩 묶었습니다. 블록의 수는 첫 바이트의 번호입니다.",
    "The bytes to send, in blocks of 1000. The number on a block is its first byte.",
    "bytes",
  );
  snap(
    "받는 버퍼 네 칸, 4000 바이트가 비었습니다. 틀 안의 1 ~ 4000 만 보낼 수 있습니다.",
    "The receive buffer has 4000 bytes free. Only bytes 1 to 4000, inside the frame, may go.",
  );
  arrive(2);
  snap(
    "둘이 도착했습니다. ACK 2001 이 왼쪽 끝을 밀고, 남은 빈자리 2000 이 새 창입니다.",
    "Two arrived. ACK 2001 moves the left edge, and the 2000 bytes still free are the window.",
  );
  take(1);
  snap(
    "앱이 하나를 읽어 빈자리가 3000 이 됩니다. 이번에는 오른쪽 끝이 움직입니다.",
    "The app reads one block, so 3000 bytes are free. This time the right edge moves.",
  );
  arrive(3);
  snap(
    "틀 안의 셋을 다 보냈습니다. 버퍼가 꽉 차 창은 0, 틀이 닫힙니다.",
    "All three blocks in the frame are sent. The buffer is full: window 0, the frame is closed.",
  );
  take(4);
  snap(
    "앱이 넷을 모두 읽었습니다. 창이 다시 4000 이 되어 틀이 5001 부터 열립니다.",
    "The app reads all four. The window is 4000 again, and the frame opens at 5001.",
  );
  snap(
    "왼쪽 끝은 도착이, 오른쪽 끝은 앱의 읽기가 밉니다. 이것이 슬라이딩 윈도우입니다.",
    "Arrivals push the left edge, the app's reads push the right one. This is the sliding window.",
    "edges",
  );
  return [{ label: say("받는 창", "Receive window"), frames }];
}

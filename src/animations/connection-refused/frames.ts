// 연결이 안 될 때 (NET-001): RST 로 바로 거절당하는 경우와 아무 답이 없어 SYN 을 되풀이하는 경우.
// 되풀이하는 때는 커널 문서(ip-sysctl)의 두 기본값 tcp_syn_retries 6, tcp_syn_linear_timeouts 4 로 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import { Endpoint } from "@/lib/tcp-endpoint";
import type { Frame } from "@/lib/player/player";

/** SYN 을 보낸 뒤 기다린 시간들(초). 마지막은 다시 보내지 않고 포기할 때까지다 */
export function waits(retries = 6, linear = 4): number[] {
  const list = Array<number>(linear).fill(1);
  for (let i = 0; i <= retries; i++) list.push(2 ** i);
  return list;
}

export interface RefusedState {
  kind: "refused" | "silent";
  /** 지난 시간(초). 아직 보내지 않았으면 null */
  elapsed: number | null;
  /** 이미 지나간 기다림. 같은 길이가 이어지면 한 벽돌로 묶는다 */
  bricks: { seconds: number; times: number }[];
  packet: { flags: "SYN" | "RST"; lost: boolean } | null;
  /** 이 단계까지 보낸 SYN 의 수 */
  sent: number;
  verdict: "refused" | "timeout" | null;
}

export function describe(s: RefusedState): string {
  const p = s.packet;
  return `${s.kind} | ${s.elapsed === null ? "not started" : `${s.elapsed} s`} | SYN sent ${s.sent}${p ? ` | ${p.flags}${p.lost ? " dropped" : " delivered"}` : ""}${s.verdict ? ` | ${s.verdict}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<RefusedState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const refused: Frame<RefusedState>[] = [];
  const base: RefusedState = {
    kind: "refused",
    elapsed: null,
    bricks: [],
    packet: null,
    sent: 0,
    verdict: null,
  };
  const client = new Endpoint(1000);
  const nobody = new Endpoint(0); // 듣는 앱이 없는 포트: 기록도 LISTEN 도 없다
  refused.push({
    state: base,
    caption: say(
      "서버는 켜져 있지만, 81번 포트를 연 앱이 없습니다.",
      "The server is up, but no app is listening on port 81.",
    ),
  });
  const rst = nobody.receive(client.connect())!;
  refused.push({
    state: { ...base, elapsed: 0, sent: 1, packet: { flags: "SYN", lost: false } },
    caption: say(
      "연결을 청하는 SYN 을 81번으로 보냅니다. 아래 줄은 기다린 시간입니다.",
      "The client sends a SYN, asking to connect to port 81. Below is the time waited.",
    ),
  });
  refused.push({
    state: {
      ...base,
      elapsed: 0,
      sent: 1,
      packet: { flags: rst.flags.includes("RST") ? "RST" : "SYN", lost: false },
    },
    caption: say(
      "받을 앱이 없으니 서버의 TCP 가 곧바로 RST 로 답합니다. 거절입니다.",
      "With no app to take it, the server's TCP answers at once with RST: refused.",
    ),
  });
  client.receive(rst);
  refused.push({
    state: { ...base, elapsed: 0, sent: 1, verdict: client.state === "CLOSED" ? "refused" : null },
    caption: say(
      "거절도 답이라 더 기다릴 까닭이 없습니다. connect 는 0초 만에 실패합니다.",
      "A refusal is an answer, so there is nothing to wait for. connect fails in 0 seconds.",
    ),
  });

  const silent: Frame<RefusedState>[] = [];
  const all = waits();
  let used = 0;
  const bricks: RefusedState["bricks"] = [];
  let elapsed = 0;
  /** n 번의 기다림을 지난다. 포기할 때를 빼면 그때마다 SYN 을 다시 보낸다 */
  const wait = (n: number) => {
    for (const seconds of all.slice(used, used + n)) {
      const last = bricks.at(-1);
      if (last?.seconds === seconds) bricks[bricks.length - 1] = { seconds, times: last.times + 1 };
      else bricks.push({ seconds, times: 1 });
      elapsed += seconds;
    }
    used += n;
  };
  const push = (ko: string, en: string, verdict: RefusedState["verdict"] = null) => {
    const over = used === all.length;
    silent.push({
      state: {
        kind: "silent",
        elapsed,
        bricks: bricks.map((b) => ({ ...b })),
        packet: over ? null : { flags: "SYN", lost: true },
        sent: over ? used : used + 1,
        verdict,
      },
      caption: say(ko, en),
    });
  };
  silent.push({
    state: { ...base, kind: "silent" },
    caption: say(
      "이번에는 서버 앞에 방화벽이 있습니다. 모르는 SYN 을 조용히 버립니다.",
      "This time a firewall stands in front. It drops unknown SYNs without a word.",
    ),
  });
  push(
    "SYN 이 사라졌습니다. 클라이언트는 그 사실을 모른 채 답을 기다립니다.",
    "The SYN is gone. The client does not know that, and waits for an answer.",
  );
  wait(5);
  push(
    "길에서 잃었을지 모르니 다시 보냅니다. 리눅스는 1초마다 다섯 번입니다.",
    "It may have been lost, so it tries again. Linux tries five times, a second apart.",
  );
  wait(1);
  push(
    "길이 막혔을지 모르니 이제 기다림을 두 배씩 늘립니다. 먼저 2초입니다.",
    "The road may be crowded, so each wait now doubles. First, 2 seconds.",
  );
  wait(2);
  push(
    "4초, 8초를 기다렸다 다시 보냅니다. 벽돌의 길이가 기다린 시간입니다.",
    "It waits 4 seconds, then 8, trying after each. A brick's length is the time waited.",
  );
  wait(2);
  push(
    "16초, 32초. 67초째에 보내는 이것이 마지막 SYN 입니다.",
    "16 seconds, 32 seconds. The SYN at 67 seconds is the last one.",
  );
  wait(1);
  push(
    "마지막으로 64초를 기다립니다. 벽돌을 모두 더하면 131초입니다.",
    "One last wait, 64 seconds. All the bricks together make 131.",
  );
  push(
    "끝내 답이 없어 포기합니다. 거절은 0초, 침묵은 2분이 넘게 걸렸습니다.",
    "Still nothing, so it gives up. The refusal took 0 seconds, the silence over 2 minutes.",
    "timeout",
  );

  return [
    { label: say("바로 거절", "Refused at once"), frames: refused },
    { label: say("아무 답 없음", "No answer"), frames: silent },
  ];
}

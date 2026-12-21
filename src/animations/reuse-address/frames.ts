// SO_REUSEADDR: 다시 켜기 (NET-013). 꺼진 서버의 연결이 TIME-WAIT 로 남아 8080번을 잡고 있을 때,
// 옛 소켓과 새 소켓이 모두 SO_REUSEADDR 를 켰으면 bind 가 그 연결을 건너뛴다. 듣는 소켓은 건너뛰지 않는다.
// 켜는 일은 bind 앞에 setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, 1) 을 부르는 것이다. 결과는 리눅스 6.18 에서 C 로 본 실험과 같다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const TIME_WAIT_SECONDS = 60;

export interface Holder {
  kind: "listen" | "established" | "time-wait";
  reuse: boolean;
}
/** 커널의 검사: 둘 다 켰고 상대가 듣는 중이 아니면 부딪치지 않는다 (inet_bind_conflict) */
export const conflicts = (holder: Holder, reuse: boolean) =>
  !(holder.reuse && reuse && holder.kind !== "listen");
export const canBind = (holders: readonly Holder[], reuse: boolean) =>
  !holders.some((h) => conflicts(h, reuse));

export interface ReuseAddressState {
  /** 두 서버의 SO_REUSEADDR */
  opt: { old: boolean; fresh: boolean };
  oldOn: boolean;
  /** 8080번을 잡고 있는 옛 듣는 소켓과 연결 */
  listen: Holder | null;
  conn: Holder | null;
  /** 새 서버의 bind. null 이면 아직 안 했다 */
  bind: boolean | null;
  waited: number | null;
  now: "opt" | "listen" | "conn" | "bind" | null;
}

export function describe(s: ReuseAddressState): string {
  return [
    `SO_REUSEADDR old ${s.opt.old ? "on" : "off"} new ${s.opt.fresh ? "on" : "off"}`,
    ...(s.listen ? ["old server listening"] : []),
    ...(s.conn ? [s.conn.kind] : []),
    ...(s.waited !== null ? [`${s.waited}s`] : []),
    ...(s.bind === null ? [] : [s.bind ? "new server bound" : "Address already in use"]),
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<ReuseAddressState>[] {
  const ko = locale === "ko";
  const start = (old: boolean, fresh: boolean): ReuseAddressState => ({
    opt: { old, fresh },
    oldOn: true,
    listen: { kind: "listen", reuse: old },
    conn: { kind: "established", reuse: old },
    bind: null,
    waited: null,
    now: null,
  });
  const tape = (first: ReuseAddressState) => {
    const frames: Frame<ReuseAddressState>[] = [];
    let s = first;
    return {
      frames,
      push(next: Partial<ReuseAddressState>, k: string, e: string) {
        s = { ...s, now: null, ...next };
        frames.push({ state: s, caption: ko ? k : e });
      },
      bind(k: string, e: string) {
        const holders = [s.listen, s.conn].filter((h) => h !== null);
        this.push({ bind: canBind(holders, s.opt.fresh), now: "bind" }, k, e);
      },
    };
  };
  const wait = (reuse: boolean): Holder => ({ kind: "time-wait", reuse });

  const off = tape(start(false, false));
  off.push(
    {},
    "서버가 8080번에서 듣고 있고 손님 하나와 통신합니다. SO_REUSEADDR 는 꺼 두었습니다.",
    "A server listens on port 8080 and is talking to one guest. SO_REUSEADDR is off.",
  );
  off.push(
    { oldOn: false, listen: null, conn: wait(false), waited: 0, now: "conn" },
    "서버를 끄면 듣는 소켓은 사라지지만, 먼저 닫은 연결은 TIME-WAIT 로 60초 남습니다.",
    "Stop it: the listening socket is gone, but the connection it closed stays 60 s in TIME-WAIT.",
  );
  off.bind(
    "바로 다시 켜면 실패합니다. 남은 연결이 아직 8080번을 쓰는 것으로 치기 때문입니다.",
    "Restarting right away fails: the leftover connection still counts as using port 8080.",
  );
  off.push(
    { conn: null, waited: TIME_WAIT_SECONDS, bind: null, now: "conn" },
    "60초가 지나면 TIME-WAIT 가 끝나 연결이 사라집니다.",
    "After 60 seconds TIME-WAIT is over, and the connection is gone.",
  );
  off.bind(
    "이제 새 서버가 8080번에 들어갑니다. 1분을 기다린 셈입니다.",
    "Now the new server gets port 8080, after a minute of waiting.",
  );

  const on = tape(start(true, true));
  on.push(
    { now: "opt" },
    "두 서버가 SO_REUSEADDR 를 켰습니다. TIME-WAIT 는 건너뛰어도 좋다는 설정입니다.",
    "Both servers turn on SO_REUSEADDR, an option that says TIME-WAIT may be skipped.",
  );
  on.push(
    { oldOn: false, listen: null, conn: wait(true), waited: 0, now: "conn" },
    "서버를 끕니다. 남은 연결은 옛 서버의 설정을 물려받아 켜져 있습니다.",
    "The server stops. The leftover connection has inherited the setting: on.",
  );
  on.bind(
    "새 서버도 켰으니 기다리지 않고 들어갑니다.",
    "The new server has it on too, so it gets in without waiting.",
  );
  on.push(
    { conn: null, waited: TIME_WAIT_SECONDS, now: "conn" },
    "TIME-WAIT 는 제 시간이 지나 혼자 사라집니다. 새 서버는 내내 듣고 있습니다.",
    "TIME-WAIT runs out on its own. The new server has been listening all along.",
  );

  const no = tape(start(false, true));
  no.push(
    { now: "opt" },
    "이번에는 새 서버만 켭니다. 옛 서버는 끈 채로 열었습니다.",
    "This time only the new server has it on. The old one was opened with it off.",
  );
  no.push(
    { oldOn: false, listen: null, conn: wait(false), waited: 0, now: "conn" },
    "그래서 옛 서버가 남긴 연결도 꺼져 있습니다.",
    "So the connection it leaves behind has it off as well.",
  );
  no.bind(
    "실패합니다. 옛 소켓과 새 소켓이 모두 켜야 통합니다.",
    "It fails. It works only if both the old and the new socket have it on.",
  );
  no.push(
    {
      opt: { old: true, fresh: true },
      oldOn: true,
      listen: { kind: "listen", reuse: true },
      conn: { kind: "established", reuse: true },
      bind: null,
      waited: null,
      now: "opt",
    },
    "둘 다 켰더라도 옛 서버가 아직 듣는 중이라면 어떨까요?",
    "And if both have it on, but the old server is still listening?",
  );
  no.bind(
    "역시 실패합니다. 듣는 중인 자리를 나눠 쓰는 옵션이 아닙니다.",
    "It fails as well. The option does not let two servers share a port.",
  );

  return [
    { label: ko ? "끈 채로" : "Off", frames: off.frames },
    { label: ko ? "둘 다 켬" : "Both on", frames: on.frames },
    { label: ko ? "안 되는 경우" : "When it fails", frames: no.frames },
  ];
}

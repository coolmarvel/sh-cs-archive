// 바이트 흐름과 메시지 (NET-003). TCP 는 바이트가 줄 선 관 하나, UDP 는 봉투가 줄 선 길이다.
// 자바로 치면 앞엣것은 InputStream, 뒤엣것은 BlockingQueue<byte[]> 다. 둘을 실제로 쓰고 읽으며 단계를 만든다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const WRITES = ["HEL", "LO"] as const;
export const WORD = WRITES.join("");

/** 경계를 남기지 않는 바이트 흐름 */
export class Stream {
  private bytes: string[] = [];
  write(data: readonly string[]) {
    this.bytes.push(...data);
  }
  /** 많아야 max 바이트. 몇 번에 나눠 썼는지는 알 길이 없다 */
  read(max: number): string[] {
    return this.bytes.splice(0, max);
  }
}

/** 길이 한 칸을 앞에 붙인다 */
export const frame = (message: string) => [String(message.length), ...message];

/** 길이를 읽고 그만큼 읽기를 되풀이한다 */
export function unframe(stream: Stream): string[] {
  const out: string[] = [];
  for (;;) {
    const [length] = stream.read(1);
    if (length === undefined) return out;
    out.push(stream.read(Number(length)).join(""));
  }
}

export interface CompareState {
  kind: "compare";
  /** 몇 번째 쓰기까지 했는가 */
  writes: number;
  /** TCP 앱의 읽기마다 돌아온 글자 */
  tcp: readonly string[];
  /** UDP 앱이 받은 메시지 */
  udp: readonly string[];
  /** 둘을 견주어 보는 마지막 단계 */
  done: boolean;
}
export interface FramedState {
  kind: "framed";
  stage: "plain" | "tagged" | "pipe";
  /** 관에서 꺼낸 칸 수. 전체는 3 H E L 2 L O 일곱 칸 */
  taken: number;
}
export type StreamState = CompareState | FramedState;

/** 길이까지 붙인 전체 칸 */
export const TAGGED = WRITES.flatMap((m, message) =>
  frame(m).map((text, i) => ({ text, message, length: i === 0 })),
);

export function describe(s: StreamState): string {
  if (s.kind === "compare")
    return [
      `writes ${s.writes}`,
      `TCP reads ${s.tcp.join(" + ") || "none"}`,
      `UDP receives ${s.udp.join(" + ") || "none"}`,
      ...(s.done ? ["TCP keeps order only, UDP keeps each message whole"] : []),
    ].join(" | ");
  const taken = TAGGED.slice(0, s.taken);
  const messages = WRITES.map((_, m) =>
    taken
      .filter((c) => c.message === m && !c.length)
      .map((c) => c.text)
      .join(""),
  ).filter(Boolean);
  return [
    s.stage === "plain" ? WRITES.join(" , ") : TAGGED.map((c) => c.text).join(" "),
    `read ${taken.map((c) => c.text).join(" ") || "nothing"}`,
    `messages ${messages.join(", ") || "none"}`,
  ].join(" | ");
}

export function scenarios(locale: Locale): Scenario<StreamState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const compare: Frame<StreamState>[] = [];
  let pipe = new Stream();
  const road: string[] = [];
  let writes = 0;
  let tcp: string[] = [];
  const udp: string[] = [];
  const shot = (ko: string, en: string, done = false) =>
    compare.push({
      state: { kind: "compare", writes, tcp: [...tcp], udp: [...udp], done },
      caption: say(ko, en),
    });
  const write = () => {
    const data = WRITES[writes++];
    pipe.write([...data]);
    road.push(data);
  };
  shot(
    "HELLO 를 HEL, LO 로 두 번에 나눠 TCP 와 UDP 로 똑같이 보냅니다.",
    "HELLO goes out in two writes, HEL and LO, the same way over TCP and over UDP.",
  );
  write();
  shot(
    "HEL 을 보냅니다. TCP 는 관 속의 바이트 셋, UDP 는 봉투 하나입니다.",
    "HEL goes out: three bytes inside a pipe for TCP, one envelope for UDP.",
  );
  write();
  shot(
    "LO 가 뒤따릅니다. TCP 에서는 이어 붙고, UDP 에서는 새 봉투입니다.",
    "LO follows. In TCP it joins the line; in UDP it is a new envelope.",
  );
  tcp.push(pipe.read(1024).join(""));
  udp.push(road.shift()!);
  shot(
    "첫 번째 읽기입니다. TCP 는 HELLO 전부, UDP 는 봉투 하나가 나옵니다.",
    "The first read. TCP returns all of HELLO, UDP a single envelope.",
  );
  udp.push(road.shift()!);
  shot(
    "UDP 는 두 번째 읽기에서 LO 가 나옵니다. 보낸 횟수만큼 읽어야 합니다.",
    "UDP needs a second read for LO: it takes as many reads as there were sends.",
  );
  pipe = new Stream();
  for (const w of WRITES) pipe.write([...w]);
  tcp = [pipe.read(2).join(""), pipe.read(1024).join("")];
  shot(
    "TCP 는 HE 와 LLO 로 나뉘어 읽힐 수도 있습니다. 어디서든 끊길 수 있습니다.",
    "TCP may also come out as HE and LLO. The cut can fall anywhere.",
  );
  shot(
    "TCP 는 순서만 지키고 경계는 없습니다. UDP 는 도착한 봉투가 보낸 그대로입니다.",
    "TCP keeps the order but no borders. With UDP, an envelope that arrives is just as it was sent.",
    true,
  );

  const framed: Frame<StreamState>[] = [];
  const step = (stage: FramedState["stage"], taken: number, ko: string, en: string) =>
    framed.push({ state: { kind: "framed", stage, taken }, caption: say(ko, en) });
  step(
    "plain",
    0,
    "메시지 둘을 TCP 로 보내려 합니다. 이대로면 경계가 사라집니다.",
    "Two messages are going over TCP. As they are, the border would vanish.",
  );
  step(
    "tagged",
    0,
    "메시지마다 앞에 길이를 붙입니다. HEL 은 3바이트라 3, LO 는 2바이트라 2입니다.",
    "Put a length in front of each message: HEL is 3 bytes, so 3. LO is 2 bytes, so 2.",
  );
  step(
    "pipe",
    0,
    "TCP 흐름 안에서는 일곱 바이트가 한 줄로 이어집니다. 경계는 보이지 않습니다.",
    "Inside the TCP stream, all seven bytes form a single line. No border is visible.",
  );
  step(
    "pipe",
    1,
    "받는 앱은 길이부터 읽습니다. 3이니 물음표 자리 셋에 글자가 찰 때까지 읽습니다.",
    "The receiving app reads the length first. It is 3, so three places are waiting for letters.",
  );
  step(
    "pipe",
    4,
    "글자 셋을 채워 읽으니 첫 메시지 HEL 이 됩니다.",
    "It reads until all three are in. That is the first message, HEL.",
  );
  step(
    "pipe",
    5,
    "다음 칸은 다시 길이입니다. 이번에는 둘을 기다립니다.",
    "The next box is a length again. This time two letters are due.",
  );
  step(
    "pipe",
    7,
    "보낸 메시지 둘이 그대로 나왔습니다. 경계를 지킨 것은 TCP 가 아니라 앱이 붙인 길이입니다.",
    "Both messages come out as sent. The borders were kept by the app's lengths, not by TCP.",
  );

  return [
    { label: say("TCP 와 UDP", "TCP and UDP"), frames: compare },
    { label: say("길이 붙이기", "Add a length"), frames: framed },
  ];
}

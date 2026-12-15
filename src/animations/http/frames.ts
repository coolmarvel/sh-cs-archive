// HTTP/1.1 응답 읽기 장면 (NET-009). 클라이언트가 한 TCP 연결에서 받은 바이트를 실제로 파싱한다: 시작 줄을 나누고,
// 빈 줄까지 헤더 줄을 이름 표에 넣고, RFC 9112 6.3절의 순서로 본문 길이 규칙을 고른 뒤 본문을 읽는다
// (Content-Length 면 그 바이트 수, chunked 면 16진수 크기 줄과 덩어리). HEAD 와 304 의 응답은 규칙 1 로 본문이 없다.
// 자바로 치면 InputStream 위에서 도는 작은 응답 파서를 한 줄 읽을 때마다 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type HttpScenario = "length" | "chunked" | "nobody";

/** 보낸 요청. extra 는 칩에 함께 적을 헤더 한 줄 (조건부 GET 의 If-None-Match) */
export interface SentRequest {
  method: "GET" | "HEAD";
  target: string;
  extra: string | null;
}

/**
 * 받은 바이트의 한 조각. 헤더 부분은 줄 하나, 본문은 덩어리 하나.
 * text 는 줄 끝 바이트를 뺀 글자, eol 은 뒤에 붙은 줄 끝 표시들 (본문 안의 LF, 줄 끝 CRLF)
 */
export type SegmentKind = "status" | "field" | "blank" | "body" | "size" | "data" | "last" | "end";
export interface Segment {
  kind: SegmentKind;
  text: string;
  eol: readonly ("LF" | "CRLF")[];
  offset: number;
  bytes: number;
  /** 몇 번째 응답의 조각인가 (0 부터) */
  msg: number;
}

export type Phase = "wait" | "start" | "fields" | "body" | "done";
/** RFC 9112 6.3절의 규칙 번호 가운데 장면이 쓰는 것. 1 = HEAD 또는 304 응답, 4 = chunked, 6 = Content-Length */
export type BodyRule = 1 | 4 | 6;

export interface StatusLine {
  version: string;
  code: number;
  reason: string;
}

export interface HttpState {
  scenario: HttpScenario;
  requests: readonly SentRequest[];
  /** 지금 읽는 응답이 답하는 요청 (응답 번호와 같다) */
  current: number;
  segments: readonly Segment[];
  /** 방금 읽은 조각의 번호, 시작 전 -1 */
  cursor: number;
  phase: Phase;
  status: StatusLine | null;
  fields: readonly { name: string; value: string }[];
  rule: BodyRule | null;
  /** 규칙이 정한 본문 길이. chunked 는 아직 모르므로 null */
  expected: number | null;
  /** 지금 덩어리의 크기 (chunked), 아니면 null */
  chunk: number | null;
  /** 지금까지 읽은 본문 바이트 */
  read: number;
  /** 지금까지 읽은 본문 (LF 포함) */
  body: string;
  /** 본문을 저장해 둔 사본에서 가져왔는가 (304) */
  fromCache: boolean;
  /** 응답을 다 읽은 뒤 연결을 이어 가는가. 아직 모르면 null */
  keepAlive: boolean | null;
  /** 이번 단계에 바뀐 칸 */
  changed: readonly string[];
}

const CRLF = "\r\n";
const ETAG = '"6b21362d-c"';
const HELLO = "hello, http\n";
const BYE = "bye, chunked\n";

interface ScenarioData {
  requests: SentRequest[];
  raw: string;
  /** 304 에 쓸 저장된 본문 */
  stored: string | null;
}

const hex = (n: number) => n.toString(16);

export const SCENARIOS: Record<HttpScenario, ScenarioData> = {
  length: {
    requests: [{ method: "GET", target: "/hello.txt", extra: null }],
    raw:
      "HTTP/1.1 200 OK" +
      CRLF +
      "Content-Type: text/plain" +
      CRLF +
      `Content-Length: ${HELLO.length}` +
      CRLF +
      `ETag: ${ETAG}` +
      CRLF +
      CRLF +
      HELLO,
    stored: null,
  },
  chunked: {
    requests: [{ method: "GET", target: "/hello.txt", extra: null }],
    raw:
      "HTTP/1.1 200 OK" +
      CRLF +
      "Content-Type: text/plain" +
      CRLF +
      "Transfer-Encoding: chunked" +
      CRLF +
      CRLF +
      hex(HELLO.length) +
      CRLF +
      HELLO +
      CRLF +
      hex(BYE.length) +
      CRLF +
      BYE +
      CRLF +
      "0" +
      CRLF +
      CRLF,
    stored: null,
  },
  nobody: {
    requests: [
      { method: "HEAD", target: "/hello.txt", extra: null },
      { method: "GET", target: "/hello.txt", extra: `If-None-Match: ${ETAG}` },
    ],
    raw:
      "HTTP/1.1 200 OK" +
      CRLF +
      `Content-Length: ${HELLO.length}` +
      CRLF +
      `ETag: ${ETAG}` +
      CRLF +
      CRLF +
      "HTTP/1.1 304 Not Modified" +
      CRLF +
      `ETag: ${ETAG}` +
      CRLF +
      CRLF,
    stored: HELLO,
  },
};

export const CLASS_NAME: Record<Locale, Record<number, string>> = {
  ko: { 1: "정보", 2: "성공", 3: "리다이렉트", 4: "클라이언트 오류", 5: "서버 오류" },
  en: {
    1: "informational",
    2: "successful",
    3: "redirection",
    4: "client error",
    5: "server error",
  },
};

export const reqText = (r: SentRequest) => `${r.method} ${r.target}`;
/** 본문을 한 줄 글자로: LF 는 표시 낱말로 */
export const bodyText = (s: string) => s.replace(/\n/g, " LF ").trim();

/** 받은 바이트를 조각으로 자른다. 단계 하나가 조각 하나다 */
function cut(data: ScenarioData): Segment[] {
  const { raw, requests } = data;
  const segs: Segment[] = [];
  let pos = 0;
  let msg = 0;
  const line = (kind: SegmentKind): string => {
    const end = raw.indexOf(CRLF, pos);
    if (end < 0) throw new Error(`no CRLF after ${pos}`);
    const text = raw.slice(pos, end);
    segs.push({ kind, text, eol: ["CRLF"], offset: pos, bytes: end + 2 - pos, msg });
    pos = end + 2;
    return text;
  };
  const take = (kind: SegmentKind, n: number, crlfAfter: boolean): string => {
    const text = raw.slice(pos, pos + n);
    if (text.length !== n) throw new Error(`short body at ${pos}`);
    const bytes = n + (crlfAfter ? 2 : 0);
    if (crlfAfter && raw.slice(pos + n, pos + n + 2) !== CRLF)
      throw new Error(`no CRLF after data ${pos}`);
    const eol: ("LF" | "CRLF")[] = [];
    if (text.endsWith("\n")) eol.push("LF");
    if (crlfAfter) eol.push("CRLF");
    segs.push({ kind, text: text.replace(/\n$/, ""), eol, offset: pos, bytes, msg });
    pos += bytes;
    return text;
  };
  while (pos < raw.length) {
    const status = line("status");
    const code = Number(status.split(" ")[1]);
    const fields = new Map<string, string>();
    for (;;) {
      if (raw.startsWith(CRLF, pos)) {
        line("blank");
        break;
      }
      const f = line("field");
      const colon = f.indexOf(":");
      fields.set(f.slice(0, colon).toLowerCase(), f.slice(colon + 1).trim());
    }
    const rule = bodyRule(requests[msg], code, fields);
    if (rule === 6) take("body", Number(fields.get("content-length")), false);
    if (rule === 4) {
      for (;;) {
        const size = parseInt(line("size"), 16);
        if (size === 0) {
          segs[segs.length - 1].kind = "last";
          line("end");
          break;
        }
        take("data", size, true);
      }
    }
    msg += 1;
  }
  return segs;
}

/** RFC 9112 6.3절: 위에서부터 처음 맞는 규칙. 장면에는 1, 4, 6 만 나온다 */
export function bodyRule(
  req: SentRequest,
  code: number,
  fields: ReadonlyMap<string, string>,
): BodyRule {
  if (req.method === "HEAD" || (code >= 100 && code < 200) || code === 204 || code === 304)
    return 1;
  const te = fields.get("transfer-encoding");
  if (te !== undefined && te.split(",").pop()?.trim().toLowerCase() === "chunked") return 4;
  if (fields.has("content-length")) return 6;
  throw new Error("rule outside the scene");
}

const TEXT = {
  ko: {
    wait: (reqs: string) => `보낸 요청: ${reqs}. 같은 연결로 응답 바이트를 기다린다`,
    status: (s: StatusLine, cls: string) =>
      `상태 줄: 버전 ${s.version}, 코드 ${s.code}(${Math.floor(s.code / 100)}xx ${cls}), 이유 문구 ${s.reason}. 프로그램은 코드만 본다`,
    field: (name: string, value: string) =>
      `헤더 줄: 이름 ${name}, 값 ${value}. 이름을 열쇠로 표에 넣는다`,
    blank6: (n: number) =>
      `빈 줄: 헤더 끝. 규칙 6: Content-Length 가 있고 Transfer-Encoding 이 없으니 본문은 ${n}바이트`,
    blank4:
      "빈 줄: 헤더 끝. 규칙 4: Transfer-Encoding 의 마지막이 chunked 라 덩어리를 끝 표시까지 읽는다",
    blankHead: (n: number, eaten: string) =>
      `빈 줄: 헤더 끝. 규칙 1: HEAD 에 대한 응답이라 Content-Length: ${n} 줄이 있어도 본문은 0. ${n}바이트를 더 읽었다면 다음 응답의 ${eaten} 까지 본문으로 삼켰다`,
    blank304: (n: number) =>
      `빈 줄: 헤더 끝. 규칙 1: 304 라 본문 0. 저장해 둔 본문 ${n}바이트를 그대로 쓴다`,
    body: (n: number, keep: boolean) =>
      `본문 ${n}바이트를 읽었다. 남은 바이트 0. ${keep ? "HTTP/1.1 이고 close 가 없어 연결은 이어 간다" : "연결을 닫는다"}`,
    size: (h: string, n: number) =>
      `크기 줄 ${h}: 16진수 ${h} = ${n}, 이어지는 덩어리는 ${n}바이트`,
    data: (n: number, total: number) => `덩어리 ${n}바이트와 뒤의 CRLF. 본문 누계 ${total}바이트`,
    last: "크기 줄 0: 마지막 덩어리. 트레일러가 없으면 빈 줄 하나로 끝난다",
    end: (total: number, chunked: number) =>
      `빈 줄: chunked 끝. 본문 ${total}바이트, 크기 줄과 CRLF 를 합친 chunked 부분 ${chunked}바이트. 연결은 이어 간다`,
  },
  en: {
    wait: (reqs: string) => `Sent: ${reqs}. Waiting for response bytes on the same connection`,
    status: (s: StatusLine, cls: string) =>
      `Status line: version ${s.version}, code ${s.code} (${Math.floor(s.code / 100)}xx ${cls}), reason ${s.reason}. Programs look only at the code`,
    field: (name: string, value: string) =>
      `Header line: name ${name}, value ${value}. It goes into the table keyed by name`,
    blank6: (n: number) =>
      `Empty line: end of headers. Rule 6: Content-Length without Transfer-Encoding, so the body is ${n} bytes`,
    blank4:
      "Empty line: end of headers. Rule 4: Transfer-Encoding ends in chunked, so chunks are read until the end marker",
    blankHead: (n: number, eaten: string) =>
      `Empty line: end of headers. Rule 1: a response to HEAD, so the body is 0 whatever Content-Length ${n} says. Reading ${n} more bytes would have swallowed the next response's ${eaten} as a body`,
    blank304: (n: number) =>
      `Empty line: end of headers. Rule 1: a 304, so the body is 0. The stored ${n}-byte body is used as is`,
    body: (n: number, keep: boolean) =>
      `Read the ${n}-byte body. 0 bytes left. ${keep ? "HTTP/1.1 without close, so the connection stays open" : "The connection closes"}`,
    size: (h: string, n: number) =>
      `Size line ${h}: hexadecimal ${h} = ${n}, so the next chunk is ${n} bytes`,
    data: (n: number, total: number) =>
      `A ${n}-byte chunk and its trailing CRLF. Body so far: ${total} bytes`,
    last: "Size line 0: the last chunk. With no trailers, one empty line ends it",
    end: (total: number, chunked: number) =>
      `Empty line: end of chunked. The body is ${total} bytes; the chunked part with size lines and CRLFs is ${chunked} bytes. The connection stays open`,
  },
};

export const HTTP_TEXT = TEXT;

/** 상태 칸의 열쇠 (changed 에 쓴다) */
function cells(s: Omit<HttpState, "changed">): Map<string, string> {
  const m = new Map<string, string>();
  m.set("req", String(s.current));
  m.set("phase", s.phase);
  m.set("status", s.status ? `${s.status.version} ${s.status.code} ${s.status.reason}` : "");
  s.fields.forEach((f, i) => m.set(`field:${i}`, `${f.name}: ${f.value}`));
  m.set("rule", String(s.rule));
  m.set("expected", String(s.expected));
  m.set("chunk", String(s.chunk));
  m.set("read", String(s.read));
  m.set("conn", String(s.keepAlive));
  return m;
}

export function httpFrames(scenario: HttpScenario, locale: Locale): Frame<HttpState>[] {
  const data = SCENARIOS[scenario];
  const t = TEXT[locale];
  const segs = cut(data);
  const frames: Frame<HttpState>[] = [];
  let prev = new Map<string, string>();

  let st: Omit<HttpState, "changed"> = {
    scenario,
    requests: data.requests,
    current: 0,
    segments: segs,
    cursor: -1,
    phase: "wait",
    status: null,
    fields: [],
    rule: null,
    expected: null,
    chunk: null,
    read: 0,
    body: "",
    fromCache: false,
    keepAlive: null,
  };
  const push = (caption: string) => {
    const now = cells(st);
    const changed =
      frames.length === 0 ? [] : [...now].filter(([k, v]) => prev.get(k) !== v).map(([k]) => k);
    frames.push({ state: { ...st, changed }, caption });
    prev = now;
  };

  push(t.wait(data.requests.map(reqText).join(", ")));

  let fieldMap = new Map<string, string>();
  segs.forEach((seg, i) => {
    st = { ...st, cursor: i };
    const req = data.requests[seg.msg];
    switch (seg.kind) {
      case "status": {
        const [version, code, ...reason] = seg.text.split(" ");
        const status = { version, code: Number(code), reason: reason.join(" ") };
        fieldMap = new Map();
        st = {
          ...st,
          current: seg.msg,
          phase: "start",
          status,
          fields: [],
          rule: null,
          expected: null,
          chunk: null,
          read: 0,
          body: "",
          fromCache: false,
          keepAlive: null,
        };
        push(t.status(status, CLASS_NAME[locale][Math.floor(status.code / 100)]));
        return;
      }
      case "field": {
        const colon = seg.text.indexOf(":");
        const name = seg.text.slice(0, colon);
        const value = seg.text.slice(colon + 1).trim();
        fieldMap.set(name.toLowerCase(), value);
        st = { ...st, phase: "fields", fields: [...st.fields, { name, value }] };
        push(t.field(name, value));
        return;
      }
      case "blank": {
        const rule = bodyRule(req, st.status!.code, fieldMap);
        const keep = st.status!.version === "HTTP/1.1" && fieldMap.get("connection") !== "close";
        if (rule === 1) {
          const cl = Number(fieldMap.get("content-length") ?? data.stored?.length ?? 0);
          if (req.method === "HEAD") {
            const next = data.raw.slice(seg.offset + seg.bytes, seg.offset + seg.bytes + cl);
            st = { ...st, phase: "done", rule, expected: 0, keepAlive: keep };
            push(t.blankHead(cl, next));
          } else {
            const stored = data.stored ?? "";
            st = {
              ...st,
              phase: "done",
              rule,
              expected: 0,
              body: stored,
              read: 0,
              fromCache: true,
              keepAlive: keep,
            };
            push(t.blank304(stored.length));
          }
        } else if (rule === 6) {
          const n = Number(fieldMap.get("content-length"));
          st = { ...st, phase: "body", rule, expected: n };
          push(t.blank6(n));
        } else {
          st = { ...st, phase: "body", rule, expected: null };
          push(t.blank4);
        }
        return;
      }
      case "body": {
        const keep = st.status!.version === "HTTP/1.1" && fieldMap.get("connection") !== "close";
        const text = data.raw.slice(seg.offset, seg.offset + seg.bytes);
        st = {
          ...st,
          phase: "done",
          read: st.read + text.length,
          body: st.body + text,
          keepAlive: keep,
        };
        push(t.body(text.length, keep));
        return;
      }
      case "size": {
        const n = parseInt(seg.text, 16);
        st = { ...st, chunk: n };
        push(t.size(seg.text, n));
        return;
      }
      case "data": {
        const text = data.raw.slice(seg.offset, seg.offset + st.chunk!);
        st = { ...st, read: st.read + text.length, body: st.body + text };
        push(t.data(text.length, st.read));
        return;
      }
      case "last": {
        st = { ...st, chunk: 0 };
        push(t.last);
        return;
      }
      case "end": {
        const first = segs.findIndex((s) => s.msg === seg.msg && s.kind === "size");
        const chunkedBytes = seg.offset + seg.bytes - segs[first].offset;
        st = { ...st, phase: "done", chunk: null, expected: st.read, keepAlive: true };
        push(t.end(st.read, chunkedBytes));
        return;
      }
    }
  });
  return frames;
}

/** 시험과 장면 이름표가 함께 쓰는 한 줄 요약: "cursor 5 done rule 6 read 12/12 keep" */
export function stateLine(s: HttpState): string {
  const exp = s.expected === null ? "?" : String(s.expected);
  const conn = s.keepAlive === null ? "-" : s.keepAlive ? "keep" : "close";
  const cache = s.fromCache ? " cache" : "";
  return `cursor ${s.cursor} ${s.phase} rule ${s.rule ?? "-"} read ${s.read}/${exp} ${conn}${cache}`;
}

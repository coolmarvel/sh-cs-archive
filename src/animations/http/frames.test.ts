import { describe, expect, it } from "vitest";
import { HTTP_TEXT, SCENARIOS, bodyRule, httpFrames, stateLine, type HttpScenario } from "./frames";

const segLine = (s: {
  offset: number;
  bytes: number;
  kind: string;
  text: string;
  eol: readonly string[];
}) => `${s.offset} ${s.bytes} ${s.kind} ${s.text} ${s.eol.join("+")}`;

describe("HTTP 응답 읽기 프레임", () => {
  it("CASE-093 Content-Length: 97바이트, 헤더 셋, 규칙 6, 본문 12바이트, 연결 유지", () => {
    const f = httpFrames("length", "ko");
    expect(f).toHaveLength(7);
    expect(f[0].state.segments.map(segLine)).toEqual([
      "0 17 status HTTP/1.1 200 OK CRLF",
      "17 26 field Content-Type: text/plain CRLF",
      "43 20 field Content-Length: 12 CRLF",
      '63 20 field ETag: "6b21362d-c" CRLF',
      "83 2 blank  CRLF",
      "85 12 body hello, http LF",
    ]);
    expect(SCENARIOS.length.raw).toHaveLength(97);
    expect(f.map((x) => stateLine(x.state))).toEqual([
      "cursor -1 wait rule - read 0/? -",
      "cursor 0 start rule - read 0/? -",
      "cursor 1 fields rule - read 0/? -",
      "cursor 2 fields rule - read 0/? -",
      "cursor 3 fields rule - read 0/? -",
      "cursor 4 body rule 6 read 0/12 -",
      "cursor 5 done rule 6 read 12/12 keep",
    ]);
    const last = f[6].state;
    expect(last.body).toBe("hello, http\n");
    expect(last.status).toEqual({ version: "HTTP/1.1", code: 200, reason: "OK" });
    expect(last.fields.map((x) => x.name)).toEqual(["Content-Type", "Content-Length", "ETag"]);
    expect(f[0].state.changed).toEqual([]);
    expect(f[5].state.changed).toEqual(["phase", "rule", "expected"]);
  });

  it("CASE-094 chunked: 113바이트, 크기 줄 c 와 d, 본문 25바이트, chunked 부분 40바이트", () => {
    const f = httpFrames("chunked", "ko");
    expect(f).toHaveLength(11);
    expect(SCENARIOS.chunked.raw).toHaveLength(113);
    expect(f[0].state.segments.map(segLine)).toEqual([
      "0 17 status HTTP/1.1 200 OK CRLF",
      "17 26 field Content-Type: text/plain CRLF",
      "43 28 field Transfer-Encoding: chunked CRLF",
      "71 2 blank  CRLF",
      "73 3 size c CRLF",
      "76 14 data hello, http LF+CRLF",
      "90 3 size d CRLF",
      "93 15 data bye, chunked LF+CRLF",
      "108 3 last 0 CRLF",
      "111 2 end  CRLF",
    ]);
    expect(f.map((x) => stateLine(x.state))).toEqual([
      "cursor -1 wait rule - read 0/? -",
      "cursor 0 start rule - read 0/? -",
      "cursor 1 fields rule - read 0/? -",
      "cursor 2 fields rule - read 0/? -",
      "cursor 3 body rule 4 read 0/? -",
      "cursor 4 body rule 4 read 0/? -",
      "cursor 5 body rule 4 read 12/? -",
      "cursor 6 body rule 4 read 12/? -",
      "cursor 7 body rule 4 read 25/? -",
      "cursor 8 body rule 4 read 25/? -",
      "cursor 9 done rule 4 read 25/25 keep",
    ]);
    expect(f.map((x) => x.state.chunk)).toEqual([
      null,
      null,
      null,
      null,
      null,
      12,
      12,
      13,
      13,
      0,
      null,
    ]);
    expect(f[10].state.body).toBe("hello, http\nbye, chunked\n");
    expect(f[10].caption).toContain("40바이트");
    expect(f[5].caption).toContain("16진수 c = 12");
  });

  it("CASE-095 본문 없는 응답: HEAD 의 응답은 Content-Length 12 여도 본문 0, 그 뒤가 바로 304 의 상태 줄", () => {
    const f = httpFrames("nobody", "ko");
    expect(f).toHaveLength(8);
    expect(SCENARIOS.nobody.raw).toHaveLength(108);
    expect(f[0].state.segments.map((s) => `${s.msg} ${segLine(s)}`)).toEqual([
      "0 0 17 status HTTP/1.1 200 OK CRLF",
      "0 17 20 field Content-Length: 12 CRLF",
      '0 37 20 field ETag: "6b21362d-c" CRLF',
      "0 57 2 blank  CRLF",
      "1 59 27 status HTTP/1.1 304 Not Modified CRLF",
      '1 86 20 field ETag: "6b21362d-c" CRLF',
      "1 106 2 blank  CRLF",
    ]);
    expect(f.map((x) => `${x.state.current} ${stateLine(x.state)}`)).toEqual([
      "0 cursor -1 wait rule - read 0/? -",
      "0 cursor 0 start rule - read 0/? -",
      "0 cursor 1 fields rule - read 0/? -",
      "0 cursor 2 fields rule - read 0/? -",
      "0 cursor 3 done rule 1 read 0/0 keep",
      "1 cursor 4 start rule - read 0/? -",
      "1 cursor 5 fields rule - read 0/? -",
      "1 cursor 6 done rule 1 read 0/0 keep cache",
    ]);
    // 함정: Content-Length 12 를 믿었다면 삼켰을 바이트가 정확히 다음 응답의 "HTTP/1.1 304"
    const raw = SCENARIOS.nobody.raw;
    expect(raw.slice(59, 59 + 12)).toBe("HTTP/1.1 304");
    expect(f[4].caption).toContain("HTTP/1.1 304");
    expect(f[7].state.body).toBe("hello, http\n");
    expect(f[7].state.fromCache).toBe(true);
    // 둘째 응답의 상태 줄에서 헤더 표가 비고 요청 칩이 넘어간다
    expect(f[5].state.fields).toEqual([]);
    expect(f[5].state.changed).toContain("req");
  });

  it("규칙 고르기: HEAD, 1xx, 204, 304 는 1, chunked 가 마지막이면 4, Content-Length 면 6", () => {
    const get = { method: "GET" as const, target: "/", extra: null };
    const head = { method: "HEAD" as const, target: "/", extra: null };
    const cl = new Map([["content-length", "12"]]);
    expect(bodyRule(head, 200, cl)).toBe(1);
    expect(bodyRule(get, 304, cl)).toBe(1);
    expect(bodyRule(get, 204, cl)).toBe(1);
    expect(bodyRule(get, 101, cl)).toBe(1);
    expect(bodyRule(get, 200, new Map([["transfer-encoding", "gzip, chunked"]]))).toBe(4);
    // 둘 다 오면 Transfer-Encoding 이 이긴다 (규칙 3 다음 4)
    expect(
      bodyRule(
        get,
        200,
        new Map([
          ["transfer-encoding", "chunked"],
          ["content-length", "5"],
        ]),
      ),
    ).toBe(4);
    expect(bodyRule(get, 200, cl)).toBe(6);
  });

  it("두 언어 모두 단계마다 설명이 있고 em-dash 와 유니코드 화살표가 없다", () => {
    const scenarios: HttpScenario[] = ["length", "chunked", "nobody"];
    for (const locale of ["ko", "en"] as const) {
      for (const s of scenarios) {
        const f = httpFrames(s, locale);
        expect(f.length).toBeGreaterThan(5);
        for (const x of f) {
          expect(x.caption.length).toBeGreaterThan(10);
          expect(x.caption).not.toMatch(/[\u2014\u2013\u2190-\u21ff]/);
        }
      }
    }
    expect(Object.keys(HTTP_TEXT.ko).sort()).toEqual(Object.keys(HTTP_TEXT.en).sort());
  });
});

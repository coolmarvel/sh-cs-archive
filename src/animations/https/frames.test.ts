// HTTPS 와 TLS 핸드셰이크 엔진 시험 (CASE-108 ~ 110). 레코드 길이와 바이트 합은 실험(lab/e1, e2, e3)에서 본 값과 맞춘다.
import { describe, expect, it } from "vitest";
import {
  CLIENT,
  ISSUING,
  MSG,
  NOW,
  ROOT,
  SCENARIOS,
  SERVER,
  SHOP,
  bytesFrom,
  certificateMsg12,
  certificateMsg13,
  certificateVerifyMsg,
  httpsFrames,
  nameMatches,
  negotiate,
  observerView,
  plainRecord,
  sealed12,
  sealed13,
  serverKeyExchangeMsg,
  stateLine,
  verifyChain,
  type HttpsState,
} from "./frames";

const lens = (s: HttpsState) => s.records.map((r) => r.len);
const latest = (s: HttpsState) => (s.latest === null ? [] : s.records.slice(s.latest));

describe("크기 계산 (실험 값)", () => {
  it("TLS 1.3 메시지와 레코드: Certificate 987 -> 1008, CertificateVerify 76 -> 97, Finished 48 -> 69", () => {
    expect(certificateMsg13([SHOP, ISSUING])).toBe(987);
    expect(sealed13(plainRecord(certificateMsg13([SHOP, ISSUING])))).toBe(1008);
    expect(certificateVerifyMsg(MSG.sig13)).toBe(76);
    expect(sealed13(plainRecord(certificateVerifyMsg(MSG.sig13)))).toBe(97);
    expect(sealed13(plainRecord(MSG.tls13.encryptedExtensions))).toBe(64);
    expect(sealed13(plainRecord(MSG.tls13.finished))).toBe(69);
    expect(sealed13(plainRecord(MSG.tls13.newSessionTicket))).toBe(298);
    expect(sealed13(MSG.httpRequest)).toBe(83);
    expect(sealed13(MSG.httpResponse)).toBe(259);
  });
  it("TLS 1.2 메시지와 레코드: Certificate 982 -> 986, ServerKeyExchange 110 -> 114, 암호화 Finished 40", () => {
    expect(certificateMsg12([SHOP, ISSUING])).toBe(982);
    expect(plainRecord(certificateMsg12([SHOP, ISSUING]))).toBe(986);
    expect(serverKeyExchangeMsg(MSG.sig12)).toBe(110);
    expect(sealed12(plainRecord(MSG.tls12.finished))).toBe(40);
    expect(sealed12(MSG.httpRequest)).toBe(90);
    expect(sealed12(MSG.httpResponse)).toBe(266);
  });
});

describe("이름, 사슬, 고르기", () => {
  it("이름 맞추기: 레이블마다, 대소문자 무시, 와일드카드는 맨 왼쪽 한 레이블만", () => {
    expect(nameMatches("shop.example", "shop.example")).toBe(true);
    expect(nameMatches("SHOP.example", "shop.EXAMPLE")).toBe(true);
    expect(nameMatches("api.shop.example", "shop.example")).toBe(false);
    expect(nameMatches("api.shop.example", "*.shop.example")).toBe(true);
    expect(nameMatches("a.b.shop.example", "*.shop.example")).toBe(false);
    expect(nameMatches("shop.example", "*.shop.example")).toBe(false);
    expect(nameMatches("api.shop.example", "api.*.example")).toBe(false);
  });
  it("사슬 검사: 통과, 이름 틀림(bad_certificate), 기간 지남(certificate_expired), 루트 없음과 중간 없음(unknown_ca)", () => {
    const ok = verifyChain("shop.example", [SHOP, ISSUING], [ROOT], NOW);
    expect(ok).toEqual({
      name: true,
      period: true,
      anchor: ROOT.subject,
      missing: null,
      alert: null,
    });
    expect(verifyChain("www.shop.example", [SHOP, ISSUING], [ROOT], NOW).alert).toBeNull();
    expect(verifyChain("api.shop.example", [SHOP, ISSUING], [ROOT], NOW).alert).toBe(
      "bad_certificate",
    );
    expect(verifyChain("shop.example", [SHOP, ISSUING], [ROOT], "2027-03-25T18:40:00Z").alert).toBe(
      "certificate_expired",
    );
    const noRoot = verifyChain("shop.example", [SHOP, ISSUING], [], NOW);
    expect(noRoot.alert).toBe("unknown_ca");
    expect(noRoot.missing).toBe(ROOT.subject);
    // openssl verify 에 중간 인증서를 주지 않으면 error 20 (실험 e9)
    const noIssuing = verifyChain("shop.example", [SHOP], [ROOT], NOW);
    expect(noIssuing.alert).toBe("unknown_ca");
    expect(noIssuing.missing).toBe(ISSUING.subject);
  });
  it("고르기: 클라이언트 순서의 첫 모음, key_share 그룹, SNI 에 없는 이름은 기본 사슬", () => {
    const n = negotiate(CLIENT, SERVER);
    expect(n).toMatchObject({
      version: "TLS 1.3",
      suite: "TLS_AES_256_GCM_SHA384",
      group: "x25519",
      alpn: "http/1.1",
    });
    expect(n.chain.map((c) => c.subject)).toEqual(["shop.example", "Example Lab Issuing CA"]);
    const other = negotiate({ ...CLIENT, host: "api.shop.example" }, SERVER);
    expect(other.chain[0].subject).toBe("shop.example");
    const v12 = negotiate({ ...CLIENT, versions: ["TLS 1.2"] }, SERVER);
    expect(v12).toMatchObject({
      version: "TLS 1.2",
      suite: "TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384",
    });
    expect(() =>
      negotiate({ ...CLIENT, keyShares: ["secp384r1"] }, { ...SERVER, groups: ["x25519"] }),
    ).toThrow("HelloRetryRequest");
  });
});

describe("CASE-108 TLS 1.3", () => {
  const f = httpsFrames("tls13", "ko");
  const at = (i: number) => f[i].state;
  it("프레임 11개, 시작은 빈 줄", () => {
    expect(f).toHaveLength(11);
    expect(at(0).records).toEqual([]);
    expect(at(0).client.send).toBe("plain");
  });
  it("ClientHello 324 평문, 엿보는 쪽이 SNI 와 ALPN 을 읽는다", () => {
    expect(latest(at(1)).map((r) => [r.name, r.outer, r.len])).toEqual([
      ["ClientHello", "handshake", 324],
    ]);
    expect(observerView(at(1))).toEqual(
      expect.arrayContaining(["SNI shop.example", "ALPN http/1.1", "versions TLS 1.3,TLS 1.2"]),
    );
  });
  it("ServerHello 122 + 호환용 CCS 1, 고른 값, 핸드셰이크 키", () => {
    expect(lens(at(2))).toEqual([324, 122, 1]);
    expect(at(2).client).toMatchObject({
      version: "TLS 1.3",
      suite: "TLS_AES_256_GCM_SHA384",
      group: "x25519",
    });
    expect(at(2).server.send).toBe("handshake");
    expect(at(2).client.recv).toBe("handshake");
    expect(at(2).client.send).toBe("plain");
  });
  it("EncryptedExtensions 64, Certificate 1008 은 바깥 형식 application_data", () => {
    expect(latest(at(3)).map((r) => [r.name, r.outer, r.len])).toEqual([
      ["EncryptedExtensions", "application_data", 64],
    ]);
    expect(at(3).client.alpn).toBe("http/1.1");
    expect(latest(at(4)).map((r) => [r.name, r.len, r.protection])).toEqual([
      ["Certificate", 1008, "handshake"],
    ]);
    expect(at(4).chain.map((c) => c.subject)).toEqual(["shop.example", "Example Lab Issuing CA"]);
    expect(at(4).checks.every((c) => c.status === "pending")).toBe(true);
  });
  it("검사 세 가지 통과, 새 레코드 없음", () => {
    expect(at(5).checks.map((c) => c.status)).toEqual(["pass", "pass", "pass"]);
    expect(at(5).latest).toBeNull();
    expect(at(5).changed).toEqual(["check.name", "check.period", "check.chain"]);
  });
  it("CertificateVerify 97, Finished 69, 서버가 보낸 바이트 1391 (s_client 의 read 1391)", () => {
    expect(latest(at(6)).map((r) => r.len)).toEqual([97]);
    expect(latest(at(7)).map((r) => r.len)).toEqual([69]);
    expect(at(7).server.send).toBe("application");
    expect(bytesFrom(at(7), "S")).toBe(1391);
    expect(at(7).server.recv).toBe("handshake");
    expect(at(7).client.send).toBe("plain");
  });
  it("클라이언트 CCS + Finished 69, 왕복 1, 클라이언트가 보낸 바이트 409 (s_client 의 written 409)", () => {
    expect(latest(at(8)).map((r) => [r.name, r.len])).toEqual([
      ["ChangeCipherSpec", 1],
      ["Finished", 69],
    ]);
    expect(at(8).rtt).toBe(1);
    expect(at(8).client.send).toBe("application");
    expect(bytesFrom(at(8), "C")).toBe(409);
    expect(at(8).request).toBeNull();
  });
  it("요청 83, 세션 티켓 298 둘과 응답 259, 엿보는 쪽은 Host 를 읽지 못한다", () => {
    expect(latest(at(9)).map((r) => [r.name, r.len, r.protection])).toEqual([
      ["HTTP request", 83, "application"],
    ]);
    expect(at(9).request).toBe("GET /hello.txt HTTP/1.1");
    expect(latest(at(10)).map((r) => r.len)).toEqual([298, 298, 259]);
    expect(at(10).response).toBe("HTTP/1.1 200 OK");
    expect(at(10).done).toBe(true);
    expect(observerView(at(10)).some((v) => v.includes("Host") || v.includes("hello"))).toBe(false);
    expect(
      at(10)
        .records.filter((r) => r.visible.length > 0)
        .map((r) => r.name),
    ).toEqual(["ClientHello", "ServerHello"]);
  });
  it("요약 글자", () => {
    expect(stateLine(at(1))).toBe(
      "last C:ClientHello/hs324; client plain/plain; server plain/plain; rtt 0; name=pending period=pending chain=pending; alert -; http -",
    );
    expect(stateLine(at(8))).toBe(
      "last C:ChangeCipherSpec/ccs1,C:Finished/app69; client application/application; server application/application; rtt 1; name=pass period=pass chain=pass; alert -; http -",
    );
    expect(stateLine(at(10))).toContain(
      "last S:NewSessionTicket/app298,S:NewSessionTicket/app298,S:HTTP response/app259",
    );
    expect(stateLine(at(10))).toContain("http HTTP/1.1 200 OK");
  });
});

describe("CASE-109 믿을 수 없는 인증서", () => {
  const f = httpsFrames("untrusted", "ko");
  const at = (i: number) => f[i].state;
  it("프레임 8개, 사슬 검사 실패와 끊긴 곳", () => {
    expect(f).toHaveLength(8);
    expect(at(0).trustName).toBe("운영체제 기본 루트 목록");
    expect(at(5).checks.map((c) => c.status)).toEqual(["pass", "pass", "fail"]);
    expect(at(5).missing).toBe("Example Lab Root CA");
  });
  it("같은 조각의 CertificateVerify 와 Finished 는 읽지 않음, 경고 unknown_ca(48)", () => {
    expect(latest(at(5)).map((r) => [r.name, r.unread])).toEqual([
      ["CertificateVerify", true],
      ["Finished", true],
    ]);
    expect(latest(at(6)).map((r) => [r.from, r.name, r.outer, r.len])).toEqual([
      ["C", "Alert", "alert", 2],
    ]);
    expect(at(6).alert).toEqual({ from: "C", description: "unknown_ca", code: 48 });
    expect(stateLine(at(6))).toContain("alert unknown_ca");
  });
  it("요청은 나가지 않았고 클라이언트는 응용 데이터 키를 쓰지 않았다", () => {
    const end = at(7);
    expect(end.request).toBeNull();
    expect(end.response).toBeNull();
    expect(end.client.send).toBe("plain");
    expect(end.rtt).toBe(0);
    expect(end.records.some((r) => r.name.startsWith("HTTP"))).toBe(false);
    expect(end.done).toBe(true);
  });
});

describe("CASE-110 TLS 1.2", () => {
  const f = httpsFrames("tls12", "en");
  const at = (i: number) => f[i].state;
  it("프레임 10개, 레코드 길이가 실험과 같다", () => {
    expect(f).toHaveLength(10);
    expect(lens(at(9))).toEqual([219, 84, 986, 114, 4, 37, 1, 40, 218, 1, 40, 90, 266]);
    expect(at(2).client.suite).toBe("TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384");
    expect(at(2).client.alpn).toBe("http/1.1");
  });
  it("Certificate 는 평문: 엿보는 쪽이 인증서 이름을 읽는다", () => {
    expect(latest(at(3)).map((r) => [r.name, r.outer, r.protection])).toEqual([
      ["Certificate", "handshake", "plain"],
    ]);
    expect(observerView(at(3))).toEqual(
      expect.arrayContaining(["cert shop.example", "cert Example Lab Issuing CA", "ALPN http/1.1"]),
    );
  });
  it("왕복 둘을 마친 뒤에야 요청, 바이트 합 317 과 1482 (s_client 의 written 과 read)", () => {
    expect(at(4).rtt).toBe(1);
    expect(at(6).request).toBeNull();
    expect(at(7).rtt).toBe(2);
    expect(bytesFrom(at(7), "C")).toBe(317);
    expect(bytesFrom(at(7), "S")).toBe(1482);
    expect(at(8).request).toBe("GET /hello.txt HTTP/1.1");
    expect(latest(at(8)).map((r) => r.len)).toEqual([90]);
    expect(at(9).response).toBe("HTTP/1.1 200 OK");
  });
});

describe("엿보는 쪽", () => {
  it("값이 겹치지 않고 서버가 고른 값에는 이름표가 붙는다", () => {
    for (const sc of SCENARIOS)
      for (const f of httpsFrames(sc, "ko")) {
        const v = observerView(f.state);
        expect(new Set(v).size).toBe(v.length);
      }
    const end13 = httpsFrames("tls13", "ko").at(-1)!.state;
    expect(observerView(end13)).toEqual([
      "SNI shop.example",
      "ALPN http/1.1",
      "versions TLS 1.3,TLS 1.2",
      "key_share x25519",
      "chosen TLS 1.3",
      "suite TLS_AES_256_GCM_SHA384",
      "group x25519",
    ]);
    const end12 = httpsFrames("tls12", "ko").at(-1)!.state;
    expect(observerView(end12)).toEqual([
      "SNI shop.example",
      "ALPN http/1.1",
      "version TLS 1.2",
      "chosen TLS 1.2",
      "suite TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384",
      "ALPN chosen http/1.1",
      "cert shop.example",
      "cert Example Lab Issuing CA",
      "server key x25519",
      "client key x25519",
    ]);
  });
});

describe("문구", () => {
  it("두 언어 같은 단계 수, 한국어는 존댓말로 끝나고 금지 글자가 없다", () => {
    for (const sc of SCENARIOS) {
      const ko = httpsFrames(sc, "ko");
      const en = httpsFrames(sc, "en");
      expect(ko.length).toBe(en.length);
      for (const f of ko) expect(f.caption, f.caption).toMatch(/니다\.$/);
      for (const f of [...ko, ...en]) {
        expect(f.caption).not.toMatch(/[\u2014\u2190-\u21FF\u2460-\u24FF\u{1F300}-\u{1FAFF}]/u);
        expect(f.caption).not.toMatch(/[<{}]/);
        // 닫는 괄호 바로 뒤에 조사를 붙이지 않는다(문서 규칙)
        expect(f.caption).not.toMatch(/\) ?(을|를|이|가|은|는|와|과|로|으로|에|의)[ .,]/);
      }
    }
  });
  it("영어 요약 글자는 언어와 상관없이 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = httpsFrames(sc, "ko").map((f) => stateLine(f.state));
      const en = httpsFrames(sc, "en").map((f) => stateLine(f.state));
      expect(ko).toEqual(en);
    }
  });
});

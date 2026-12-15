// HTTPS 와 TLS 핸드셰이크 장면의 프레임. 클라이언트가 https://shop.example/hello.txt 를 열 때 TLS 가 하는 일을 실제로 돌린다.
// 클라이언트와 서버는 각자 설정(판, 암호 모음, 키 교환 그룹, ALPN, 인증서, 신뢰 저장소) 을 가지고, 서버는 RFC 8446 의 순서로
// 고른다: 둘 다 아는 가장 높은 판, 클라이언트가 먼저 적은 암호 모음, 클라이언트가 key_share 를 보낸 그룹, SNI 에 맞는 인증서
// (없으면 기본 서버), 서버가 아는 ALPN. 클라이언트는 받은 인증서를 이름(SAN), 기간, 사슬(신뢰 저장소의 루트까지) 순서로 검사한다.
// 레코드 길이는 메시지 길이에서 계산한다: TLS 1.3 의 암호화된 레코드는 메시지 + 내용 형식 1 + AEAD 태그 16, TLS 1.2 의
// AES-GCM 레코드는 메시지 + 명시적 nonce 8 + 태그 16. 메시지 길이, 인증서 크기, 서명 길이는 실험(nginx 1.29.8 과 OpenSSL 3.5.6
// 서버, OpenSSL 3.0.13 s_client) 에서 본 값이다. 공유 비밀과 키 값 자체는 계산하지 않는다(장면은 어느 키로 보호되는지만 보인다).
// 자바로 치면 Client, Server 는 설정 객체, Recorder 는 매 단계의 불변 스냅숏을 쌓는 빌더다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type HttpsScenario = "tls13" | "untrusted" | "tls12";
export const SCENARIOS: readonly HttpsScenario[] = ["tls13", "untrusted", "tls12"];
export const SCENARIO_LABELS: Record<Locale, Record<HttpsScenario, string>> = {
  ko: { tls13: "TLS 1.3", untrusted: "믿을 수 없는 인증서", tls12: "TLS 1.2" },
  en: { tls13: "TLS 1.3", untrusted: "Untrusted certificate", tls12: "TLS 1.2" },
};

export type Side = "C" | "S";
export type TlsVersion = "TLS 1.3" | "TLS 1.2";
/** 메시지를 보호하는 키: 평문, 핸드셰이크 키, 응용 데이터 키 */
export type Protection = "plain" | "handshake" | "application";

// ---------------------------------------------------------------- 인증서와 신뢰

export interface Cert {
  subject: string;
  issuer: string;
  /** subjectAltName 의 DNS 이름. CA 인증서는 빈 배열 */
  san: readonly string[];
  notBefore: string;
  notAfter: string;
  ca: boolean;
  /** DER 바이트 수 (실험에서 만든 인증서) */
  der: number;
}

export const ROOT: Cert = {
  subject: "Example Lab Root CA",
  issuer: "Example Lab Root CA",
  san: [],
  notBefore: "2026-12-15T16:09:26Z",
  notAfter: "2036-12-13T16:09:26Z",
  ca: true,
  der: 465,
};
export const ISSUING: Cert = {
  subject: "Example Lab Issuing CA",
  issuer: "Example Lab Root CA",
  san: [],
  notBefore: "2026-12-15T16:09:26Z",
  notAfter: "2031-12-14T16:09:26Z",
  ca: true,
  der: 470,
};
export const SHOP: Cert = {
  subject: "shop.example",
  issuer: "Example Lab Issuing CA",
  san: ["shop.example", "www.shop.example"],
  notBefore: "2026-12-15T16:09:26Z",
  notAfter: "2027-03-15T16:09:26Z",
  ca: false,
  der: 503,
};

/** 실험에서 응답의 Date 헤더가 보인 시각. 기간 검사의 "지금" */
export const NOW = "2026-12-15T16:10:01Z";

/** RFC 9525 6.3: 레이블마다 대소문자 없이 같아야 하고, 와일드카드는 맨 왼쪽 레이블 전체일 때 한 레이블에만 맞는다 */
export function nameMatches(reference: string, presented: string): boolean {
  const r = reference.toLowerCase().split(".");
  const p = presented.toLowerCase().split(".");
  if (r.length !== p.length) return false;
  return p.every((label, i) => {
    if (label === r[i]) return true;
    return i === 0 && label === "*" && r[i].length > 0;
  });
}

export type CheckId = "name" | "period" | "chain";
export type CheckStatus = "pending" | "pass" | "fail";
export interface Check {
  id: CheckId;
  status: CheckStatus;
}
export const CHECK_ORDER: readonly CheckId[] = ["name", "period", "chain"];

export interface Verdict {
  name: boolean;
  period: boolean;
  /** 사슬: 보낸 인증서를 거쳐 닿은 신뢰 앵커 이름, 못 닿으면 null */
  anchor: string | null;
  /** 사슬이 끊긴 곳: 이 발급자를 신뢰 저장소에서도 보낸 목록에서도 찾지 못했다 */
  missing: string | null;
  alert: "bad_certificate" | "certificate_expired" | "unknown_ca" | null;
}

/** RFC 5280 6.1 을 줄인 검사: 이름, 기간, 발급자 이름을 따라 신뢰 앵커까지. 서명은 맞다고 둔다(장면의 인증서는 실험에서 만든 것) */
export function verifyChain(
  host: string,
  chain: readonly Cert[],
  trust: readonly Cert[],
  now: string,
): Verdict {
  const leaf = chain[0];
  const name = leaf.san.some((n) => nameMatches(host, n));
  const t = Date.parse(now);
  const period = chain.every((c) => Date.parse(c.notBefore) <= t && t <= Date.parse(c.notAfter));
  let anchor: string | null = null;
  let missing: string | null = null;
  let cur = leaf;
  for (let depth = 0; depth < 8; depth++) {
    const trusted = trust.find((r) => r.subject === cur.issuer);
    if (trusted) {
      anchor = trusted.subject;
      break;
    }
    const next = chain.find((c) => c !== cur && c.subject === cur.issuer && c.ca);
    if (!next) {
      missing = cur.issuer;
      break;
    }
    cur = next;
  }
  // OpenSSL 은 사슬을 먼저 만들고(실패하면 unknown_ca), 이름은 그 뒤(실패하면 bad_certificate) 확인했다(실험 e3, e4)
  const alert = !anchor
    ? "unknown_ca"
    : !period
      ? "certificate_expired"
      : !name
        ? "bad_certificate"
        : null;
  return { name, period, anchor, missing, alert };
}

// ---------------------------------------------------------------- 설정

export interface ClientConfig {
  host: string;
  versions: readonly TlsVersion[];
  suites: readonly string[];
  groups: readonly string[];
  /** key_share 를 미리 보내는 그룹 */
  keyShares: readonly string[];
  alpn: readonly string[];
  trust: readonly Cert[];
  /** 신뢰 저장소를 설명하는 이름 (장면 글자) */
  trustName: string;
}

export interface ServerConfig {
  versions: readonly TlsVersion[];
  suites13: readonly string[];
  suites12: readonly string[];
  groups: readonly string[];
  alpn: readonly string[];
  /** SNI 이름 -> 보낼 사슬(루트는 보내지 않는다). 맞는 이름이 없으면 defaultChain */
  sites: Record<string, readonly Cert[]>;
  defaultChain: readonly Cert[];
}

const TLS13_SUITES = [
  "TLS_AES_256_GCM_SHA384",
  "TLS_CHACHA20_POLY1305_SHA256",
  "TLS_AES_128_GCM_SHA256",
] as const;

/** 실험의 OpenSSL 3.0.13 s_client 가 보낸 값 (TLS 1.2 모음은 앞의 둘만 적는다) */
export const CLIENT: ClientConfig = {
  host: "shop.example",
  versions: ["TLS 1.3", "TLS 1.2"],
  suites: [
    ...TLS13_SUITES,
    "TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384",
    "TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384",
  ],
  groups: ["x25519", "secp256r1", "x448", "secp521r1", "secp384r1"],
  keyShares: ["x25519"],
  alpn: ["http/1.1"],
  trust: [ROOT],
  trustName: "Example Lab Root CA",
};

/** nginx 1.29.8 (OpenSSL 3.5.6) 의 실험 설정: 사이트 shop.example 과 blog.example, ssl_protocols 기본값, http2 없음 */
export const SERVER: ServerConfig = {
  versions: ["TLS 1.3", "TLS 1.2"],
  suites13: [...TLS13_SUITES],
  suites12: ["TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384"],
  groups: ["X25519MLKEM768", "x25519", "secp256r1", "x448", "secp384r1", "secp521r1"],
  alpn: ["http/1.1"],
  sites: { "shop.example": [SHOP, ISSUING], "www.shop.example": [SHOP, ISSUING] },
  defaultChain: [SHOP, ISSUING],
};

export interface Negotiated {
  version: TlsVersion;
  suite: string;
  group: string;
  alpn: string | null;
  chain: readonly Cert[];
}

/** 서버의 고르기. 맞는 것이 없으면 오류(장면의 시나리오에는 없다) */
export function negotiate(c: ClientConfig, s: ServerConfig): Negotiated {
  const version = s.versions.find((v) => c.versions.includes(v));
  if (!version) throw new Error("protocol_version");
  const serverSuites = version === "TLS 1.3" ? s.suites13 : s.suites12;
  // nginx 의 ssl_prefer_server_ciphers 기본값 off: 클라이언트가 적은 순서
  const suite = c.suites.find((x) => serverSuites.includes(x));
  if (!suite) throw new Error("handshake_failure");
  // TLS 1.3: 클라이언트가 key_share 를 보낸 그룹 가운데 서버가 아는 것 (없으면 HelloRetryRequest, 장면에는 없음)
  const group =
    version === "TLS 1.3"
      ? c.keyShares.find((g) => s.groups.includes(g))
      : c.groups.find((g) => s.groups.includes(g));
  if (!group) throw new Error("HelloRetryRequest");
  const alpn = s.alpn.find((p) => c.alpn.includes(p)) ?? null;
  const chain = s.sites[c.host] ?? s.defaultChain;
  return { version, suite, group, alpn, chain };
}

// ---------------------------------------------------------------- 크기

/** 실험에서 본 메시지 본문 길이(바이트). 인증서와 서명이 든 메시지는 아래 함수가 계산한다 */
export const MSG = {
  tls13: {
    clientHello: 320,
    serverHello: 118,
    encryptedExtensions: 43,
    finished: 48,
    newSessionTicket: 277,
  },
  tls12: {
    clientHello: 215,
    serverHello: 80,
    serverHelloDone: 0,
    clientKeyExchange: 33,
    finished: 12,
    newSessionTicket: 214,
  },
  /** CertificateVerify(1.3) 의 ECDSA 서명 72바이트, ServerKeyExchange(1.2) 의 서명 70바이트 (ECDSA 서명 길이는 실행마다 70 ~ 72) */
  sig13: 72,
  sig12: 70,
  /** HTTP 요청(GET /hello.txt, Host, Connection: close) 과 nginx 응답의 바이트 */
  httpRequest: 66,
  httpResponse: 242,
} as const;

/** TLS 1.3 Certificate: 요청 문맥 길이 1 + 목록 길이 3 + 인증서마다 (길이 3 + DER + 확장 길이 2) */
export const certificateMsg13 = (chain: readonly Cert[]) =>
  4 + chain.reduce((n, c) => n + 3 + c.der + 2, 0);
/** TLS 1.2 Certificate: 목록 길이 3 + 인증서마다 (길이 3 + DER) */
export const certificateMsg12 = (chain: readonly Cert[]) =>
  3 + chain.reduce((n, c) => n + 3 + c.der, 0);
/** CertificateVerify: 서명 방식 2 + 서명 길이 2 + 서명 */
export const certificateVerifyMsg = (sig: number) => 4 + sig;
/** ServerKeyExchange(ECDHE, x25519): 곡선 형식 1 + 이름 2 + 공개 키 길이 1 + 32 + 서명 방식 2 + 길이 2 + 서명 */
export const serverKeyExchangeMsg = (sig: number) => 1 + 2 + 1 + 32 + 2 + 2 + sig;

export const HS_HEADER = 4;
export const RECORD_HEADER = 5;
/** 핸드셰이크 메시지 하나를 담은 평문 레코드의 길이 */
export const plainRecord = (msg: number) => msg + HS_HEADER;
/** TLS 1.3 암호화 레코드: 내용 + 형식 1 + 태그 16 */
export const sealed13 = (content: number) => content + 1 + 16;
/** TLS 1.2 AES-GCM 레코드: 명시적 nonce 8 + 내용 + 태그 16 */
export const sealed12 = (content: number) => 8 + content + 16;

// ---------------------------------------------------------------- 상태

/** 줄에서 보이는 바깥 레코드 형식 (TLS 1.3 의 암호화 레코드는 모두 application_data 23 으로 나간다) */
export type Outer = "handshake" | "change_cipher_spec" | "alert" | "application_data";

export interface WireRecord {
  from: Side;
  /** 끝점이 아는 뜻 (예: "Certificate"). 줄에서 엿보는 쪽은 outer 와 len 만 안다(평문이면 visible 도) */
  name: string;
  outer: Outer;
  /** 레코드 머리 5바이트를 뺀 길이 */
  len: number;
  protection: Protection;
  /** 평문이라 줄에서 읽히는 값 */
  visible: readonly string[];
  /** 도착했지만 받는 쪽이 읽지 않음 (앞에서 실패해 끊었다) */
  unread: boolean;
}

export interface EndView {
  /** 지금 보내는 데 쓰는 키 */
  send: Protection;
  /** 지금 받는 데 쓰는 키 */
  recv: Protection;
  version: TlsVersion | null;
  suite: string | null;
  group: string | null;
  alpn: string | null;
}

export interface HttpsState {
  scenario: HttpsScenario;
  host: string;
  trustName: string;
  /** 지금까지 줄에 나간 레코드, 순서대로 */
  records: WireRecord[];
  /** 이번 단계에 나간 레코드의 첫 번호 (records 의 위치). 없으면 null */
  latest: number | null;
  client: EndView;
  server: EndView;
  /** 서버가 보낸 사슬 (클라이언트가 받은 뒤부터) */
  chain: Cert[];
  checks: Check[];
  /** 사슬이 끊긴 발급자 이름 (실패한 검사에서) */
  missing: string | null;
  /** 클라이언트가 응용 데이터를 보내기 전에 끝난 왕복 수 */
  rtt: number;
  alert: { from: Side; description: string; code: number } | null;
  request: string | null;
  response: string | null;
  done: boolean;
  /** 이번 단계에 바뀐 칸 이름 */
  changed: string[];
}

const ALERT_CODE = { bad_certificate: 42, certificate_expired: 45, unknown_ca: 48 } as const;

export const REQUEST_LINE = "GET /hello.txt HTTP/1.1";
export const RESPONSE_LINE = "HTTP/1.1 200 OK";

// ---------------------------------------------------------------- 문구

interface Text {
  start: (s: HttpsScenario, trust: string) => string;
  clientHello13: (len: number) => string;
  serverHello13: (suite: string, group: string, len: number) => string;
  encryptedExtensions: (alpn: string, len: number) => string;
  certificate: (len: number, leaf: number, issuing: number) => string;
  checkPass: (anchor: string) => string;
  checkFail: (missing: string) => string;
  certificateVerify: (len: number) => string;
  serverFinished: (len: number, flight: number) => string;
  clientFinished13: (len: number) => string;
  request13: (len: number) => string;
  response13: (tickets: number, len: number) => string;
  alert: (desc: string, code: number) => string;
  failEnd: () => string;
  clientHello12: (len: number) => string;
  serverHello12: (suite: string, len: number) => string;
  certificate12: (len: number) => string;
  serverKeyExchange: (len: number) => string;
  check12: (anchor: string) => string;
  clientFinished12: (cke: number, fin: number) => string;
  serverFinished12: (nst: number, fin: number) => string;
  request12: (len: number) => string;
  response12: (len: number) => string;
}

const T: Record<Locale, Text> = {
  ko: {
    start: (s, trust) =>
      s === "untrusted"
        ? `TCP 연결이 열렸습니다. 이 클라이언트의 신뢰 저장소에는 ${trust} 만 있고 실험 루트 Example Lab Root CA 는 없습니다.`
        : `클라이언트가 https://shop.example/hello.txt 를 열려고 443번 포트에 TCP 연결을 열었습니다. 신뢰 저장소에는 ${trust} 하나가 있습니다.`,
    clientHello13: (len) =>
      `클라이언트가 평문 ClientHello ${len}바이트를 보냅니다. TLS 1.3 지원, x25519 공개 키, SNI shop.example, ALPN http/1.1 이 들어 있어 엿보는 쪽도 모두 읽습니다.`,
    serverHello13: (suite, group, len) =>
      `서버가 평문 ServerHello ${len}바이트에 TLS 1.3, ${suite}, 자기 ${group} 공개 키를 담아 보냅니다. 두 쪽이 ECDHE 로 같은 비밀을 계산해 핸드셰이크 키를 만듭니다. 뒤의 1바이트 ChangeCipherSpec 은 호환용입니다.`,
    encryptedExtensions: (alpn, len) =>
      `서버가 EncryptedExtensions ${len}바이트를 핸드셰이크 키로 암호화해 보냅니다. 고른 ALPN 값 ${alpn} 같은 확장이 여기 들어 있고, 줄에서는 application_data 레코드로만 보입니다.`,
    certificate: (len, leaf, issuing) =>
      `서버가 암호화한 Certificate ${len}바이트를 보냅니다. shop.example 인증서 ${leaf}바이트와 이를 발급한 Issuing CA 인증서 ${issuing}바이트가 들었고, 루트는 보내지 않습니다.`,
    checkPass: (anchor) =>
      `클라이언트가 사슬을 검사합니다. shop.example 이 SAN 에 있고, 지금이 유효 기간 안이며, Issuing CA 를 거쳐 신뢰 저장소의 ${anchor} 에 닿습니다. 모두 통과입니다.`,
    checkFail: (missing) =>
      `클라이언트가 사슬을 검사합니다. 이름과 기간은 맞지만 Issuing CA 의 발급자 ${missing} 의 인증서가 신뢰 저장소에 없어 실패합니다. 같은 조각으로 온 CertificateVerify 와 Finished 는 읽지 않습니다.`,
    certificateVerify: (len) =>
      `서버가 CertificateVerify ${len}바이트를 보냅니다. 지금까지의 핸드셰이크에 인증서 개인 키로 한 서명이라, 클라이언트는 공개 키로 확인해 상대가 인증서의 주인임을 압니다.`,
    serverFinished: (len, flight) =>
      `서버가 Finished ${len}바이트를 보냅니다. 핸드셰이크 전체의 MAC 이라 메시지가 바뀌었으면 맞지 않습니다. 서버의 보내는 키는 응용 데이터 키로, 받는 키는 핸드셰이크 키로 바뀝니다. 여기까지 ${flight}바이트가 TCP 조각 하나로 왔습니다.`,
    clientFinished13: (len) =>
      `클라이언트가 서버의 Finished 를 확인하고 호환용 ChangeCipherSpec 과 자기 Finished ${len}바이트를 보낸 뒤 응용 데이터 키로 바꿉니다. 왕복 한 번 만에 핸드셰이크가 끝났습니다.`,
    request13: (len) =>
      `클라이언트가 곧바로 HTTP 요청을 보냅니다. GET /hello.txt 와 Host 헤더가 든 66바이트가 ${len}바이트 레코드로 암호화되어, 줄에서는 경로도 Host 도 보이지 않습니다.`,
    response13: (tickets, len) =>
      `서버가 다음 연결에 쓸 세션 티켓 ${tickets}개와 HTTP 응답 ${len}바이트를 보냅니다. 응답은 HTTP/1.1 200 OK 와 본문 hello, tls 로, 평문 HTTP 와 같은 바이트를 암호화했을 뿐입니다.`,
    alert: (desc, code) =>
      `실험의 OpenSSL 클라이언트는 2바이트 평문 레코드로 치명적 경고를 보내고 연결을 닫습니다. 경고 이름은 ${desc}, 번호는 ${code} 입니다. 핸드셰이크가 끝나지 않아 HTTP 요청은 나가지 않았습니다.`,
    failEnd: () =>
      `curl 은 종료 코드 60 을, 자바는 PKIX path building failed 를 냅니다(자바는 경고 레코드 없이 닫습니다). 고치려면 검사를 끄지 말고 루트를 신뢰 저장소에 넣거나 공인 인증서를 씁니다.`,
    clientHello12: (len) =>
      `이번 클라이언트는 TLS 1.2 만 씁니다. 평문 ClientHello ${len}바이트에는 supported_versions 와 key_share 가 없고, SNI 와 ALPN 은 똑같이 보입니다.`,
    serverHello12: (suite, len) =>
      `서버가 ServerHello ${len}바이트로 판과 모음을 고릅니다: TLS 1.2, ${suite}. TLS 1.2 에서는 고른 ALPN http/1.1 도 이 평문 메시지에 담깁니다.`,
    certificate12: (len) =>
      `서버가 Certificate ${len}바이트를 보냅니다. TLS 1.2 에서는 암호화되지 않아 엿보는 쪽도 shop.example 과 Issuing CA 의 인증서를 그대로 읽습니다.`,
    serverKeyExchange: (len) =>
      `서버가 ServerKeyExchange ${len}바이트로 x25519 공개 키에 서명해 보내고, ServerHelloDone 으로 차례를 넘깁니다. 첫 왕복이 끝났습니다.`,
    check12: (anchor) =>
      `클라이언트가 사슬을 검사합니다(이름, 기간, ${anchor} 까지의 사슬 모두 통과). ServerKeyExchange 의 서명도 인증서의 공개 키로 확인합니다.`,
    clientFinished12: (cke, fin) =>
      `클라이언트가 ClientKeyExchange ${cke}바이트로 자기 x25519 공개 키를 보내고, ChangeCipherSpec 뒤 Finished ${fin}바이트부터 암호화합니다. 요청은 서버의 Finished 를 받은 뒤에야 보낼 수 있습니다.`,
    serverFinished12: (nst, fin) =>
      `서버가 평문 NewSessionTicket ${nst}바이트, ChangeCipherSpec, Finished ${fin}바이트를 보냅니다. 두 번째 왕복이 끝났습니다. TLS 1.3 보다 왕복이 하나 더 듭니다.`,
    request12: (len) =>
      `이제 클라이언트가 HTTP 요청 ${len}바이트를 보냅니다. TLS 1.2 의 AES-GCM 레코드에는 명시적 nonce 8바이트와 태그 16바이트가 붙습니다.`,
    response12: (len) =>
      `서버의 응답 ${len}바이트가 옵니다. 내용은 TLS 1.3 장면과 같은 HTTP/1.1 200 OK 입니다.`,
  },
  en: {
    start: (s, trust) =>
      s === "untrusted"
        ? `The TCP connection is open. This client's trust store holds only ${trust}, without the lab root Example Lab Root CA.`
        : `To open https://shop.example/hello.txt, the client has opened a TCP connection to port 443. Its trust store holds ${trust}.`,
    clientHello13: (len) =>
      `The client sends a ClientHello (${len} bytes) in plaintext: TLS 1.3 in supported_versions, an x25519 public key in key_share, shop.example in SNI and http/1.1 in ALPN. Anyone watching can read them all.`,
    serverHello13: (suite, group, len) =>
      `The server answers with a ServerHello (${len} bytes, plaintext): TLS 1.3, ${suite} and its own ${group} public key. Both sides compute the same secret with ECDHE and derive handshake keys. The 1-byte ChangeCipherSpec after it is for compatibility.`,
    encryptedExtensions: (alpn, len) =>
      `The server sends EncryptedExtensions (${len} bytes), encrypted with the handshake keys. The chosen ALPN, ${alpn}, is inside, so the wire shows only an application_data record.`,
    certificate: (len, leaf, issuing) =>
      `The server sends Certificate (${len} bytes, encrypted): the shop.example certificate (${leaf} bytes) and the Issuing CA certificate that issued it (${issuing} bytes). The root is not sent.`,
    checkPass: (anchor) =>
      `The client checks the chain. shop.example is in the SAN, now is within the validity period, and the chain reaches ${anchor} in the trust store through the Issuing CA. All pass.`,
    checkFail: (missing) =>
      `The client checks the chain. The name and period are fine, but ${missing}, which issued the Issuing CA, is not in the trust store, so the chain check fails. The CertificateVerify and Finished from the same segment stay unread.`,
    certificateVerify: (len) =>
      `The server sends CertificateVerify (${len} bytes): a signature over the handshake so far, made with the certificate's private key. Checking it with the public key tells the client the peer really owns the certificate.`,
    serverFinished: (len, flight) =>
      `The server sends Finished (${len} bytes), a MAC over the whole handshake that fails if any message was changed. It switches its sending keys to application data keys and its receiving keys to handshake keys. These ${flight} bytes came in one TCP segment.`,
    clientFinished13: (len) =>
      `The client checks the server's Finished, sends the compatibility ChangeCipherSpec and its own Finished (${len} bytes), and switches to application data keys. The handshake took one round trip.`,
    request13: (len) =>
      `The client sends the HTTP request at once. The 66 bytes with GET /hello.txt and the Host header become a ${len}-byte encrypted record, so the wire shows neither the path nor the Host.`,
    response13: (tickets, len) =>
      `The server sends ${tickets} session tickets for later connections and the HTTP response (${len} bytes): HTTP/1.1 200 OK with the body hello, tls, the same bytes as plain HTTP, only encrypted.`,
    alert: (desc, code) =>
      `The lab's OpenSSL client sends the fatal alert ${desc} (${code}) as a 2-byte plaintext record and closes the connection. The handshake never finished, so no HTTP request was sent.`,
    failEnd: () =>
      `curl exits with code 60 and Java reports PKIX path building failed (Java closed without an alert record). The fix is not to turn checking off but to add the root to the trust store or use a public certificate.`,
    clientHello12: (len) =>
      `This client speaks only TLS 1.2. Its ClientHello (${len} bytes, plaintext) has no supported_versions or key_share, and SNI and ALPN are visible just the same.`,
    serverHello12: (suite, len) =>
      `The server picks TLS 1.2 and ${suite} in its ServerHello (${len} bytes). In TLS 1.2 the chosen ALPN, http/1.1, also travels in this plaintext message.`,
    certificate12: (len) =>
      `The server sends Certificate (${len} bytes). TLS 1.2 does not encrypt it, so anyone watching reads the shop.example and Issuing CA certificates as they are.`,
    serverKeyExchange: (len) =>
      `The server sends its x25519 public key, signed, in ServerKeyExchange (${len} bytes), then hands over the turn with ServerHelloDone. The first round trip is over.`,
    check12: (anchor) =>
      `The client checks the chain (name, period and the chain up to ${anchor} all pass) and also checks the ServerKeyExchange signature with the certificate's public key.`,
    clientFinished12: (cke, fin) =>
      `The client sends its x25519 public key in ClientKeyExchange (${cke} bytes), and after ChangeCipherSpec encrypts from Finished (${fin} bytes) on. It can send the request only after the server's Finished.`,
    serverFinished12: (nst, fin) =>
      `The server sends NewSessionTicket (${nst} bytes, plaintext), ChangeCipherSpec and Finished (${fin} bytes). The second round trip is over: one more than TLS 1.3 needs.`,
    request12: (len) =>
      `Now the client sends the HTTP request (${len} bytes). A TLS 1.2 AES-GCM record carries an 8-byte explicit nonce and a 16-byte tag.`,
    response12: (len) =>
      `The server's response arrives (${len} bytes). Its content is the same HTTP/1.1 200 OK as in the TLS 1.3 scene.`,
  },
};

/** 시나리오마다 클라이언트 설정 */
export function clientFor(scenario: HttpsScenario, locale: Locale): ClientConfig {
  if (scenario === "tls12") return { ...CLIENT, versions: ["TLS 1.2"] };
  if (scenario === "untrusted")
    return {
      ...CLIENT,
      trust: [],
      trustName: locale === "ko" ? "운영체제 기본 루트 목록" : "the OS default roots",
    };
  return CLIENT;
}

// ---------------------------------------------------------------- 돌리기

class Recorder {
  frames: Frame<HttpsState>[] = [];
  s: HttpsState;
  private prev: HttpsState | null = null;

  constructor(scenario: HttpsScenario, c: ClientConfig) {
    const blank: EndView = {
      send: "plain",
      recv: "plain",
      version: null,
      suite: null,
      group: null,
      alpn: null,
    };
    this.s = {
      scenario,
      host: c.host,
      trustName: c.trustName,
      records: [],
      latest: null,
      client: { ...blank },
      server: { ...blank },
      chain: [],
      checks: CHECK_ORDER.map((id) => ({ id, status: "pending" })),
      missing: null,
      rtt: 0,
      alert: null,
      request: null,
      response: null,
      done: false,
      changed: [],
    };
  }

  /** 레코드 하나를 줄에 내보낸다. 이번 단계의 첫 레코드면 latest 로 표시한다 */
  send(
    from: Side,
    name: string,
    outer: Outer,
    len: number,
    protection: Protection,
    visible: readonly string[] = [],
  ) {
    if (this.s.latest === null) this.s.latest = this.s.records.length;
    this.s.records.push({ from, name, outer, len, protection, visible, unread: false });
  }

  push(caption: string) {
    const snap: HttpsState = structuredClone(this.s);
    snap.changed = this.prev ? diff(this.prev, snap) : [];
    this.frames.push({ state: snap, caption });
    this.prev = snap;
    this.s.latest = null;
  }
}

function diff(a: HttpsState, b: HttpsState): string[] {
  const out: string[] = [];
  if (b.records.length !== a.records.length) out.push("records");
  for (const side of ["client", "server"] as const)
    for (const k of ["send", "recv", "version", "suite", "group", "alpn"] as const)
      if (a[side][k] !== b[side][k]) out.push(`${side}.${k}`);
  if (a.chain.length !== b.chain.length) out.push("chain");
  b.checks.forEach((c, i) => {
    if (c.status !== a.checks[i].status) out.push(`check.${c.id}`);
  });
  if (a.rtt !== b.rtt) out.push("rtt");
  if (!a.alert && b.alert) out.push("alert");
  if (a.request !== b.request) out.push("request");
  if (a.response !== b.response) out.push("response");
  return out;
}

const SUITE12_SHORT = "ECDHE-ECDSA-AES256-GCM-SHA384";

function tls13(rec: Recorder, t: Text, c: ClientConfig) {
  const n = negotiate(c, SERVER);
  const s = rec.s;
  const ch = plainRecord(MSG.tls13.clientHello);
  rec.send("C", "ClientHello", "handshake", ch, "plain", [
    `SNI ${c.host}`,
    `ALPN ${c.alpn.join(",")}`,
    `versions ${c.versions.join(",")}`,
    `key_share ${c.keyShares.join(",")}`,
  ]);
  rec.push(t.clientHello13(ch));

  const sh = plainRecord(MSG.tls13.serverHello);
  rec.send("S", "ServerHello", "handshake", sh, "plain", [
    `chosen ${n.version}`,
    `suite ${n.suite}`,
    `group ${n.group}`,
  ]);
  rec.send("S", "ChangeCipherSpec", "change_cipher_spec", 1, "plain");
  for (const side of [s.client, s.server]) {
    side.version = n.version;
    side.suite = n.suite;
    side.group = n.group;
  }
  // ServerHello 를 보낸 서버, 받은 클라이언트 모두 핸드셰이크 키로 (클라이언트의 보내는 키는 Finished 앞에서)
  s.server.send = "handshake";
  s.client.recv = "handshake";
  rec.push(t.serverHello13(n.suite, n.group, sh));

  const ee = sealed13(plainRecord(MSG.tls13.encryptedExtensions));
  rec.send("S", "EncryptedExtensions", "application_data", ee, "handshake");
  s.server.alpn = n.alpn;
  s.client.alpn = n.alpn;
  rec.push(t.encryptedExtensions(n.alpn ?? "-", ee));

  const cert = sealed13(plainRecord(certificateMsg13(n.chain)));
  rec.send("S", "Certificate", "application_data", cert, "handshake");
  s.chain = n.chain.map((x) => ({ ...x }));
  rec.push(t.certificate(cert, n.chain[0].der, n.chain[1].der));

  const v = verifyChain(c.host, n.chain, c.trust, NOW);
  const cv = sealed13(plainRecord(certificateVerifyMsg(MSG.sig13)));
  const fin = sealed13(plainRecord(MSG.tls13.finished));
  if (v.alert) {
    s.checks = [
      { id: "name", status: v.name ? "pass" : "fail" },
      { id: "period", status: v.period ? "pass" : "fail" },
      { id: "chain", status: v.anchor ? "pass" : "fail" },
    ];
    s.missing = v.missing;
    // 서버의 첫 비행은 이미 한 TCP 조각으로 와 있다. 클라이언트는 Certificate 에서 멈추고 나머지를 읽지 않는다
    rec.send("S", "CertificateVerify", "application_data", cv, "handshake");
    rec.send("S", "Finished", "application_data", fin, "handshake");
    for (const r of s.records.slice(-2)) r.unread = true;
    s.server.send = "application";
    s.server.recv = "handshake";
    rec.push(t.checkFail(v.missing ?? "-"));
    // 실험의 OpenSSL 3.0.13 클라이언트는 이 경고를 2바이트 평문 레코드로 보냈다
    rec.send("C", "Alert", "alert", 2, "plain", [`fatal ${v.alert}`]);
    s.alert = { from: "C", description: v.alert, code: ALERT_CODE[v.alert] };
    s.done = true;
    rec.push(t.alert(v.alert, ALERT_CODE[v.alert]));
    rec.push(t.failEnd());
    return;
  }
  s.checks = CHECK_ORDER.map((id) => ({ id, status: "pass" }));
  rec.push(t.checkPass(v.anchor!));

  rec.send("S", "CertificateVerify", "application_data", cv, "handshake");
  rec.push(t.certificateVerify(cv));

  rec.send("S", "Finished", "application_data", fin, "handshake");
  // OpenSSL 서버는 Finished 를 쓴 뒤 읽기 키를 클라이언트 핸드셰이크 키로 바꾼다 (클라이언트 Finished 를 읽으려고)
  s.server.send = "application";
  s.server.recv = "handshake";
  rec.push(t.serverFinished(fin, bytesFrom(s, "S")));

  rec.send("C", "ChangeCipherSpec", "change_cipher_spec", 1, "plain");
  rec.send("C", "Finished", "application_data", fin, "handshake");
  s.client.send = "application";
  s.client.recv = "application";
  s.server.recv = "application";
  s.rtt = 1;
  rec.push(t.clientFinished13(fin));

  const req = sealed13(MSG.httpRequest);
  rec.send("C", "HTTP request", "application_data", req, "application");
  s.request = REQUEST_LINE;
  rec.push(t.request13(req));

  const nst = sealed13(plainRecord(MSG.tls13.newSessionTicket));
  rec.send("S", "NewSessionTicket", "application_data", nst, "application");
  rec.send("S", "NewSessionTicket", "application_data", nst, "application");
  const res = sealed13(MSG.httpResponse);
  rec.send("S", "HTTP response", "application_data", res, "application");
  s.response = RESPONSE_LINE;
  s.done = true;
  rec.push(t.response13(2, res));
}

function tls12(rec: Recorder, t: Text, c: ClientConfig) {
  const n = negotiate(c, SERVER);
  const s = rec.s;
  const ch = plainRecord(MSG.tls12.clientHello);
  rec.send("C", "ClientHello", "handshake", ch, "plain", [
    `SNI ${c.host}`,
    `ALPN ${c.alpn.join(",")}`,
    "version TLS 1.2",
  ]);
  rec.push(t.clientHello12(ch));

  const sh = plainRecord(MSG.tls12.serverHello);
  rec.send("S", "ServerHello", "handshake", sh, "plain", [
    `chosen ${n.version}`,
    `suite ${n.suite}`,
    `ALPN chosen ${n.alpn}`,
  ]);
  for (const side of [s.client, s.server]) {
    side.version = n.version;
    side.suite = n.suite;
    side.alpn = n.alpn;
  }
  rec.push(t.serverHello12(SUITE12_SHORT, sh));

  const cert = plainRecord(certificateMsg12(n.chain));
  rec.send(
    "S",
    "Certificate",
    "handshake",
    cert,
    "plain",
    n.chain.map((x) => `cert ${x.subject}`),
  );
  s.chain = n.chain.map((x) => ({ ...x }));
  rec.push(t.certificate12(cert));

  const ske = plainRecord(serverKeyExchangeMsg(MSG.sig12));
  rec.send("S", "ServerKeyExchange", "handshake", ske, "plain", [`server key ${n.group}`]);
  rec.send("S", "ServerHelloDone", "handshake", plainRecord(MSG.tls12.serverHelloDone), "plain");
  for (const side of [s.client, s.server]) side.group = n.group;
  s.rtt = 1;
  rec.push(t.serverKeyExchange(ske));

  const v = verifyChain(c.host, n.chain, c.trust, NOW);
  if (v.alert) throw new Error(`TLS 1.2 시나리오는 검사를 통과해야 한다: ${v.alert}`);
  s.checks = CHECK_ORDER.map((id) => ({ id, status: "pass" }));
  rec.push(t.check12(v.anchor!));

  const cke = plainRecord(MSG.tls12.clientKeyExchange);
  const fin = sealed12(plainRecord(MSG.tls12.finished));
  rec.send("C", "ClientKeyExchange", "handshake", cke, "plain", [`client key ${n.group}`]);
  rec.send("C", "ChangeCipherSpec", "change_cipher_spec", 1, "plain");
  rec.send("C", "Finished", "handshake", fin, "application");
  s.client.send = "application";
  rec.push(t.clientFinished12(cke, fin));

  const nst = plainRecord(MSG.tls12.newSessionTicket);
  rec.send("S", "NewSessionTicket", "handshake", nst, "plain");
  rec.send("S", "ChangeCipherSpec", "change_cipher_spec", 1, "plain");
  rec.send("S", "Finished", "handshake", fin, "application");
  s.server.send = "application";
  s.server.recv = "application";
  s.client.recv = "application";
  s.rtt = 2;
  rec.push(t.serverFinished12(nst, fin));

  const req = sealed12(MSG.httpRequest);
  rec.send("C", "HTTP request", "application_data", req, "application");
  s.request = REQUEST_LINE;
  rec.push(t.request12(req));

  const res = sealed12(MSG.httpResponse);
  rec.send("S", "HTTP response", "application_data", res, "application");
  s.response = RESPONSE_LINE;
  s.done = true;
  rec.push(t.response12(res));
}

export function httpsFrames(scenario: HttpsScenario, locale: Locale): Frame<HttpsState>[] {
  const t = T[locale];
  const c = clientFor(scenario, locale);
  const rec = new Recorder(scenario, c);
  rec.push(t.start(scenario, c.trustName));
  if (scenario === "tls12") tls12(rec, t, c);
  else tls13(rec, t, c);
  return rec.frames;
}

/** 줄을 엿보는 쪽이 읽는 평문 값 (지금까지의 레코드에서) */
export function observerView(s: HttpsState): string[] {
  return [...new Set(s.records.flatMap((r) => r.visible))];
}

/** 레코드 머리를 넣은, 한쪽이 보낸 바이트 합 */
export function bytesFrom(s: HttpsState, from: Side): number {
  return s.records.filter((r) => r.from === from).reduce((n, r) => n + RECORD_HEADER + r.len, 0);
}

const OUTER_SHORT: Record<Outer, string> = {
  handshake: "hs",
  change_cipher_spec: "ccs",
  alert: "alert",
  application_data: "app",
};

/** SVG aria-label 과 e2e 에 쓰는 한 줄 요약 */
export function stateLine(s: HttpsState): string {
  const last =
    s.latest === null
      ? "-"
      : s.records
          .slice(s.latest)
          .map((r) => `${r.from}:${r.name}/${OUTER_SHORT[r.outer]}${r.len}`)
          .join(",");
  const checks = s.checks.map((c) => `${c.id}=${c.status}`).join(" ");
  return [
    `last ${last}`,
    `client ${s.client.send}/${s.client.recv}`,
    `server ${s.server.send}/${s.server.recv}`,
    `rtt ${s.rtt}`,
    checks,
    s.alert ? `alert ${s.alert.description}` : "alert -",
    s.response ? `http ${s.response}` : s.request ? `http ${s.request}` : "http -",
  ].join("; ");
}

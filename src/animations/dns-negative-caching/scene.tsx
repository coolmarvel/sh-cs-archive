"use client";

// 없다는 답도 캐시한다 (NET-007): NXDOMAIN 부정 캐시와 빈 답 구역(NXDOMAIN / NODATA / 위임 안내) 구별.
import {
  Block,
  Board,
  Card,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type BoardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type NegativeCacheState } from "./frames";

export function DnsNegativeCachingScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "부정 캐시와 빈 답 구역 판별" : "Negative caching and empty-Answer replies"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: NegativeCacheState, v) => {
        if (s.mode === "nx") {
          const pc: Point = v.pick({ x: 112, y: 138 }, { x: 68, y: 88 });
          const res: Point = v.pick({ x: 440, y: 138 }, { x: 200, y: 88 });
          const ns1: Point = v.pick({ x: 822, y: 138 }, { x: 332, y: 88 });
          const dsz = v.pick(72, 46);
          const off = v.pick(46, 30);

          const isAsk = s.step === "ask";
          const isNx = s.step === "nx-reply";
          const isCached = s.step === "cached";
          const isReAsk = s.step === "re-ask";
          const isHit = s.step === "hit-nx";

          const leftReturn = isCached || isHit;
          const leftActive = isCached || isReAsk || isHit;
          const rightActive = isAsk || isNx;

          const rows: BoardRow[] =
            s.cachedTtl !== null
              ? [
                  {
                    key: "nx-row",
                    cells: ["(wwww.example.com, IN)", "NXDOMAIN", `${s.cachedTtl}s`],
                    tone: isHit ? "danger" : isCached ? "focus" : "idle",
                    lift: isCached || isHit,
                  },
                ]
              : [];

          const cols = v.narrow
            ? [
                { label: ko ? "열쇠" : "Key", w: 170 },
                { label: ko ? "응답" : "Reply", w: 94 },
                { label: "TTL", w: 72 },
              ]
            : [
                { label: ko ? "열쇠" : "Key", w: 206 },
                { label: ko ? "응답" : "Reply", w: 110 },
                { label: "TTL", w: 80 },
              ];

          return (
            <>
              <Pill
                key="time"
                x={v.pick(440, 200)}
                y={v.pick(56, 28)}
                text={ko ? `경과 시간 t = ${s.elapsed}초` : `Elapsed t = ${s.elapsed}s`}
                tone={s.elapsed > 0 ? "focus" : "idle"}
                size={v.pick(17, 12.5)}
              />

              <Wire
                key="w-left"
                from={leftReturn ? { x: res.x - off, y: res.y } : { x: pc.x + off, y: pc.y }}
                to={leftReturn ? { x: pc.x + off, y: pc.y } : { x: res.x - off, y: res.y }}
                tone={leftReturn ? "danger" : isReAsk ? "active" : "idle"}
                active={leftActive}
                arrow={leftActive}
                dim={isAsk || isNx}
              />

              <Wire
                key="w-right"
                from={isNx ? { x: ns1.x - off, y: ns1.y } : { x: res.x + off, y: res.y }}
                to={isNx ? { x: res.x + off, y: res.y } : { x: ns1.x - off, y: ns1.y }}
                tone={isNx ? "danger" : isAsk ? "active" : "idle"}
                active={rightActive}
                arrow={rightActive}
                dim={isReAsk || isHit}
              />

              <Device
                key="dev-pc"
                kind="pc"
                x={pc.x}
                y={pc.y}
                size={dsz}
                label={ko ? "내 PC" : "My PC"}
                labelSize={v.pick(17, 13)}
                tone={leftReturn ? "danger" : isReAsk ? "active" : "idle"}
                lift={leftActive}
              />
              <Device
                key="dev-res"
                kind="router"
                x={res.x}
                y={res.y}
                size={dsz}
                label={ko ? "재귀 리졸버" : "Resolver"}
                labelSize={v.pick(17, 13)}
                tone={isHit || isCached ? "danger" : "teal"}
                lift
              />
              <Device
                key="dev-ns1"
                kind="server"
                x={ns1.x}
                y={ns1.y}
                size={dsz}
                label="ns1.example.com"
                labelSize={v.pick(16, 12.5)}
                tone={isNx ? "danger" : isAsk ? "active" : "idle"}
                lift={rightActive}
              />

              {isAsk ? (
                <Block
                  key="pkt-ask"
                  x={v.pick(632, 200)}
                  y={v.pick(248, 170)}
                  w={v.pick(248, 290)}
                  h={v.pick(54, 48)}
                  depth={v.pick(8, 6)}
                  tone="active"
                  lift
                  label="wwww.example.com A"
                  sub={ko ? "질의 (오타)" : "Query (typo)"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={res}
                />
              ) : null}

              {isNx ? (
                <Block
                  key="pkt-nx"
                  x={v.pick(632, 200)}
                  y={v.pick(248, 170)}
                  w={v.pick(266, 314)}
                  h={v.pick(54, 48)}
                  depth={v.pick(8, 6)}
                  tone="danger"
                  lift
                  label="RCODE 3 (NXDOMAIN)"
                  sub="Authority: SOA · TTL 900"
                  mono
                  size={v.pick(17, 13.5)}
                  from={ns1}
                />
              ) : null}

              {isCached ? (
                <Block
                  key="pkt-cached"
                  x={v.pick(276, 200)}
                  y={v.pick(248, 170)}
                  w={v.pick(250, 314)}
                  h={v.pick(54, 48)}
                  depth={v.pick(8, 6)}
                  tone="danger"
                  lift
                  label="NXDOMAIN · SOA 900"
                  sub={ko ? "캐시에 저장 후 응답" : "Cached and returned"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={res}
                />
              ) : null}

              {isReAsk ? (
                <Block
                  key="pkt-reask"
                  x={v.pick(276, 200)}
                  y={v.pick(248, 170)}
                  w={v.pick(248, 290)}
                  h={v.pick(54, 48)}
                  depth={v.pick(8, 6)}
                  tone="active"
                  lift
                  label="wwww.example.com A"
                  sub={ko ? "30초 뒤 다시 질의" : "Asked again at t=30s"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={pc}
                />
              ) : null}

              {isHit ? (
                <Block
                  key="pkt-hit"
                  x={v.pick(276, 200)}
                  y={v.pick(248, 170)}
                  w={v.pick(266, 316)}
                  h={v.pick(54, 48)}
                  depth={v.pick(8, 6)}
                  tone="danger"
                  lift
                  label="NXDOMAIN · SOA 870"
                  sub={ko ? "부정 캐시 적중" : "Negative cache hit"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={res}
                />
              ) : null}

              <Card
                key="soa-rule"
                x={v.pick(244, 200)}
                y={v.pick(402, 266)}
                w={v.pick(336, 336)}
                size={v.pick(16, 12.5)}
                depth={v.pick(9, 5)}
                title={ko ? "부정 캐시 TTL 규칙 (RFC 2308)" : "Negative TTL rule (RFC 2308)"}
                rows={[
                  { name: "SOA TTL", value: "3600s" },
                  { name: "SOA MIN", value: "900s", tone: isNx ? "focus" : undefined },
                  {
                    name: ko ? "작은 값" : "Smaller",
                    value: "min(3600, 900) = 900s",
                    tone: isNx || isCached ? "danger" : undefined,
                  },
                ]}
              />

              <Board
                key="neg-cache"
                x={v.pick(682, 200)}
                y={v.pick(402, 384)}
                cols={cols}
                rows={rows}
                slots={1}
                size={v.pick(16, 12.5)}
                title={ko ? "리졸버 부정 캐시" : "Resolver negative cache"}
              />
            </>
          );
        }

        // compare scenario
        const f = s.focus;
        const badgeText =
          f === "all"
            ? ko
              ? "셋 다 Answer 가 비어 있다 -> RCODE 와 Authority 를 본다"
              : "All three have empty Answer -> inspect RCODE and Authority"
            : f === "nxdomain"
              ? ko
                ? "NXDOMAIN: 이름 자체가 없음 · 열쇠 (이름, IN)"
                : "NXDOMAIN: name does not exist · key (name, IN)"
              : f === "nodata"
                ? ko
                  ? "NODATA: 이름은 있고 종류만 없음 · 열쇠 (이름, 종류, IN)"
                  : "NODATA: name exists, type missing · key (name, type, IN)"
                : ko
                  ? "위임 안내: 부정 응답 아님 · 다음 서버로 이동"
                  : "Referral: not negative · ask the delegated server";

        const badgeTone =
          f === "nxdomain"
            ? "danger"
            : f === "nodata"
              ? "focus"
              : f === "referral"
                ? "teal"
                : "idle";

        return (
          <>
            <Card
              key="card-nx"
              x={v.pick(184, 200)}
              y={v.pick(248, 92)}
              w={v.pick(256, 344)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(9, 5)}
              lift={f === "nxdomain"}
              dim={f !== "all" && f !== "nxdomain"}
              title="NXDOMAIN"
              rows={
                v.narrow
                  ? [
                      {
                        name: "RCODE",
                        value: "3 (NXDOMAIN)",
                        tone: f === "nxdomain" ? "danger" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty" },
                      {
                        name: "Authority",
                        value: "SOA (min TTL)",
                        tone: f === "nxdomain" ? "danger" : undefined,
                      },
                    ]
                  : [
                      {
                        name: "RCODE",
                        value: "3 (NXDOMAIN)",
                        tone: f === "nxdomain" ? "danger" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty", mono: false },
                      {
                        name: "Authority",
                        value: "SOA",
                        tone: f === "nxdomain" ? "danger" : undefined,
                      },
                      { name: ko ? "열쇠" : "Key", value: ko ? "(이름, IN)" : "(name, IN)" },
                    ]
              }
            />

            <Card
              key="card-nd"
              x={v.pick(480, 200)}
              y={v.pick(248, 200)}
              w={v.pick(256, 344)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(9, 5)}
              lift={f === "nodata"}
              dim={f !== "all" && f !== "nodata"}
              title="NODATA"
              rows={
                v.narrow
                  ? [
                      {
                        name: "RCODE",
                        value: "0 (NOERROR)",
                        tone: f === "nodata" ? "focus" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty" },
                      {
                        name: "Authority",
                        value: "SOA (or SOA+NS)",
                        tone: f === "nodata" ? "focus" : undefined,
                      },
                    ]
                  : [
                      {
                        name: "RCODE",
                        value: "0 (NOERROR)",
                        tone: f === "nodata" ? "focus" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty", mono: false },
                      {
                        name: "Authority",
                        value: "SOA (SOA+NS)",
                        tone: f === "nodata" ? "focus" : undefined,
                      },
                      {
                        name: ko ? "열쇠" : "Key",
                        value: ko ? "(이름, 종류, IN)" : "(name, type, IN)",
                      },
                    ]
              }
            />

            <Card
              key="card-ref"
              x={v.pick(776, 200)}
              y={v.pick(248, 308)}
              w={v.pick(256, 344)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(9, 5)}
              lift={f === "referral"}
              dim={f !== "all" && f !== "referral"}
              title={ko ? "위임 안내 (Referral)" : "Referral"}
              rows={
                v.narrow
                  ? [
                      {
                        name: "RCODE",
                        value: "0 (NOERROR)",
                        tone: f === "referral" ? "teal" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty" },
                      {
                        name: "Authority",
                        value: ko ? "NS 만 있음" : "NS only",
                        tone: f === "referral" ? "teal" : undefined,
                      },
                    ]
                  : [
                      {
                        name: "RCODE",
                        value: "0 (NOERROR)",
                        tone: f === "referral" ? "teal" : undefined,
                      },
                      { name: "Answer", value: ko ? "비어 있음" : "Empty", mono: false },
                      {
                        name: "Authority",
                        value: ko ? "NS 만 있음" : "NS only",
                        tone: f === "referral" ? "teal" : undefined,
                      },
                      {
                        name: ko ? "뜻" : "Next",
                        value: ko ? "다음 서버로" : "Ask next zone",
                        mono: false,
                      },
                    ]
              }
            />

            <Pill
              key="verdict"
              x={v.pick(480, 200)}
              y={v.pick(438, 404)}
              text={badgeText}
              tone={badgeTone}
              size={v.pick(17, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

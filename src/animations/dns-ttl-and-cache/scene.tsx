"use client";

// TTL 과 캐시 (NET-007): 캐시 안에서 줄어드는 TTL, 위임 NS 캐시, 전파 지연.
import {
  Block,
  Board,
  Device,
  Gauge,
  Pill,
  ScenePlayer,
  Wire,
  Zone,
  type BoardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type TtlCacheState } from "./frames";

export function DnsTtlAndCacheScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "TTL 카운트다운과 캐시 전파" : "TTL countdown and cache propagation"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: TtlCacheState, v) => {
        if (s.mode === "ttl") {
          const pc: Point = v.pick({ x: 112, y: 148 }, { x: 68, y: 92 });
          const res: Point = v.pick({ x: 420, y: 148 }, { x: 200, y: 92 });
          const ns1: Point = v.pick({ x: 822, y: 148 }, { x: 332, y: 92 });
          const dsz = v.pick(74, 46);
          const off = v.pick(46, 30);

          const isHit = s.step === "hit";
          const isSkip = s.step === "skip-root";
          const isExp = s.step === "expired";
          const isRefetch = s.step === "refetch";

          const rows: BoardRow[] = [];
          if (s.wwwTtl !== null) {
            rows.push({
              key: "www",
              cells: ["www.example.com A", "203.0.113.80", `${s.wwwTtl}s`],
              tone: isHit || isRefetch ? "done" : "active",
              lift: isHit || isRefetch,
            });
          }
          rows.push({
            key: "ns",
            cells: ["example.com NS", "ns1 (glue)", `${s.nsTtl}s`],
            tone: isSkip || isRefetch ? "focus" : "teal",
            lift: isSkip,
          });

          const cols = v.narrow
            ? [
                { label: ko ? "이름" : "Name", w: 142 },
                { label: ko ? "값" : "Value", w: 116 },
                { label: "TTL", w: 78 },
              ]
            : [
                { label: ko ? "이름" : "Name", w: 196 },
                { label: ko ? "값" : "Value", w: 154 },
                { label: "TTL", w: 96 },
              ];

          return (
            <>
              <Pill
                key="time"
                x={v.pick(420, 200)}
                y={v.pick(58, 30)}
                text={ko ? `경과 시간 t = ${s.elapsed}초` : `Elapsed t = ${s.elapsed}s`}
                tone={isExp ? "danger" : "idle"}
                size={v.pick(17, 13)}
              />

              <Wire
                key="w-left"
                from={isHit ? { x: res.x - off, y: res.y } : { x: pc.x + off, y: pc.y }}
                to={isHit ? { x: pc.x + off, y: pc.y } : { x: res.x - off, y: res.y }}
                tone={isHit ? "done" : "idle"}
                active={isHit}
                arrow={isHit}
                dim={isSkip || isRefetch}
              />

              <Wire
                key="w-right"
                from={isRefetch ? { x: ns1.x - off, y: ns1.y } : { x: res.x + off, y: res.y }}
                to={isRefetch ? { x: res.x + off, y: res.y } : { x: ns1.x - off, y: ns1.y }}
                tone={isRefetch ? "done" : isSkip ? "focus" : "idle"}
                active={isSkip || isRefetch}
                arrow={isSkip || isRefetch}
                dim={isHit || isExp}
              />

              <Device
                key="dev-pc"
                kind="pc"
                x={pc.x}
                y={pc.y}
                size={dsz}
                label={ko ? "내 PC" : "My PC"}
                labelSize={v.pick(17, 13)}
                tone={isHit ? "done" : "idle"}
                lift={isHit}
              />
              <Device
                key="dev-res"
                kind="router"
                x={res.x}
                y={res.y}
                size={dsz}
                label={ko ? "재귀 리졸버" : "Resolver"}
                labelSize={v.pick(17, 13)}
                tone={isExp ? "danger" : isHit || isRefetch ? "done" : "teal"}
                lift={s.step !== "stored"}
              />
              <Device
                key="dev-ns1"
                kind="server"
                x={ns1.x}
                y={ns1.y}
                size={dsz}
                label="ns1.example.com"
                labelSize={v.pick(16, 12.5)}
                tone={isRefetch ? "done" : isSkip ? "focus" : "idle"}
                lift={isSkip || isRefetch}
              />

              {isHit ? (
                <Block
                  key="pkt-hit"
                  x={v.pick(266, 146)}
                  y={v.pick(254, 174)}
                  w={v.pick(220, 224)}
                  h={v.pick(56, 48)}
                  depth={v.pick(8, 6)}
                  tone="done"
                  lift
                  label="203.0.113.80"
                  sub={ko ? "캐시 적중 · TTL 180" : "Cache hit · TTL 180"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={res}
                />
              ) : null}

              {isSkip ? (
                <Block
                  key="pkt-skip"
                  x={v.pick(622, 248)}
                  y={v.pick(254, 174)}
                  w={v.pick(246, 244)}
                  h={v.pick(56, 48)}
                  depth={v.pick(8, 6)}
                  tone="focus"
                  lift
                  label="shop.example.com A"
                  sub={ko ? "루트 생략 · 곧장 ns1" : "Skip root · direct ns1"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={res}
                />
              ) : null}

              {isRefetch ? (
                <Block
                  key="pkt-refetch"
                  x={v.pick(622, 248)}
                  y={v.pick(254, 174)}
                  w={v.pick(240, 232)}
                  h={v.pick(56, 48)}
                  depth={v.pick(8, 6)}
                  tone="done"
                  lift
                  label="203.0.113.80"
                  sub={ko ? "다시 받아 옴 · TTL 300" : "Refetched · TTL 300"}
                  mono
                  size={v.pick(17, 13.5)}
                  from={ns1}
                />
              ) : null}

              <Board
                key="cache"
                x={v.pick(354, 200)}
                y={v.pick(398, 286)}
                cols={cols}
                rows={rows}
                slots={2}
                size={v.pick(16, 13)}
                title={ko ? "리졸버 캐시" : "Resolver cache"}
              />

              <Gauge
                key="ttl-bar"
                x={v.pick(762, 200)}
                y={v.pick(398, 404)}
                w={v.pick(248, 320)}
                h={v.pick(24, 18)}
                value={(s.wwwTtl ?? 0) / 300}
                tone={isExp ? "danger" : isHit ? "focus" : "done"}
                label={
                  s.wwwTtl === null
                    ? ko
                      ? "www A TTL: 0초 (만료)"
                      : "www A TTL: 0s (expired)"
                    : ko
                      ? `www A 남은 TTL: ${s.wwwTtl} / 300초`
                      : `www A TTL left: ${s.wwwTtl} / 300s`
                }
                size={v.pick(17, 13)}
              />
            </>
          );
        }

        // propagation scenario
        const isUpdated = s.step === "updated";
        const isSplit = s.step === "split";
        const isConv = s.step === "converged";

        const authPos: Point = v.pick({ x: 356, y: 112 }, { x: 96, y: 74 });
        const zoneA: Point = v.pick({ x: 248, y: 348 }, { x: 106, y: 294 });
        const zoneB: Point = v.pick({ x: 712, y: 348 }, { x: 294, y: 294 });

        return (
          <>
            <Wire
              key="w-a"
              from={v.pick({ x: 356, y: 186 }, { x: 172, y: 120 })}
              to={v.pick({ x: 248, y: 236 }, { x: 106, y: 180 })}
              tone={isConv ? "done" : "idle"}
              active={isConv}
              arrow={isConv}
              dim={isUpdated || isSplit}
            />
            <Wire
              key="w-b"
              from={v.pick({ x: 594, y: 150 }, { x: 228, y: 120 })}
              to={v.pick({ x: 712, y: 236 }, { x: 294, y: 180 })}
              tone={isSplit ? "done" : "idle"}
              active={isSplit}
              arrow={isSplit}
              dim={s.step === "before" || isUpdated}
            />

            <Device
              key="dev-auth"
              kind="server"
              x={authPos.x}
              y={authPos.y}
              size={v.pick(74, 46)}
              label="ns1.example.com"
              labelSize={v.pick(16, 12.5)}
              tone={isUpdated ? "focus" : "done"}
              lift={isUpdated}
            />

            <Block
              key="auth-val"
              x={v.pick(594, 276)}
              y={v.pick(112, 74)}
              w={v.pick(262, 188)}
              h={v.pick(66, 52)}
              depth={v.pick(9, 6)}
              tone={s.step === "before" ? "active" : "done"}
              lift={isUpdated}
              label={s.authIp}
              sub={ko ? "권한 서버 원본 (TTL 300)" : "Authoritative (TTL 300)"}
              mono
              size={v.pick(19, 14)}
            />

            <Zone
              key="zone-a"
              x={zoneA.x}
              y={zoneA.y}
              w={v.pick(352, 168)}
              h={v.pick(220, 224)}
              label={ko ? "리졸버 A" : "Resolver A"}
              tone={isSplit ? "danger" : isConv ? "done" : "active"}
              on={isSplit || isConv}
              size={v.pick(18, 13.5)}
            />
            <Block
              key="val-a"
              x={zoneA.x}
              y={v.pick(316, 266)}
              w={v.pick(286, 146)}
              h={v.pick(64, 58)}
              depth={v.pick(8, 5)}
              tone={isConv ? "done" : isSplit || isUpdated ? "focus" : "active"}
              lift={isSplit || isConv}
              label={s.resAIp}
              sub={
                isConv ? (ko ? "새로 받아 옴" : "Refetched") : ko ? "캐시의 옛 값" : "Cached old IP"
              }
              mono
              size={v.pick(18, 13)}
            />
            <Gauge
              key="g-a"
              x={zoneA.x}
              y={v.pick(414, 366)}
              w={v.pick(264, 136)}
              h={v.pick(20, 16)}
              value={s.resATtl / 300}
              tone={isConv ? "done" : "focus"}
              label={`TTL ${s.resATtl}s`}
              size={v.pick(16, 12.5)}
            />

            <Zone
              key="zone-b"
              x={zoneB.x}
              y={zoneB.y}
              w={v.pick(352, 168)}
              h={v.pick(220, 224)}
              label={ko ? "리졸버 B" : "Resolver B"}
              tone={isSplit || isConv ? "done" : "idle"}
              on={isSplit}
              size={v.pick(18, 13.5)}
            />
            <Block
              key="val-b"
              x={zoneB.x}
              y={v.pick(316, 266)}
              w={v.pick(286, 146)}
              h={v.pick(64, 58)}
              depth={s.resBIp ? v.pick(8, 5) : 0}
              tone={s.resBIp ? "done" : "ghost"}
              lift={isSplit}
              label={s.resBIp ?? (ko ? "캐시 비어 있음" : "Cache empty")}
              sub={s.resBIp ? (ko ? "새 값 받아 옴" : "Fetched new IP") : undefined}
              mono={Boolean(s.resBIp)}
              size={v.pick(18, 13)}
            />
            <Gauge
              key="g-b"
              x={zoneB.x}
              y={v.pick(414, 366)}
              w={v.pick(264, 136)}
              h={v.pick(20, 16)}
              value={s.resBTtl / 300}
              tone={s.resBIp ? "done" : "idle"}
              label={s.resBIp ? `TTL ${s.resBTtl}s` : "TTL -"}
              size={v.pick(16, 12.5)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

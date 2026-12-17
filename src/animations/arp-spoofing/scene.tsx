"use client";

// ARP 를 믿을 수 있을까 (NET-005): 왼쪽에 A 와 그 캐시, 오른쪽 두 갈래 끝에 라우터와 다른 장비.
// 세 장면이 같은 그림이라 "누가 보낸 말인가"와 "줄이 고정인가"만 달라 보인다.
import { Block, Card, Cross, Device, Say, ScenePlayer, Wire, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { ROUTER_IP, ROUTER_MAC, describe, scenarios } from "./frames";

export function ArpSpoofingScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "ARP 의 덮어쓰기: 누구의 말이든" : "ARP overwrites, whoever is speaking"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const a = v.pick({ x: 208, y: 336 }, { x: 200, y: 166 });
        const fork = v.pick({ x: 550, y: 336 }, { x: 200, y: 266 });
        const router = v.pick({ x: 808, y: 130 }, { x: 88, y: 370 });
        const other = v.pick({ x: 808, y: 392 }, { x: 312, y: 370 });
        const bendTo = (p: { x: number; y: number }) =>
          v.pick([{ x: fork.x, y: p.y }], [{ x: p.x, y: fork.y }]);
        const claimAt = v.pick({ x: 400, y: 336 }, { x: 200, y: 231 });
        const claimW = v.pick(214, 160);
        const claimH = v.pick(76, 46);
        const dataAt = {
          router: v.pick({ x: 662, y: 130 }, { x: 88, y: 306 }),
          other: v.pick({ x: 662, y: 392 }, { x: 312, y: 306 }),
        };
        const honest = s.other?.kind === "router";
        const changed = s.cache.mac !== ROUTER_MAC;
        const speaking = s.claim !== null && !s.claim.refused;
        // 거짓을 말하기 전의 PC 는 평범한 PC 다
        const otherTone: Tone = honest ? "done" : s.claim || changed ? "danger" : "idle";
        const note = v.pick({ x: 208, y: 138 }, { x: 186, y: 68 });
        const noteW = v.pick(318, 246);
        const lock = v.pick({ x: 428, y: 138 }, { x: 346, y: 68 });
        return (
          <>
            {/* 갈래마다 한 줄로 그리면 나중 선이 함께 쓰는 줄기를 덮는다. 줄기를 따로 그린다 */}
            <Wire key="trunk" from={a} to={fork} />
            <Wire key="w-router" from={fork} bend={bendTo(router)} to={router} dim={!s.router} />
            {s.other ? <Wire key="w-other" from={fork} bend={bendTo(other)} to={other} /> : null}
            {/* 빛은 말이나 데이터가 가는 쪽으로 흐른다 */}
            {speaking ? (
              <Wire
                key="flow-claim"
                from={other}
                bend={[...bendTo(other), fork]}
                to={a}
                tone={otherTone}
                active
              />
            ) : null}
            {s.data ? (
              <Wire
                key={`flow-data-${s.data}`}
                from={a}
                bend={[fork, ...bendTo(s.data === "router" ? router : other)]}
                to={s.data === "router" ? router : other}
                active
              />
            ) : null}
            {s.claim ? (
              <Block
                key="claim"
                x={claimAt.x}
                y={claimAt.y}
                w={claimW}
                h={claimH}
                depth={v.pick(11, 7)}
                tone={s.claim.refused ? "idle" : otherTone}
                label={ROUTER_IP}
                sub={s.claim.mac}
                size={v.pick(23, 16)}
                from={other}
                via={[other, ...bendTo(other), fork, claimAt]}
              />
            ) : null}
            {s.data ? (
              <Block
                key="data"
                x={dataAt[s.data].x}
                y={dataAt[s.data].y}
                w={v.pick(112, 78)}
                h={v.pick(52, 32)}
                depth={v.pick(10, 6)}
                tone="active"
                mono={false}
                label={ko ? "데이터" : "data"}
                size={v.pick(20, 14)}
                from={a}
                via={[a, fork, ...bendTo(s.data === "router" ? router : other), dataAt[s.data]]}
              />
            ) : null}
            <Device
              key="a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={v.pick(116, 66)}
              label={v.narrow ? undefined : "A"}
              sub={v.narrow ? undefined : "192.168.0.10"}
              labelSize={21}
              tone="active"
            />
            {v.narrow ? <Say key="a-name" x={154} y={166} text="A" size={16} anchor="end" /> : null}
            <Device
              key="router"
              kind="router"
              x={router.x}
              y={router.y}
              size={v.pick(112, 70)}
              label={ko ? "라우터" : "Router"}
              sub={ROUTER_MAC}
              labelSize={v.pick(21, 15)}
              tone={s.data === "router" ? "active" : "idle"}
              lift={s.data === "router"}
              dim={!s.router}
              after={s.data === "router" ? 1 : 0}
            />
            {s.other ? (
              <Device
                key="other"
                kind={s.other.kind}
                x={other.x}
                y={other.y}
                size={v.pick(112, 70)}
                label={honest ? (ko ? "새 라우터" : "New router") : ko ? "다른 PC" : "Another PC"}
                sub={s.other.mac}
                labelSize={v.pick(21, 15)}
                tone={otherTone}
                lift={s.data === "other"}
                after={s.data === "other" ? 1 : 0}
              />
            ) : null}
            <Card
              key="cache"
              x={note.x}
              y={note.y}
              w={noteW}
              size={v.pick(20, 14)}
              tone="dark"
              title={ko ? "A 의 ARP 캐시" : "A's ARP cache"}
              rows={[
                { name: "IP", value: ROUTER_IP },
                {
                  name: "MAC",
                  value: s.cache.mac,
                  tone: changed ? otherTone : s.cache.permanent ? "violet" : undefined,
                },
              ]}
            />
            {s.cache.permanent ? (
              <Device
                key="lock"
                kind="lock"
                x={lock.x}
                y={lock.y}
                size={v.pick(84, 46)}
                label={v.narrow ? undefined : ko ? "고정" : "Fixed"}
                labelSize={19}
                tone="violet"
                lift={s.claim?.refused}
              />
            ) : null}
            {s.claim?.refused ? (
              <Cross
                key="refused"
                x={claimAt.x + claimW / 2}
                y={claimAt.y - claimH / 2}
                r={v.pick(22, 14)}
                after={0}
              />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}

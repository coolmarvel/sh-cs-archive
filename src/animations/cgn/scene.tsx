"use client";

// NAT 뒤의 NAT (NET-008): 망 셋을 나란히 두고 NAT 둘이 그 사이에 선다. 카드는 경계를 넘을 때마다 주소가 바뀐다.
// 넓은 쪽은 왼쪽이 집, 좁은 쪽은 아래가 집이다.
import {
  Card,
  Cross,
  Device,
  Pill,
  Say,
  ScenePlayer,
  Wire,
  Zone,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type Band } from "./frames";

export function CgnScene() {
  const ko = useLocale() === "ko";
  return (
    <ScenePlayer
      title={ko ? "NAT 가 둘이면: 집 공유기와 CGN" : "Two NATs in a row: home router and CGN"}
      scenarios={scenarios(ko ? "ko" : "en")}
      describe={describe}
    >
      {(s, v) => {
        const p = s.packet;
        const bands: {
          id: Band;
          name: string;
          range: string;
          tone: "active" | "teal" | "violet";
          at: Point;
          w: number;
          h: number;
          card: Point;
        }[] = [
          {
            id: "home",
            name: ko ? "우리 집" : "Our home",
            range: "192.168.0.0/24",
            tone: "active",
            at: v.pick({ x: 158, y: 270 }, { x: 200, y: 388 }),
            w: v.pick(236, 372),
            h: v.pick(372, 116),
            card: v.pick({ x: 154, y: 174 }, { x: 250, y: 389 }),
          },
          {
            id: "isp",
            name: ko ? "사업자 망" : "Provider network",
            range: "100.64.0.0/10",
            tone: "teal",
            at: v.pick({ x: 480, y: 270 }, { x: 200, y: 230 }),
            w: v.pick(236, 372),
            h: v.pick(372, 116),
            card: v.pick({ x: 476, y: 174 }, { x: 250, y: 231 }),
          },
          {
            id: "net",
            name: ko ? "인터넷" : "Internet",
            range: ko ? "공인 주소" : "public addresses",
            tone: "violet",
            at: v.pick({ x: 802, y: 270 }, { x: 200, y: 72 }),
            w: v.pick(236, 372),
            h: v.pick(372, 116),
            card: v.pick({ x: 798, y: 174 }, { x: 250, y: 73 }),
          },
        ];
        const pc = v.pick({ x: 116, y: 294 }, { x: 66, y: 382 });
        const home = v.pick({ x: 319, y: 286 }, { x: 66, y: 311 });
        const cgn = v.pick({ x: 641, y: 286 }, { x: 66, y: 153 });
        const far = v.pick({ x: 844, y: 294 }, { x: 66, y: 78 });
        const line = [pc, home, cgn, far].map((d) => ({ x: d.x, y: v.pick(292, d.y) }));
        const farName = s.inbound ? (ko ? "손님" : "Guest") : ko ? "서버" : "Server";
        const homeName = ko ? "집 공유기" : v.narrow ? "Home router" : "Router";
        const cardOf = (b: Band) => bands.find((x) => x.id === b)!.card;
        // 이번 단계에 빛나는 선: 카드가 지금 있는 망
        const legs: Band[] = ["home", "isp", "net"];
        return (
          <>
            {bands.map((b) => (
              <Zone
                key={`band-${b.id}`}
                x={b.at.x}
                y={b.at.y}
                w={b.w}
                h={b.h}
                label={b.name}
                size={v.pick(19, 14)}
                tone={b.tone}
                on={p?.band === b.id}
              />
            ))}
            {bands.map((b) => (
              <Say
                key={`range-${b.id}`}
                x={v.pick(b.at.x, 246)}
                y={v.pick(430, b.card.y + 35)}
                text={b.range}
                size={v.pick(17, 13)}
                mono={b.range.includes("/")}
                tone={b.tone}
              />
            ))}
            {legs.map((id, i) => (
              <Wire
                key={`leg-${id}`}
                from={line[i]}
                to={line[i + 1]}
                tone={bands[i].tone}
                active={p?.band === id && !s.blocked}
              />
            ))}
            <Device
              key="pc"
              kind="pc"
              x={pc.x}
              y={pc.y}
              size={v.pick(88, 50)}
              label="PC"
              labelSize={v.pick(19, 14)}
              tone={p?.band === "home" ? "active" : "idle"}
            />
            <Device
              key="home"
              kind="router"
              x={home.x}
              y={home.y}
              size={v.pick(98, 56)}
              label={v.narrow ? undefined : homeName}
              labelSize={v.pick(19, 14)}
              tone={s.busy === "home" ? "focus" : "active"}
              lift={s.busy === "home"}
            />
            <Device
              key="cgn"
              kind="router"
              x={cgn.x}
              y={cgn.y}
              size={v.pick(98, 56)}
              label={v.narrow ? undefined : "CGN"}
              labelSize={v.pick(19, 14)}
              tone={s.blocked ? "danger" : s.busy === "cgn" ? "focus" : "active"}
              lift={s.busy === "cgn"}
            />
            <Device
              key="far"
              kind={s.inbound ? "phone" : "server"}
              x={far.x}
              y={far.y}
              size={v.pick(88, 50)}
              label={v.narrow ? undefined : farName}
              labelSize={v.pick(19, 14)}
              tone={p?.band === "net" ? "active" : "idle"}
            />
            {v.narrow ? (
              <>
                <Say key="n-far" x={far.x} y={34} text={farName} size={14} />
                <Say key="n-cgn" x={104} y={155} text="CGN" size={14} anchor="start" />
                <Say key="n-home" x={104} y={313} text={homeName} size={14} anchor="start" />
              </>
            ) : null}
            {s.homeRule !== null ? (
              <Pill
                key="rule-home"
                x={v.pick(home.x, 246)}
                y={v.pick(378, 313)}
                text={ko ? "8080 길 있음" : "8080 open"}
                tone="done"
                size={v.pick(17, 12.5)}
              />
            ) : null}
            {s.cgnRule !== null ? (
              <Pill
                key="rule-cgn"
                x={v.pick(cgn.x, 246)}
                y={v.pick(378, 155)}
                text={
                  s.cgnRule
                    ? ko
                      ? "8080 길 있음"
                      : "8080 open"
                    : ko
                      ? "8080 길 없음"
                      : "8080 closed"
                }
                tone={s.cgnRule ? "done" : "danger"}
                size={v.pick(17, 12.5)}
              />
            ) : null}
            {p ? (
              <Card
                key={`${p.kind}-${p.kind === "guest" && s.cgnRule}`}
                tone={s.blocked ? "danger" : p.kind === "reply" ? "teal" : "active"}
                x={cardOf(p.band).x}
                y={cardOf(p.band).y}
                w={v.pick(222, 212)}
                size={v.pick(16, 13)}
                from={p.kind === "request" ? pc : far}
                rows={[
                  {
                    name: p.kind === "request" ? (ko ? "출발" : "From") : ko ? "도착" : "To",
                    value: p.value,
                    tone: p.changed ? "focus" : undefined,
                  },
                ]}
              />
            ) : null}
            {s.blocked ? (
              <Cross x={v.pick(742, 66)} y={v.pick(292, 116)} r={v.pick(19, 12)} />
            ) : null}
          </>
        );
      }}
    </ScenePlayer>
  );
}

"use client";

// NAT 한 왕복 (NET-008): PC, 공유기, 서버를 한 줄로 놓고 패킷 카드 하나가 오간다. 아래는 공유기의 표.
import { Board, Card, Device, ScenePlayer, Wire } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";

export function NatTranslationScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "NAT: 공유기가 주소를 바꿔 적고 되돌린다"
          : "NAT: the router rewrites the address and puts it back"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const px = { pc: v.pick(190, 64), router: v.cx, server: v.pick(770, 336) };
        const dy = v.pick(262, 222);
        const cardW = v.pick(292, 214);
        const cardX = { pc: v.pick(190, 119), router: v.cx, server: v.pick(770, 281) };
        const going = s.kind === "request";
        return (
          <>
            <Wire
              from={{ x: px.pc + v.pick(62, 34), y: dy }}
              to={{ x: px.router - v.pick(62, 34), y: dy }}
              active={going ? s.at === "router" && !s.table && !s.changed : s.at === "pc"}
            />
            <Wire
              from={{ x: px.router + v.pick(62, 34), y: dy }}
              to={{ x: px.server - v.pick(62, 34), y: dy }}
              active={going ? s.at === "server" : s.at === "router" && !s.table && !s.changed}
            />
            <Device
              kind="pc"
              x={px.pc}
              y={dy}
              size={v.pick(104, 60)}
              label="PC"
              labelSize={v.pick(20, 14)}
              tone={s.at === "pc" ? "active" : "idle"}
            />
            <Device
              kind="router"
              x={px.router}
              y={dy}
              size={v.pick(112, 62)}
              label={ko ? "공유기" : "Router"}
              labelSize={v.pick(20, 14)}
              tone={s.at === "router" ? "active" : "idle"}
              lift={s.at === "router"}
            />
            <Device
              kind="server"
              x={px.server}
              y={dy}
              size={v.pick(104, 60)}
              label={ko ? "서버" : "Server"}
              labelSize={v.pick(20, 14)}
              tone={s.at === "server" ? "active" : "idle"}
            />
            <Card
              tone="active"
              key={s.kind}
              x={cardX[s.at]}
              y={v.pick(112, 96)}
              w={cardW}
              size={v.pick(19, 13.5)}
              rows={[
                {
                  name: ko ? "출발" : "From",
                  value: s.src,
                  tone: s.changed === "src" ? "focus" : undefined,
                },
                {
                  name: ko ? "도착" : "To",
                  value: s.dst,
                  tone: s.changed === "dst" ? "focus" : undefined,
                },
              ]}
            />
            <Board
              x={v.cx}
              y={v.pick(438, 376)}
              size={v.pick(19, 13)}
              slots={1}
              cols={[
                { label: ko ? "안쪽 주소" : "Inside", w: v.pick(270, 178) },
                { label: ko ? "바깥 주소" : "Outside", w: v.pick(270, 178) },
              ]}
              title={ko ? "공유기의 NAT 표" : "The router's NAT table"}
              rows={
                s.row
                  ? [
                      {
                        key: "row",
                        cells: [s.row.inside, s.row.outside],
                        tone: s.table ? "done" : "dark",
                        lift: s.table !== null,
                      },
                    ]
                  : []
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

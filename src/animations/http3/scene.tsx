"use client";

// HTTP/3 (NET-018). 첫 장면은 HTTP/2 와 HTTP/3 의 사다리 둘을 같은 시각으로 나란히 내린다.
// 둘째는 문이 둘인 웹 서버와 브라우저가 아는 것, 셋째는 파일 셋의 조각을 세는 두 가지 줄이다.
import {
  Block,
  Board,
  Card,
  Cross,
  Device,
  Ladder,
  Say,
  Wire,
  Zone,
  lay,
  pillSize,
  scene,
  type Point,
} from "@/components/stage";
import { LAB } from "../first-visit/frames";
import { talk } from "../first-visit/talk";
import { total, type Version } from "../first-visit/visit";
import { LOST, VERSIONS, describe, nowOf, ran, scenarios, waits } from "./frames";
import { FILES, PIECES, handed } from "./order";

const TITLE: Record<Version, string> = { h2: "HTTP/2", h3: "HTTP/3" };
const UNDER: Record<Version, string> = { h2: "TCP + TLS", h3: "QUIC" };
const DOORS = ["tcp", "udp"] as const;
type Door = (typeof DOORS)[number];

export default scene(
  { ko: "연결을 한 번에 여는 HTTP/3", en: "HTTP/3 opens in one round trip" },
  { scenarios, describe },
  (s, v, ko) => {
    const name = v.pick(18, 12.5);

    if (s.view === "race") {
      const top = v.pick(178, 118);
      const scale = v.pick(0.68, 0.7);
      const x = v.pick(
        { h2: { me: 170, web: 410 }, h3: { me: 600, web: 840 } },
        { h2: { me: 64, web: 176 }, h3: { me: 266, web: 370 } },
      );
      const [slow, fast] = VERSIONS.map((version) => total(LAB, version));
      const { me, web } = x.h3;
      return (
        <>
          {VERSIONS.map((version) => (
            <Say
              key={`title-${version}`}
              x={(x[version].me + x[version].web) / 2}
              y={v.pick(42, 22)}
              text={`${TITLE[version]} (${UNDER[version]})`}
              size={v.pick(21, 13.5)}
            />
          ))}
          {VERSIONS.map((version) => (
            <Ladder
              key={version}
              me="me"
              posts={[
                {
                  id: "me",
                  kind: "pc",
                  label: ko ? "브라우저" : "browser",
                  x: x[version].me,
                },
                {
                  id: "web",
                  kind: "server",
                  label: ko ? "웹 서버" : v.narrow ? "server" : "web server",
                  x: x[version].web,
                },
              ]}
              trips={talk(ran(version, s.turn), {
                road: LAB,
                ko,
                now: nowOf(version, s.turn),
                plain: true,
              })}
              top={top}
              scale={scale}
              start={LAB.dns}
              end={slow}
            />
          ))}
          {ran("h2", s.turn).at(-1)?.until === slow ? (
            <Block
              key="saved"
              x={(me + web) / 2}
              y={top + ((slow + fast) / 2 - LAB.dns) * scale}
              w={web - me - v.pick(28, 14)}
              h={(slow - fast) * scale - v.pick(16, 14)}
              tone="done"
              label={`${slow - fast} ms`}
              sub={ko ? "왕복 한 번" : "one round trip"}
              size={v.pick(19, 14)}
              mono={false}
              lift
              after={2}
            />
          ) : null}
        </>
      );
    }

    if (s.view === "finding") {
      const me: Point = v.pick({ x: 130, y: 170 }, { x: 200, y: 44 });
      const door: Record<Door, Point> = {
        tcp: v.pick({ x: 706, y: 114 }, { x: 102, y: 196 }),
        udp: v.pick({ x: 706, y: 226 }, { x: 298, y: 196 }),
      };
      const bend = (to: Door): Point[] =>
        v.pick(
          [
            { x: 250, y: me.y },
            { x: 250, y: door[to].y },
          ],
          [
            { x: me.x, y: 92 },
            { x: door[to].x, y: 92 },
          ],
        );
      const lane = (to: Door): Point =>
        v.pick({ x: 446, y: door[to].y }, { x: door[to].x, y: 138 });
      const card = v.pick({ x: 316, y: 408, w: 440 }, { x: 200, y: 318, w: 300 });
      const dns: Point = v.pick({ x: 812, y: 398 }, { x: 72, y: 410 });
      const told: Point = v.pick({ x: 640, y: 398 }, { x: 188, y: 410 });
      const size = v.pick(18, 12);
      const page = s.word === "page";
      const load = !s.door
        ? null
        : page
          ? ko
            ? "페이지 + Alt-Svc"
            : "page + Alt-Svc"
          : `${s.door === "tcp" ? TITLE.h2 : TITLE.h3} ${ko ? "요청" : "request"}`;
      /** DNS 가 알려 준 다음에, 또는 UDP 의 답을 기다려 본 다음에 떠난다 */
      const later = s.note === "dns" || s.blocked ? 2 : 0;
      const fresh = page || s.note === "dns";
      return (
        <>
          <Zone
            key="web"
            {...v.pick({ x: 776, y: 162, w: 288, h: 240 }, { x: 200, y: 204, w: 376, h: 82 })}
            label={ko ? "웹 서버" : "web server"}
            under={v.narrow}
            size={name}
          />
          {DOORS.map((to) => {
            const shut = s.blocked && to === "udp";
            return (
              <Wire
                key={`lane-${to}`}
                from={me}
                to={door[to]}
                bend={bend(to)}
                tone={shut ? "danger" : "idle"}
                broken={shut}
              />
            );
          })}
          {s.door ? (
            <Wire
              key={`lit-${s.door}-${s.word}`}
              from={page ? door[s.door] : me}
              to={page ? me : door[s.door]}
              bend={page ? bend(s.door).reverse() : bend(s.door)}
              tone="active"
              active
              after={later}
            />
          ) : null}
          <Wire
            key="dns-lane"
            from={dns}
            to={v.pick({ x: card.x, y: dns.y }, { x: card.x + 90, y: card.y })}
            bend={v.pick(undefined, [{ x: card.x + 90, y: dns.y }])}
            tone={s.note === "dns" ? "teal" : "idle"}
            active={s.note === "dns"}
          />
          <Device
            key="me"
            kind="pc"
            {...me}
            size={v.pick(88, 44)}
            label={v.narrow ? undefined : ko ? "브라우저" : "browser"}
            labelSize={name}
          />
          {v.narrow ? (
            <Say
              key="me-name"
              x={232}
              y={me.y}
              text={ko ? "브라우저" : "browser"}
              size={name}
              anchor="start"
            />
          ) : null}
          <Device
            key="server"
            kind="server"
            {...v.pick({ x: 850, y: 170 }, { x: 200, y: 196 })}
            size={v.pick(80, 36)}
          />
          {DOORS.map((to) => (
            <Block
              key={`door-${to}`}
              {...door[to]}
              w={v.pick(118, 86)}
              h={v.pick(48, 30)}
              size={v.pick(19, 13)}
              label={`${to.toUpperCase()} 443`}
              tone={s.door === to ? "active" : "idle"}
              after={later}
            />
          ))}
          {s.blocked ? <Cross key="shut" {...lane("udp")} r={v.pick(17, 11)} /> : null}
          {s.door && load ? (
            <Block
              key={`load-${s.door}-${s.word}`}
              {...lane(s.door)}
              w={pillSize(load, size, false).w + v.pick(8, 4)}
              h={v.pick(44, 27)}
              size={size}
              label={load}
              mono={false}
              tone="active"
              via={[...(page ? [door[s.door]] : [me, ...bend(s.door)]), lane(s.door)]}
              after={later}
            />
          ) : null}
          <Device
            key="dns"
            kind="server"
            {...dns}
            size={v.pick(72, 40)}
            tone={s.note === "dns" ? "active" : "idle"}
            label={v.narrow ? undefined : "DNS"}
            labelSize={name}
          />
          {v.narrow ? (
            <Say key="dns-name" x={dns.x - 26} y={dns.y} text="DNS" size={name} anchor="end" />
          ) : null}
          {s.note === "dns" ? (
            <Block
              key="told"
              {...told}
              w={v.pick(172, 104)}
              h={v.pick(44, 27)}
              size={size}
              label="alpn=h2,h3"
              tone="teal"
              via={[dns, told]}
            />
          ) : null}
          <Card
            key="known"
            {...card}
            size={v.pick(20, 13)}
            title={ko ? "브라우저가 아는 것" : "What the browser knows"}
            lift={fresh}
            rows={[
              {
                name: ko ? "HTTP/3 의 문" : "HTTP/3 door",
                value: s.note ? "UDP 443" : ko ? "모름" : "unknown",
                tone: fresh ? "focus" : undefined,
                mono: Boolean(s.note),
              },
              {
                name: ko ? "알려 준 곳" : "Told by",
                value:
                  s.note === "dns"
                    ? "DNS"
                    : s.note
                      ? ko
                        ? "Alt-Svc 헤더"
                        : "Alt-Svc header"
                      : "-",
                mono: false,
              },
              {
                name: ko ? "기한" : "Good for",
                value:
                  s.note === "dns"
                    ? ko
                      ? "DNS 캐시와 같음"
                      : "as long as the DNS cache"
                    : s.note
                      ? ko
                        ? "하루"
                        : "one day"
                      : "-",
                mono: false,
              },
            ]}
          />
        </>
      );
    }

    if (s.sum) {
      const cell = v.pick(150, 84);
      return (
        <Board
          key="waits"
          x={v.cx}
          y={v.cy}
          size={v.pick(24, 14)}
          mono={false}
          title={ko ? "요청한 때부터 다 받기까지" : "From the request to the whole file"}
          cols={[
            { label: ko ? "연결" : "Connection", w: v.pick(200, 96) },
            ...FILES.map((file) => ({ label: `${ko ? "파일" : "File"} ${file}`, w: cell })),
          ]}
          rows={VERSIONS.map((version) => ({
            key: version,
            cells: [TITLE[version], ...FILES.map((file) => `${waits(version)[file]} ms`)],
            tone: version === "h2" ? "danger" : "done",
          }))}
        />
      );
    }

    // 세 줄이 세로로 맞는다: 보낸 차례, HTTP/2 의 한 줄, HTTP/3 의 파일마다 한 줄
    const w = v.pick(84, 42);
    const h = v.pick(50, 30);
    const pair = v.pick(8, 4);
    const apart = v.pick(44, 18);
    const spots = lay(
      v.cx,
      PIECES.map(() => w),
      [pair, apart, pair, apart, pair],
    );
    const y = v.pick({ sent: 96, h2: 262, h3: 428 }, { sent: 92, h2: 220, h3: 348 });
    const pad = v.pick({ x: 12, y: 18 }, { x: 5, y: 9 });
    const edge = { left: spots[0].x - w / 2 - pad.x, right: spots[5].x + w / 2 + pad.x };
    const lines: Record<Version, readonly { id: string; from: number; to: number }[]> = {
      h2: [{ id: "all", from: 0, to: 5 }],
      h3: FILES.map((file, i) => ({ id: file, from: i * 2, to: i * 2 + 1 })),
    };
    const count: Record<Version, readonly [ko: string, en: string]> = {
      h2: ["연결에 한 줄", "one line for all"],
      h3: ["파일마다 한 줄", "a line per file"],
    };
    const here = new Set(s.here);
    const row = (key: string, at: number, title: string, note?: string) => (
      <>
        <Say
          key={`row-${key}`}
          x={v.pick(edge.left - 18, edge.left)}
          y={v.pick(at - (note ? 12 : 0), at - h / 2 - pad.y - 14)}
          text={v.narrow && note ? `${title}: ${note}` : title}
          size={name}
          anchor={v.pick("end", "start")}
        />
        {note && !v.narrow ? (
          <Say
            key={`note-${key}`}
            x={edge.left - 18}
            y={at + 14}
            text={note}
            size={16}
            anchor="end"
            dim
          />
        ) : null}
      </>
    );
    return (
      <>
        {row("sent", y.sent, ko ? "보낸 차례" : "Sent in order")}
        {VERSIONS.map((version) =>
          row(version, y[version], TITLE[version], count[version][ko ? 0 : 1]),
        )}
        {VERSIONS.flatMap((version) =>
          lines[version].map(({ id, from, to }) => (
            <Zone
              key={`line-${version}-${id}`}
              x={(spots[from].x + spots[to].x) / 2}
              y={y[version]}
              w={spots[to].x - spots[from].x + w + pad.x * 2}
              h={h + pad.y * 2}
            />
          )),
        )}
        {PIECES.map(({ id }, i) => (
          <Block
            key={`sent-${id}`}
            {...spots[i]}
            y={y.sent}
            h={h}
            size={v.pick(21, 14)}
            label={id}
            tone={id === LOST && s.lost ? "danger" : "active"}
            lift={id === LOST && here.has(LOST)}
          />
        ))}
        {s.lost ? (
          <Cross key="lost" x={spots[0].x - w / 2} y={y.sent + h / 2} r={v.pick(13, 9)} />
        ) : null}
        {VERSIONS.flatMap((version) => {
          const passed = new Set(
            s.passed.includes(version) ? handed(version, here).map(({ id }) => id) : [],
          );
          return [
            ...PIECES.map(({ id }, i) =>
              here.has(id) ? (
                <Block
                  key={`${version}-${id}`}
                  {...spots[i]}
                  y={y[version]}
                  h={h}
                  size={v.pick(21, 14)}
                  label={id}
                  tone={passed.has(id) ? "done" : "focus"}
                  from={{ x: spots[i].x, y: y.sent }}
                  after={passed.has(id) && id !== LOST && !s.lost ? 1 : 0}
                />
              ) : (
                <Block
                  key={`${version}-slot-${id}`}
                  {...spots[i]}
                  y={y[version]}
                  h={h}
                  tone="ghost"
                  lift={s.lost && s.passed.at(-1) === version}
                />
              ),
            ),
            s.passed.includes(version) ? (
              <Say
                key={`${version}-count`}
                x={v.pick(edge.right + 18, edge.right)}
                y={v.pick(y[version], y[version] - h / 2 - pad.y - 14)}
                text={ko ? `${passed.size}개 건넴` : `${passed.size} handed over`}
                size={v.pick(17, 12.5)}
                anchor={v.pick("start", "end")}
                tone={passed.size ? "done" : "danger"}
              />
            ) : null,
          ];
        })}
      </>
    );
  },
);

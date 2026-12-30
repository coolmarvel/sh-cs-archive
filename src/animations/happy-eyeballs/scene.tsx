"use client";

// 해피 아이볼스 (NET-018): 왼쪽(좁은 화면은 줄 위)이 한 이름의 두 주소, 옆의 두 줄이 시간이다.
// 막대는 연결을 청한 때에 시작해 답이 온 때에 끝난다. 아래의 이름표가 지금 시각이다.
import { Block, Board, Pill, Pointer, Say, Wire, Zone, scene, type Tone } from "@/components/stage";
import { ADDRESS, HOST, MEASURED, NEAR, PATHS, describe, scenarios } from "./frames";
import { HEAD_START, race, type Bar, type Family } from "./race";

const FAMILIES = ["six", "four"] as const;
const TICKS = [0, 100, 200, 300, 400];
const TONE: Record<Bar["state"], Tone> = { asking: "active", open: "done", shut: "idle" };

export default scene(
  { ko: "먼저 열리는 연결", en: "Whichever opens first" },
  { scenarios, describe },
  (s, v, ko) => {
    const family: Record<Family, string> = { six: "IPv6", four: "IPv4" };
    const name = v.pick(18, 12.5);
    const status = s.open
      ? ko
        ? `${family[s.open]} 로 연결됨`
        : `connected over ${family[s.open]}`
      : s.clock === null
        ? ko
          ? "주소를 묻는 중"
          : "asking for addresses"
        : ko
          ? "열린 연결 없음"
          : "nothing open yet";
    const pill = (
      <Pill
        key="status"
        x={v.cx}
        y={v.pick(104, 88)}
        text={status}
        size={v.pick(20, 14)}
        tone={s.open ? "done" : "dark"}
        mono={false}
      />
    );
    if (s.table === "paths")
      return (
        <>
          {pill}
          <Board
            key="paths"
            x={v.cx}
            y={v.pick(296, 240)}
            size={v.pick(20, 12.5)}
            mono={false}
            cols={[
              { label: ko ? "IPv6 의 왕복" : "IPv6 round trip", w: v.pick(230, 120) },
              { label: ko ? "쓰는 쪽" : "Used", w: v.pick(190, 100) },
              { label: ko ? "열린 때" : "Open at", w: v.pick(190, 100) },
            ]}
            rows={PATHS.map((six) => {
              const { winner, runners } = race(six, NEAR);
              return {
                key: String(six),
                cells: [
                  six === null ? (ko ? "답이 없음" : "no answer") : `${six} ms`,
                  family[winner!],
                  `${runners[winner!]!.opens} ms`,
                ],
                tone: winner === "six" ? "teal" : "violet",
              };
            })}
          />
        </>
      );
    if (s.table)
      return (
        <>
          {pill}
          <Board
            key="ways"
            x={v.cx}
            y={v.pick(290, 230)}
            size={v.pick(20, 12.5)}
            mono={false}
            cols={[
              { label: ko ? "해 보는 법" : "How it tries", w: v.pick(260, 124) },
              { label: ko ? "IPv4 를 청한 때" : "IPv4 asked at", w: v.pick(210, 110) },
              { label: ko ? "열린 때" : "Open at", w: v.pick(170, 90) },
            ]}
            rows={(["together", "inTurn"] as const).map((way) => ({
              key: way,
              cells: [
                way === "together"
                  ? ko
                    ? "함께 겨룬다"
                    : "race both"
                  : ko
                    ? "하나씩 차례로"
                    : "one at a time",
                MEASURED[way].asked,
                MEASURED[way].opened,
              ],
              tone: way === "together" ? "done" : "danger",
            }))}
          />
        </>
      );

    // 시간 줄: 0 에서 400 ms 까지
    const x0 = v.pick(352, 36);
    const px = v.pick(1.32, 0.82);
    const x = (ms: number) => x0 + ms * px;
    const last = TICKS[TICKS.length - 1];
    const lane = { h: v.pick(62, 40), w: last * px + v.pick(20, 14), x: x(last / 2) };
    const y: Record<Family, number> = v.pick({ six: 248, four: 352 }, { six: 214, four: 298 });
    const axis = v.pick(410, 340);
    const small = v.pick(16, 12);
    /** 막 출발한 막대도 보이게 폭을 조금은 남긴다 */
    const widthOf = ({ from, to }: Bar) => Math.max((to - from) * px, v.pick(10, 7));

    return (
      <>
        {pill}
        {v.narrow ? (
          <Say key="name" x={v.cx} y={136} text={HOST} size={14} mono />
        ) : (
          <Zone key="name" x={184} y={290} w={266} h={248} label={HOST} size={name} />
        )}
        {FAMILIES.map((f) =>
          v.narrow ? (
            <Say
              key={`address-${f}`}
              x={x0 - 7}
              y={y[f] - 33}
              text={`${family[f]}  ${s.known ? ADDRESS[f] : "?"}`}
              size={12.5}
              anchor="start"
              mono
            />
          ) : (
            <Block
              key={`address-${f}`}
              x={184}
              y={y[f]}
              w={226}
              h={62}
              size={20}
              label={s.known ? ADDRESS[f] : f === "six" ? "AAAA ?" : "A ?"}
              sub={family[f]}
              tone={s.known ? (s.open === f ? "done" : "idle") : "ghost"}
            />
          ),
        )}
        {FAMILIES.map((f) => (
          <Zone key={`lane-${f}`} {...lane} y={y[f]} tone="ghost" />
        ))}
        {TICKS.map((ms) => (
          <Say
            key={`tick-${ms}`}
            x={x(ms)}
            y={axis}
            text={ms === last ? `${ms} ms` : String(ms)}
            size={small}
            anchor={ms === last ? v.pick("middle", "end") : "middle"}
          />
        ))}
        {/* IPv4 가 출발을 미루는 동안 */}
        {s.clock !== null ? (
          <Block
            key="hold"
            x={x(HEAD_START / 2)}
            y={y.four}
            w={HEAD_START * px - v.pick(8, 5)}
            h={lane.h - v.pick(16, 12)}
            size={v.pick(17, 12.5)}
            label={v.pick(
              ko ? `${HEAD_START} ms 기다림` : `held ${HEAD_START} ms`,
              ko ? "기다림" : "on hold",
            )}
            mono={false}
            align="left"
            tone="ghost"
          />
        ) : null}
        {FAMILIES.map((f) => {
          const bar = s.bars[f];
          if (!bar) return null;
          const w = widthOf(bar);
          return (
            <Block
              key={`bar-${f}`}
              x={x(bar.from) + w / 2}
              y={y[f]}
              w={w}
              h={lane.h - v.pick(16, 12)}
              tone={TONE[bar.state]}
              dim={bar.state === "shut"}
            />
          );
        })}
        {FAMILIES.map((f) => {
          const bar = s.bars[f];
          const text = !bar
            ? f === "four" && s.open && s.clock! >= HEAD_START
              ? ko
                ? "출발하지 않음"
                : "never started"
              : ""
            : bar.state === "open"
              ? ko
                ? "열림"
                : "open"
              : bar.state === "shut"
                ? ko
                  ? "거둠"
                  : "dropped"
                : ko
                  ? "연결을 청함"
                  : "asking";
          return text ? (
            <Say
              key={`word-${f}`}
              x={(bar ? x(bar.from) + widthOf(bar) : x(HEAD_START)) + v.pick(12, 7)}
              y={y[f]}
              text={text}
              size={v.pick(17, 12.5)}
              anchor="start"
              tone={bar?.state === "open" ? "done" : undefined}
            />
          ) : null;
        })}
        {s.clock === null ? null : (
          <>
            {/* 좁은 화면은 줄 사이에 주소를 적으므로 선을 줄마다 끊는다 */}
            {v.pick([[y.six, y.four]], [[y.six], [y.four]]).map((rows) => (
              <Wire
                key={`now-${rows[0]}`}
                from={{ x: x(s.clock!), y: rows[0] - lane.h / 2 }}
                to={{ x: x(s.clock!), y: rows[rows.length - 1] + lane.h / 2 }}
                free
              />
            ))}
            <Pointer
              key="now"
              x={x(s.clock)}
              y={axis + v.pick(14, 9)}
              label={`${s.clock} ms`}
              size={v.pick(18, 13)}
            />
          </>
        )}
      </>
    );
  },
);

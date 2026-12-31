"use client";

// 모르는 곳에서 온 자료를 읽을 때 (NET-027): 적힌 길이와 남은 바이트를 견주고, 열 배씩 커지는 이름에 상한을 긋고, 만들 종류를 가린다.
// 주황은 자료가 하는 말(길이, 종류), 파랑은 내용, 빨강은 믿었을 때 벌어지는 일, 초록은 막은 것이다.
import {
  Block,
  Card,
  Cells,
  Device,
  Gauge,
  Say,
  Wire,
  cellSpots,
  cover,
  lay,
  scene,
  type StageView,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  BODY,
  CLAIMED,
  HEAD,
  KINDS,
  LIMIT,
  NAMES,
  allowed,
  describe,
  grown,
  scenarios,
  type ClaimState,
  type GrowState,
  type Kind,
  type KindState,
  type UntrustedState,
} from "./frames";

function drawClaim(s: ClaimState, v: StageView, ko: boolean) {
  const y = v.pick(
    { name: 92, bytes: 152, told: 286, out: 426 },
    { name: 66, bytes: 108, told: 216, out: 352 },
  );
  const cell = {
    x: v.cx,
    w: v.pick(72, 41),
    near: v.pick(5, 4),
    apart: v.pick(26, 14),
    h: v.pick(68, 46),
    size: v.pick(28, 18),
  };
  const cells = [
    ...HEAD.map((b) => ({ label: hex(b), tone: "focus" as const, group: 0 })),
    ...BODY.map((b) => ({ label: hex(b), tone: "active" as const, group: 1 })),
  ];
  const spots = cellSpots({ ...cell, cells });
  const [head, body] = [cover(spots, 0, 3), cover(spots, 4, 6)];
  const small = v.pick(19, 13);
  const compared = s.at === "compared" || s.at === "refused";
  const told = [
    {
      id: "claimed",
      ...head,
      label: String(CLAIMED),
      sub: ko ? "적힌 길이" : "length written",
      tone: "focus" as const,
    },
    {
      id: "left",
      ...body,
      label: String(BODY.length),
      sub: ko ? "남은 바이트" : "bytes left",
      tone: "active" as const,
    },
  ];
  return (
    <>
      <Say
        key="head-name"
        x={head.x - head.w / 2}
        y={y.name}
        text={ko ? "길이" : "length"}
        size={small}
        anchor="start"
      />
      <Say
        key="body-name"
        x={body.x - body.w / 2}
        y={y.name}
        text={ko ? "글" : "text"}
        size={small}
        anchor="start"
      />
      <Cells key="line" id="line" y={y.bytes} {...cell} cells={cells} />
      {told.map(({ id, x, w, label, sub, tone }, i) =>
        i === 0 || compared ? (
          <Block
            key={id}
            x={x}
            y={y.told}
            w={w}
            h={v.pick(78, 54)}
            size={v.pick(28, 18)}
            label={label}
            sub={sub}
            tone={tone}
            lift={s.at === "compared"}
          />
        ) : null,
      )}
      {s.at === "trusted" ? (
        <Gauge
          key="memory"
          x={v.cx}
          y={y.out}
          w={v.pick(560, 300)}
          h={v.pick(30, 22)}
          value={1}
          tone="danger"
          label={ko ? "달라고 한 메모리 4GB" : "memory asked for: 4 GB"}
          size={v.pick(21, 14.5)}
        />
      ) : null}
      {s.at === "refused" ? (
        <Block
          key="refused"
          x={v.cx}
          y={y.out}
          w={v.pick(420, 280)}
          h={v.pick(82, 58)}
          size={v.pick(28, 18)}
          mono={false}
          label={ko ? "거절" : "refused"}
          sub={ko ? "적힌 길이가 남은 바이트보다 크다" : "the length is more than the bytes left"}
          tone="done"
        />
      ) : null}
    </>
  );
}

const comma = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

function drawGrow(s: GrowState, v: StageView, ko: boolean) {
  /** 줄은 다섯: a, b, c, d, 그리고 h. 그 사이 셋은 같은 꼴이라 한 줄로 줄인다 */
  const lines = [0, 1, 2, 3, 7];
  const y = (i: number) => v.pick(112, 84) + i * v.pick(76, 66) + (i === 4 ? v.pick(30, 22) : 0);
  const [name, means, bar] = lay(v.cx, v.pick([76, 300, 400], [40, 118, 190]), v.pick(20, 12));
  const h = v.pick(58, 42);
  const small = v.pick(19, 13);
  const over = (i: number) => s.stopped && grown(i) > LIMIT;
  const head = y(0) - v.pick(52, 36);
  return (
    <>
      <Say key="head-name" x={name.x} y={head} text={ko ? "이름" : "name"} size={small} dim />
      <Say key="head-means" x={means.x} y={head} text={ko ? "뜻" : "meaning"} size={small} dim />
      <Say
        key="head-size"
        x={bar.x}
        y={head}
        text={ko ? "펼친 글자 수" : "letters when expanded"}
        size={small}
        dim
      />
      {lines
        .filter((n) => n < s.names)
        .map((n, i) => {
          const last = n === 7;
          const now = !s.stopped && n === s.names - 1;
          return [
            last ? (
              <Say
                key="same"
                x={means.x}
                y={(y(3) + y(4)) / 2}
                text={ko ? "e, f, g 도 같은 꼴" : "e, f, g: the same"}
                size={v.pick(18, 12)}
                dim
              />
            ) : null,
            <Block
              key={`name-${n}`}
              x={name.x}
              y={y(i)}
              w={name.w}
              h={h}
              size={v.pick(28, 18)}
              label={NAMES[n]}
              tone="focus"
              lift={now}
            />,
            <Block
              key={`means-${n}`}
              x={means.x}
              y={y(i)}
              w={means.w}
              h={h}
              size={v.pick(24, 15)}
              mono={n === 0}
              label={
                n === 0 ? "ha" : ko ? `${NAMES[n - 1]} 를 열 번` : `${NAMES[n - 1]}, ten times`
              }
              tone="active"
            />,
            <Block
              key={`size-${n}-${over(n)}`}
              x={bar.x}
              y={y(i)}
              w={bar.w}
              h={h}
              size={v.pick(26, 16)}
              mono={!over(n)}
              label={
                over(n)
                  ? ko
                    ? `${comma(LIMIT)}자에서 멈춤`
                    : `stops at ${comma(LIMIT)}`
                  : comma(grown(n))
              }
              tone={over(n) ? "done" : last ? "danger" : "dark"}
              lift={over(n)}
            />,
          ];
        })}
    </>
  );
}

function drawKind(s: KindState, v: StageView, ko: boolean) {
  const y = v.pick({ data: 212, list: 414 }, { data: 82, list: 392 });
  const names: Record<Kind, string> = ko
    ? { report: "보고서", order: "주문", command: "명령" }
    : { report: "report", order: "order", command: "command" };
  const bad = !allowed(s.data);
  const refused = s.made && s.list && bad;
  const card = { w: v.pick(250, 236), size: v.pick(21, 15) };
  const at = v.pick(
    { data: { x: 165, y: y.data }, reader: { x: v.cx, y: y.data }, made: { x: 795, y: y.data } },
    { data: { x: v.cx, y: 70 }, reader: { x: v.cx, y: 186 }, made: { x: v.cx, y: 312 } },
  );
  const gear = v.pick(104, 58);
  const tone = refused ? "done" : bad ? "danger" : "done";
  const list = lay(
    v.pick(v.cx, v.cx + 46),
    KINDS.map(() => v.pick(150, 92)),
    v.pick(16, 10),
  );
  return (
    <>
      <Wire key="come" from={at.data} to={at.reader} arrow tone="focus" active />
      {s.made ? (
        <Wire
          key={`make-${s.data}-${s.list}`}
          from={at.reader}
          to={at.made}
          arrow
          tone={tone}
          active
        />
      ) : null}
      <Card
        key={`data-${s.data}`}
        {...at.data}
        {...card}
        title={ko ? "받은 자료" : "data received"}
        rows={[
          { name: ko ? "종류" : "kind", value: names[s.data], tone: "focus", mono: false },
          {
            name: ko ? "내용" : "content",
            value: bad ? (ko ? "파일 지우기" : "delete files") : ko ? "12월" : "December",
            tone: "active",
            mono: false,
          },
        ]}
      />
      <Device
        key="reader"
        kind="gear"
        {...at.reader}
        size={gear}
        tone="idle"
        label={ko ? "읽는 쪽" : "reader"}
        labelSize={v.pick(20, 14.5)}
      />
      {s.made ? (
        <Block
          key={`made-${s.data}-${s.list}`}
          {...at.made}
          w={v.pick(250, 236)}
          h={v.pick(92, 58)}
          size={v.pick(27, 18)}
          mono={false}
          label={
            refused
              ? ko
                ? "거절"
                : "refused"
              : bad
                ? ko
                  ? "명령 실행"
                  : "command runs"
                : names.report
          }
          sub={
            refused
              ? ko
                ? "목록에 없는 종류"
                : "not on the list"
              : bad
                ? ko
                  ? "파일이 지워짐"
                  : "files are gone"
                : ko
                  ? "만들어짐"
                  : "made"
          }
          tone={tone}
        />
      ) : null}
      {s.list ? (
        <>
          <Say
            key="list-name"
            x={v.pick(list[0].x - list[0].w / 2, 24)}
            y={v.pick(y.list - 54, y.list)}
            text={ko ? "만들 수 있는 종류" : v.narrow ? "may be made" : "kinds that may be made"}
            size={v.pick(19, 13)}
            anchor="start"
          />
          {KINDS.map((k, i) => (
            <Block
              key={`list-${k}`}
              {...list[i]}
              x={list[i].x + v.pick(0, 34)}
              y={y.list}
              h={v.pick(62, 44)}
              size={v.pick(24, 16)}
              mono={false}
              label={names[k]}
              tone="done"
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "믿지 못할 자료를 읽을 때", en: "Reading data you can't trust" },
  { scenarios, describe },
  (s: UntrustedState, v, ko) =>
    s.kind === "claim"
      ? drawClaim(s, v, ko)
      : s.kind === "grow"
        ? drawGrow(s, v, ko)
        : drawKind(s, v, ko),
);

"use client";

// 패키지 하나의 안 (OS-023): 첫 장면은 위가 패키지 파일과 거기서 나온 셋, 아래 왼쪽이 묶음에 든 파일, 오른쪽이 그 내용이나 놓이는 자리다.
// 둘째 장면은 dpkg 가 남긴 목록에서 임자를 찾는 길, 셋째 장면은 깔 때 적은 지문과 지금 지문을 나란히 놓은 표다.
import {
  Block,
  Cross,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type StageView,
  type Tone,
} from "@/components/stage";
import {
  INSIDE,
  LISTS,
  PIECES,
  describe,
  ownerOf,
  scenarios,
  verdict,
  type AskState,
  type OpenState,
} from "./frames";

type Words = (ko: string, en: string) => string;

function open(s: OpenState, v: StageView, say: Words) {
  /** 열기 전에는 무대 가운데에 하나만 있다 */
  const deb = { x: v.cx, y: s.opened ? v.pick(70, 44) : v.cy };
  const pieces = v.pick(lay(v.cx, [220, 220, 220], 32), lay(v.cx, [118, 118, 118], 8));
  const row = { h: v.pick(42, 36), step: v.pick(52, 43) };
  const top = v.pick(258, 212);
  const zone = {
    y: v.pick(322, 266),
    h: v.pick(254, 204),
    size: v.pick(18, 12.5),
  };
  const left = { x: v.pick(262, 102), w: v.pick(340, 184) };
  const right = { x: v.pick(660, 298), w: v.pick(400, 184) };
  const inner = v.pick(36, 14);
  const files = s.piece ? Object.keys(INSIDE[s.piece]) : [];
  const size = v.pick(19, 12.5);
  const data = s.piece === "data.tar";
  const lines = s.piece && s.file ? INSIDE[s.piece][s.file] : data ? files : [];
  return (
    <>
      <Block
        key="deb"
        {...deb}
        w={v.pick(400, 250)}
        h={v.pick(58, 44)}
        size={v.pick(23, 14.5)}
        label="shop_1.2_amd64.deb"
        tone={s.opened ? "dark" : "active"}
        lift={!s.opened}
      />
      {s.opened
        ? PIECES.map((name, i) => (
            <Block
              key={`piece-${name}`}
              x={pieces[i].x}
              y={v.pick(150, 108)}
              w={pieces[i].w}
              h={v.pick(50, 40)}
              size={v.pick(20, 13)}
              from={deb}
              label={name}
              tone={name === s.piece ? "focus" : "idle"}
              lift={name === s.piece}
            />
          ))
        : null}
      {s.piece ? (
        <Zone key="inside" {...zone} {...left} label={say(`${s.piece} 의 안`, `in ${s.piece}`)} />
      ) : null}
      {s.piece ? (
        <Zone
          key={`shown-${data ? "disk" : "file"}`}
          {...zone}
          {...right}
          label={
            data
              ? say("디스크의 /", "/ on the disk")
              : say(`${s.file} 의 내용`, `text of ${s.file}`)
          }
          tone={data ? "done" : undefined}
          on={data}
        />
      ) : null}
      {files.map((name, i) => (
        <Block
          key={`file-${s.piece}-${name}`}
          x={left.x}
          y={top + i * row.step}
          w={left.w - inner}
          h={row.h}
          size={size}
          label={name}
          tone={data || name === s.file ? "focus" : "idle"}
          lift={name === s.file}
        />
      ))}
      {lines.map((text, i) => (
        <Block
          key={`line-${s.file ?? "disk"}-${text}`}
          x={right.x}
          y={top + i * row.step}
          w={right.w - inner}
          h={row.h}
          size={size}
          align="left"
          from={data ? { x: left.x, y: top + i * row.step } : undefined}
          label={data ? `/${text}` : text}
          tone={s.end ? "danger" : data ? "done" : "dark"}
        />
      ))}
      {s.end ? (
        <Pill
          key="end"
          x={v.cx}
          y={v.pick(480, 412)}
          size={v.pick(20, 13.5)}
          text={s.end.text}
          mono={false}
          tone={s.end.ok ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function ask(s: AskState, v: StageView, say: Words) {
  const names = Object.keys(LISTS);
  const list = { x: v.pick(500, 200), w: v.pick(320, 260) };
  const row = { h: v.pick(42, 32), step: v.pick(52, 38) };
  const head = v.pick(42, 32);
  const heights = names.map((name) => head + LISTS[name].length * row.step + v.pick(6, 4));
  const gap = v.pick(18, 10);
  const total = heights[0] + gap + heights[1];
  const top = v.pick(306, 246) - total / 2;
  const start = [top, top + heights[0] + gap];
  const rowY = (at: number, i: number) => start[at] + head + row.h / 2 + i * row.step;
  const owner = s.path ? ownerOf(s.path) : null;
  const at = owner ? names.indexOf(owner) : -1;
  const hit = owner && s.path ? { x: list.x, y: rowY(at, LISTS[owner].indexOf(s.path)) } : null;
  const mid = top + total / 2;
  const asked = v.pick({ x: 154, y: hit?.y ?? mid }, { x: 200, y: 96 });
  const answer = v.pick({ x: 824, y: hit?.y ?? mid }, { x: 200, y: 404 });
  const failed = s.answered && !s.whole && !owner;
  const box = { h: v.pick(54, 40), size: v.pick(20, 13.5) };
  const reach = v.pick({ x: list.x - list.w / 2 - 4, y: mid }, { x: list.x, y: top - 3 });
  return (
    <>
      <Block
        key="command"
        x={v.cx}
        y={v.pick(66, 36)}
        w={v.pick(460, 300)}
        h={v.pick(54, 40)}
        size={v.pick(22, 14)}
        label={`$ ${s.command}`}
        tone="dark"
      />
      {names.map((name, i) => (
        <Zone
          key={`list-${name}`}
          x={list.x}
          y={start[i] + heights[i] / 2}
          w={list.w}
          h={heights[i]}
          size={v.pick(17, 12.5)}
          label={say(`${name} 의 목록`, `list of ${name}`)}
          tone={s.whole === name ? "done" : undefined}
          on={s.whole === name}
        />
      ))}
      {s.path && !v.narrow ? (
        <Wire
          key={`seek-${s.path}`}
          from={asked}
          to={failed ? reach : hit!}
          arrow={!failed}
          active
          broken={failed}
          free={failed}
          tone={failed ? "danger" : "focus"}
        />
      ) : null}
      {hit && s.answered && !v.narrow ? (
        <Wire key="tell" from={hit} to={answer} arrow active tone="done" />
      ) : null}
      {failed && !v.narrow ? (
        <Wire
          key="tell-none"
          from={{ x: list.x + list.w / 2 + 4, y: mid }}
          to={{ x: answer.x - 104, y: mid }}
          free
          arrow
          active
          tone="danger"
        />
      ) : null}
      {names.flatMap((name, k) =>
        LISTS[name].map((path, i) => (
          <Block
            key={`row-${path}`}
            x={list.x}
            y={rowY(k, i)}
            w={list.w - v.pick(32, 20)}
            h={row.h}
            size={v.pick(18, 12.5)}
            label={path}
            tone={
              s.whole === name ? "done" : path === s.path ? (s.answered ? "done" : "focus") : "idle"
            }
            lift={path === s.path}
          />
        )),
      )}
      {s.path ? (
        <Block
          key={`asked-${s.path}`}
          {...asked}
          w={v.pick(220, 200)}
          {...box}
          label={s.path}
          tone={failed ? "danger" : "focus"}
        />
      ) : null}
      {failed ? (
        <Cross
          key="stop"
          x={v.pick((asked.x + 110 + reach.x) / 2, v.cx)}
          y={v.pick(mid, (asked.y + 20 + reach.y) / 2)}
          r={v.pick(13, 9)}
        />
      ) : null}
      {s.path && s.answered ? (
        <Block
          key={`answer-${owner}`}
          {...answer}
          w={v.pick(200, 200)}
          {...box}
          label={owner ?? "no path found"}
          tone={owner ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

export default scene(
  {
    ko: "패키지에 든 것과 깔고 나서 남는 기록",
    en: "What a package holds and what dpkg remembers",
  },
  { scenarios, describe },
  (s, v, ko) => {
    const say: Words = (a, b) => (ko ? a : b);
    if (s.view === "open") return open(s, v, say);
    if (s.view === "ask") return ask(s, v, say);

    const cols = v.pick(lay(v.cx, [270, 150, 150, 190], 16), lay(v.cx, [138, 64, 64, 92], 6));
    const h = v.pick(60, 48);
    const y = (i: number) => spread(v.pick(306, 252), s.rows.length, v.pick(80, 64), i);
    const heads = [
      say("파일", "file"),
      say("깔 때", "installed"),
      say("지금", "now"),
      say("dpkg -V 의 말", "dpkg -V says"),
    ];
    return (
      <>
        <Block
          key="command"
          x={v.cx}
          y={v.pick(76, 60)}
          w={v.pick(360, 240)}
          h={v.pick(54, 42)}
          size={v.pick(22, 14)}
          label="$ dpkg -V shop"
          tone="dark"
        />
        <Zone
          key="record"
          x={v.cx}
          y={v.pick(290, 238)}
          w={v.pick(856, 388)}
          h={v.pick(294, 236)}
        />
        {heads.map((text, i) => (
          <Say
            key={`head-${i}`}
            x={cols[i].x}
            y={y(0) - v.pick(54, 42)}
            text={text}
            size={v.pick(16.5, 12)}
            dim
          />
        ))}
        {s.rows.flatMap((row, i) => {
          const seen = i < s.upTo;
          const now = i === s.hot;
          const same = row.now === row.was;
          const tone: Tone = !seen
            ? "idle"
            : same
              ? "done"
              : row.conf || row.now === null
                ? "focus"
                : "danger";
          const said = verdict(row);
          return [
            <Block
              key={`file-${row.path}`}
              x={cols[0].x}
              y={y(i)}
              w={cols[0].w}
              h={h}
              size={v.pick(18, 12)}
              label={row.path}
              tone="idle"
              lift={now}
            />,
            <Block
              key={`was-${row.path}`}
              x={cols[1].x}
              y={y(i)}
              w={cols[1].w}
              h={h}
              size={v.pick(20, 13)}
              label={row.was}
              tone="violet"
            />,
            <Block
              key={`now-${row.path}-${row.now}`}
              x={cols[2].x}
              y={y(i)}
              w={cols[2].w}
              h={h}
              size={v.pick(20, 13)}
              label={row.now ?? undefined}
              tone={row.now === null ? "ghost" : tone}
            />,
            <Block
              key={`said-${row.path}-${seen}`}
              x={cols[3].x}
              y={y(i)}
              w={cols[3].w}
              h={h}
              size={v.pick(19, 12.5)}
              mono={Boolean(said)}
              label={!seen ? undefined : said || say("(말이 없다)", "(silent)")}
              tone={!seen ? "ghost" : tone}
            />,
          ];
        })}
      </>
    );
  },
);

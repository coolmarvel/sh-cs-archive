"use client";

// 넓은 화면은 페이지 1의 오른쪽에 색인 둘을 두고, 페이지 2가 있으면 그 오른쪽에 둔다. 좁은 화면은 색인이 위다. 초록이 지금의 버전, 주황이 방금 쓴 버전과 방금 적은 항목,
// 흐린 회색이 옛 버전, 어두운 칸이 다른 자리로 가라는 안내, 점선이 빈자리, 파랑이 색인의 항목과 지금 하는 일이다 (DB-005).
import { Block, Say, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type HotState } from "./frames";
import { SLOTS, type Entry, type Slot } from "./post-table";

function draw(s: HotState, v: StageView, ko: boolean) {
  const two = s.slots.length > SLOTS;
  const small = v.pick(17, 12);
  const index = {
    x: v.pick([two ? 480 : 724, two ? 480 : 724], [104, 296]),
    y: v.pick([204, 400], [126, 126]),
    w: v.pick(two ? 226 : 262, 184),
    h: v.pick(178, 118),
  };
  const page = {
    x: two ? v.pick([192, 768], [104, 296]) : [v.pick(308, 200)],
    y: v.pick(302, 314),
    w: two ? v.pick(296, 184) : v.pick(400, 330),
    h: v.pick(374, 236),
  };
  const slot = { h: v.pick(62, 40), pitch: v.pick(80, 50), tag: v.pick(40, two ? 24 : 34) };
  /** 이음줄이 지나는 폭 */
  const gutter = v.pick(two ? 40 : 58, two ? 24 : 44);
  const slotW = page.w - slot.tag - gutter - v.pick(8, 4);
  const center = (n: number) => {
    const p = Math.floor((n - 1) / SLOTS);
    // 색인이 오른쪽에 있는 페이지는 자리 번호가 오른쪽에, 이음줄이 왼쪽에 온다
    const flip = !v.narrow && p === 0;
    const left = page.x[p] - page.w / 2 + (flip ? gutter : slot.tag);
    return {
      flip,
      /** 자리 번호가 있는 가로 자리 */
      no: flip ? left + slotW + 25 : left - v.pick(17, two ? 11 : 15),
      /** 색인에서 온 선이 닿는 가로 자리 */
      door: flip ? left + slotW + 42 : left - 36,
      /** 이음줄이 드나드는 가장자리와, 줄이 나가는 쪽 */
      edge: flip ? left - 5 : left + slotW + v.pick(10, 7),
      side: flip ? -1 : 1,
      x: left + slotW / 2,
      y: page.y + v.pick(16, 10) + (((n - 1) % SLOTS) - (SLOTS - 1) / 2) * slot.pitch,
    };
  };
  const act = {
    none: ko ? "아직 아무 일도 없음" : "nothing yet",
    visits: ko ? "조회수를 고침" : "change the views",
    title: ko ? "제목을 고침" : "change the title",
    read: ko ? "색인으로 찾아 읽기" : "read via an index",
    tidy: ko ? "페이지 안의 정리" : "tidy the page",
    entry: ko ? "색인에 적기" : "write index entries",
    vacuum: ko ? "청소 VACUUM" : "VACUUM",
    spare: ko ? "자리를 비워 둔 표" : "a table with room",
  }[s.act];
  const columns = ko ? "번호, 제목, 조회수" : "id, title, views";
  const spot = (n: number) => (ko ? `자리 ${n}` : `slot ${n}`);

  const entries = (which: "ids" | "titles", i: number, list: readonly Entry[]) =>
    list.map((e, k) => {
      const fresh = s.entered.includes(which) && k === list.length - 1;
      const reading = s.path.length > 0;
      const p = { x: index.x[i], y: index.y[i] + v.pick(-20, -10) + k * v.pick(62, 42) };
      const w = index.w - v.pick(44, 28);
      const to = center(e.slot);
      return [
        <Block
          key={`${which}-${e.key}-${e.slot}`}
          x={p.x}
          y={p.y}
          w={w}
          h={v.pick(46, 32)}
          depth={v.pick(8, 5)}
          mono={false}
          size={v.pick(19, 14)}
          tone={fresh ? "focus" : "active"}
          label={`${e.key}: ${spot(e.slot)}`}
          lift={fresh || reading}
        />,
        v.narrow ? null : (
          <Wire
            key={`to-${which}-${e.key}-${e.slot}`}
            from={{ x: to.flip ? p.x - w / 2 - 4 : p.x + w / 2 + 12, y: p.y }}
            to={{ x: to.door, y: to.y + (i ? 9 : -9) }}
            tone={fresh ? "focus" : "active"}
            active={fresh || reading}
            arrow
          />
        ),
      ];
    });

  const chain = (from: number, to: number) => {
    const a = center(from);
    const b = center(to);
    const x = a.edge;
    // 나가는 줄은 자리의 아래쪽에서, 들어오는 줄은 위쪽으로. 거슬러 올라가는 줄은 한 칸 더 바깥으로 돈다
    const out = x + a.side * v.pick(to < from ? 40 : 24, to < from ? 30 : two ? 16 : 19);
    const y1 = a.y + v.pick(12, 8);
    const y2 = b.y - v.pick(12, 8);
    const lit = s.path.includes(from) && s.path.includes(to);
    return (
      <Wire
        key={`chain-${from}-${to}`}
        from={{ x, y: y1 }}
        bend={[
          { x: out, y: y1 },
          { x: out, y: y2 },
        ]}
        to={{ x, y: y2 }}
        tone={lit ? "active" : "idle"}
        active={lit}
        arrow
      />
    );
  };

  const cell = (x: Slot, n: number) => {
    const c = center(n);
    const box = { x: c.x, y: c.y, w: slotW, h: slot.h };
    const seen = s.path.includes(n);
    if (!x) return <Block key={`free-${n}`} {...box} tone="ghost" />;
    const common = { ...box, depth: v.pick(9, 6), mono: false, size: v.pick(21, 14) };
    if (x.kind === "note")
      return (
        <Block
          key={`note-${n}`}
          {...common}
          size={v.pick(18, 13)}
          tone="dark"
          label={ko ? `자리 ${x.to}로` : `go to slot ${x.to}`}
        />
      );
    if (x.kind === "other")
      return (
        <Block
          key={`other-${x.id}`}
          {...common}
          tone="idle"
          label={ko ? `글 ${x.id}` : `post ${x.id}`}
        />
      );
    const wrote = s.wrote.includes(n);
    return (
      <Block
        key={`version-${x.title}-${x.visits}`}
        {...common}
        tone={x.dead ? (wrote ? "focus" : "idle") : wrote ? "focus" : "done"}
        label={`7, ${x.title}, ${x.visits}`}
        sub={
          !x.dead
            ? undefined
            : x.next !== null
              ? ko
                ? `다음은 자리 ${x.next}`
                : `next: slot ${x.next}`
              : ko
                ? "옛 버전"
                : "old version"
        }
        dim={x.dead && !seen && !wrote}
        lift={(wrote && !x.dead) || seen}
      />
    );
  };

  return [
    <Block
      key="act"
      x={v.cx}
      y={v.pick(66, 36)}
      w={v.pick(330, 200)}
      h={v.pick(48, 38)}
      depth={v.pick(9, 6)}
      mono={false}
      size={v.pick(20, 15)}
      tone={s.act === "none" ? "idle" : "active"}
      label={act}
      lift={s.act !== "none"}
    />,
    (["ids", "titles"] as const).map((which, i) => [
      <Zone
        key={`zone-${which}`}
        x={index.x[i]}
        y={index.y[i]}
        w={index.w}
        h={index.h}
        size={small}
        label={
          which === "ids" ? (ko ? "번호 색인" : "index on id") : ko ? "제목 색인" : "index on title"
        }
        on={s.entered.includes(which)}
        tone="focus"
      />,
      entries(which, i, s[which]),
    ]),
    page.x.map((x, i) => (
      <Zone
        key={`page-${i}`}
        x={x}
        y={page.y}
        w={page.w}
        h={page.h}
        size={small}
        label={
          v.narrow && two
            ? ko
              ? `페이지 ${i + 1}`
              : `page ${i + 1}`
            : ko
              ? `페이지 ${i + 1} (${columns})`
              : `page ${i + 1} (${columns})`
        }
        on={s.act === "tidy"}
        tone="active"
      />
    )),
    s.slots.map((x, i) => {
      const c = center(i + 1);
      return [
        <Say key={`no-${i + 1}`} x={c.no} y={c.y} size={v.pick(17, 13)} text={String(i + 1)} dim />,
        cell(x, i + 1),
      ];
    }),
    s.slots.flatMap((x, i) => {
      const to = x?.kind === "version" ? x.next : x?.kind === "note" ? x.to : null;
      return to === null || to === undefined ? [] : [chain(i + 1, to)];
    }),
  ];
}

export function HotUpdateScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "색인을 건드리지 않는 고치기" : "Updates that leave the indexes alone"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}

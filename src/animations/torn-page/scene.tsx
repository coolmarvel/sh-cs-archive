"use client";

// 페이지는 두 조각이 붙은 상자다. 앞 조각에 LSN, 뒤 조각에 값이 있다. 위가 메모리, 아래가 디스크다.
// 주황은 메모리에만 있는 것, 초록은 디스크에 있는 새것, 회색은 옛것, 빨강은 서로 어긋난 조각이다 (DB-007).
import {
  Block,
  Pill,
  Say,
  ScenePlayer,
  Shelf,
  Wire,
  Zone,
  type StageView,
  type Tone,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { OLD, describe, scenarios, type Page, type TornState } from "./frames";

function draw(s: TornState, v: StageView, ko: boolean) {
  const memory = { y: v.pick(118, 66), h: v.pick(172, 108) };
  const disk = { y: v.pick(359, 288), h: v.pick(294, 320) };
  const zone = v.pick(880, 376);
  const half = { w: v.pick(124, 76), h: v.pick(78, 52) };
  const twice = s.kind === "double";
  const home = { x: v.pick(250, 104), y: v.pick(twice ? 346 : 374, 212) };
  const top = { x: home.x, y: v.pick(130, 78) };
  const spare = { x: v.pick(710, 104), y: v.pick(346, 366) };
  const tape = { y: v.pick(378, 364) };
  const size = v.pick(18, 13);
  const name = (key: string, x: number, y: number, text: string) => (
    <Say key={key} x={x} y={y} size={v.pick(17, 12)} dim text={text} />
  );
  const drawPage = (
    key: string,
    p: Page,
    at: { x: number; y: number },
    look: { tone: [Tone, Tone]; lift?: boolean; from?: { x: number; y: number } },
  ) => [
    <Block
      key={`${key}-front`}
      x={at.x - half.w / 2}
      y={at.y}
      {...half}
      depth={v.pick(11, 7)}
      size={v.pick(21, 14)}
      tone={look.tone[0]}
      lift={look.lift}
      from={look.from && { x: look.from.x - half.w / 2, y: look.from.y }}
      label={`LSN ${p.lsn}`}
      sub={ko ? "앞 조각" : "front half"}
    />,
    <Block
      key={`${key}-back`}
      x={at.x + half.w / 2}
      y={at.y}
      {...half}
      depth={v.pick(11, 7)}
      size={v.pick(21, 14)}
      tone={look.tone[1]}
      lift={look.lift}
      from={look.from && { x: look.from.x + half.w / 2, y: look.from.y }}
      label={`B=${p.value}`}
      sub={ko ? "뒤 조각" : "back half"}
    />,
  ];
  const stored = (p: Page, torn: boolean): [Tone, Tone] => {
    if (torn) return ["danger", "danger"];
    return [p.lsn === OLD.lsn ? "idle" : "done", p.value === OLD.value ? "idle" : "done"];
  };
  const verdict: { text: string; tone: Tone } | null = s.lost
    ? { text: ko ? "130을 잃었다" : "130 is lost", tone: "danger" }
    : s.redoing !== null
      ? { text: ko ? "되살아났다" : "it is back", tone: "done" }
      : null;
  return [
    <Zone
      key="memory"
      x={v.cx}
      y={memory.y}
      w={zone}
      h={memory.h}
      size={size}
      on={!s.alive}
      tone={s.alive ? undefined : "danger"}
      label={`${ko ? "메모리" : "memory"}${s.alive ? "" : ko ? ": 꺼짐" : ": off"}`}
    />,
    <Zone
      key="disk"
      x={v.cx}
      y={disk.y}
      w={zone}
      h={disk.h}
      size={size}
      label={ko ? "디스크" : "disk"}
    />,
    s.memory ? (
      drawPage("memory", s.memory, top, {
        tone: s.lost ? ["danger", "danger"] : ["focus", "focus"],
        lift: s.redoing !== null,
        // 사본에서 되살릴 때는 로그에서, 아니면 디스크의 페이지에서 올라온다
        from: s.kind === "copy" && s.redoing !== null ? { x: v.pick(637, 133), y: tape.y } : home,
      })
    ) : (
      <Block
        key="empty"
        x={top.x}
        y={top.y}
        w={half.w * 2}
        h={half.h}
        tone="ghost"
        mono={false}
        size={v.pick(17, 12)}
        label={ko ? "비었음" : "empty"}
      />
    ),
    verdict && (s.redoing === s.log.length - 1 || s.lost) ? (
      <Pill
        key="verdict"
        x={v.pick(710, 304)}
        y={top.y}
        size={v.pick(20, 13)}
        text={verdict.text}
        tone={verdict.tone}
      />
    ) : null,
    name(
      "at-home",
      home.x,
      home.y - half.h / 2 - v.pick(34, 24),
      twice ? (ko ? "제자리" : "its place") : ko ? "페이지" : "the page",
    ),
    drawPage("home", s.home, home, {
      tone: stored(s.home, s.torn === "home"),
      lift: s.moved === "memory-home" || s.moved === "spare-home",
    }),
    s.moved === "memory-home" ? (
      <Wire
        key="write"
        from={{ x: home.x - half.w / 2, y: top.y + half.h / 2 + v.pick(8, 5) }}
        to={{ x: home.x - half.w / 2, y: home.y - half.h / 2 - v.pick(16, 11) }}
        tone="active"
        active
        arrow
      />
    ) : null,
    ...(twice && s.spare
      ? [
          name(
            "at-spare",
            spare.x,
            spare.y - half.h / 2 - v.pick(34, 24),
            ko ? "따로 둔 자리" : "spare place",
          ),
          drawPage("spare", s.spare, spare, {
            tone: stored(s.spare, s.torn === "spare"),
            lift: s.moved === "memory-spare",
            from: s.moved === "memory-spare" ? top : undefined,
          }),
          s.moved === "memory-spare" ? (
            <Wire
              key="aside"
              from={{ x: top.x + half.w + v.pick(20, 12), y: top.y }}
              bend={v.pick(
                [{ x: spare.x, y: top.y }],
                [
                  { x: top.x + half.w + 55, y: top.y },
                  { x: top.x + half.w + 55, y: spare.y },
                ],
              )}
              to={v.pick(
                { x: spare.x, y: spare.y - half.h / 2 - 54 },
                { x: spare.x + half.w + 14, y: spare.y },
              )}
              tone="active"
              active
              arrow
            />
          ) : null,
          s.moved === "spare-home" ? (
            <Wire
              key="repair"
              from={v.pick(
                { x: spare.x - half.w - 10, y: spare.y },
                { x: spare.x - half.w + 14, y: spare.y - half.h / 2 - 10 },
              )}
              to={v.pick(
                { x: home.x + half.w + 20, y: home.y },
                { x: home.x - half.w + 14, y: home.y + half.h / 2 + 8 },
              )}
              tone="active"
              active
              arrow
            />
          ) : null,
          name("at-log", v.pick(384, 304), v.pick(458, 244), ko ? "로그" : "log"),
          <Block
            key="small-log"
            x={v.pick(480, 304)}
            y={v.pick(458, 286)}
            w={v.pick(128, 106)}
            h={v.pick(56, 48)}
            depth={v.pick(9, 6)}
            size={v.pick(20, 14)}
            tone={s.redoing === null ? "done" : "active"}
            lift={s.redoing !== null}
            label={`B=${s.log[0].value}`}
            sub={ko ? `끝 ${s.log[0].end}` : `ends at ${s.log[0].end}`}
          />,
        ]
      : drawLog()),
  ];

  function drawLog() {
    const left = v.pick(506, 30);
    const copyW = v.pick(262, 206);
    const h = v.pick(104, 78);
    let x = left;
    return [
      name("at-log", v.pick(696, 200), home.y - half.h / 2 - v.pick(34, -96), ko ? "로그" : "log"),
      <Shelf key="shelf" x={v.pick(696, 200)} y={tape.y + h / 2 + 5} w={v.pick(392, 348)} />,
      ...s.log.flatMap((r, i) => {
        const w = r.copy ? copyW : v.pick(120, 106);
        const at = x + w / 2;
        x += w + v.pick(8, 8);
        const tone: Tone =
          s.redoing === i ? "active" : s.redoing !== null && i < s.redoing ? "idle" : "done";
        return [
          <Block
            key={`log-${r.end}`}
            x={at}
            y={tape.y}
            w={w}
            h={h}
            depth={v.pick(10, 6)}
            size={r.copy ? v.pick(18, 12) : v.pick(22, 15)}
            mono={!r.copy}
            tone={tone}
            lift={s.redoing === i}
            labelAt={r.copy ? "top" : "center"}
            label={r.copy ? (ko ? "페이지 사본" : "copy of the page") : `B=${r.value}`}
            sub={r.copy ? undefined : ko ? `끝 ${r.end}` : `ends at ${r.end}`}
          />,
          r.copy ? (
            <Block
              key="copy-front"
              x={at - v.pick(62, 48)}
              y={tape.y + v.pick(16, 13)}
              w={v.pick(118, 92)}
              h={v.pick(50, 36)}
              depth={0}
              size={v.pick(19, 13)}
              tone="dark"
              label={`LSN ${r.end}`}
            />
          ) : null,
          r.copy ? (
            <Block
              key="copy-back"
              x={at + v.pick(62, 48)}
              y={tape.y + v.pick(16, 13)}
              w={v.pick(118, 92)}
              h={v.pick(50, 36)}
              depth={0}
              size={v.pick(19, 13)}
              tone="dark"
              label={`B=${r.value}`}
            />
          ) : null,
        ];
      }),
    ];
  }
}

export function TornPageScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "반만 써진 페이지" : "A page that was only half written"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}

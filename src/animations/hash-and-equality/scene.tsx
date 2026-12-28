"use client";

// 해시와 같음 (DSA-006). 상자의 큰 글자가 키, 작은 수가 적어 둔 해시다. 아래의 표시가 해시와 글자를 견준 결과다.
import { Block, Pill, Say, ScenePlayer, Wire, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { sumOf, type Entry } from "../hash-table-slots/hash";
import { describe, scenarios, type EqualityState, type Verdict } from "./frames";

const toneOf: Record<Verdict, Tone> = {
  number: "idle",
  sum: "focus",
  letters: "danger",
  same: "done",
};

function draw(s: EqualityState, v: StageView, ko: boolean) {
  const one = s.rows.length === 1;
  const n = one ? s.rows[0].chain.length : 1;
  const box = { w: v.pick(170, 96), h: v.pick(84, 58) };
  const step = v.pick(230, 118);
  const rowY = (r: number) => (one ? v.pick(278, 258) : v.pick(232 + r * 124, 206 + r * 98));
  const x = (i: number) => v.cx + v.pick(24, 14) + (i - (n - 1) / 2) * step;
  const mark = box.h / 2 + v.pick(30, 22);
  const text = (verdict: Verdict, line: 0 | 1) => {
    if (line === 0)
      return verdict === "number"
        ? ko
          ? "해시 다름"
          : "hash differs"
        : ko
          ? "해시 같음"
          : "same hash";
    return verdict === "same"
      ? ko
        ? "글자 같음"
        : "same letters"
      : ko
        ? "글자 다름"
        : "letters differ";
  };
  const block = (e: Entry, i: number, r: number) => {
    const verdict = s.rows[r].slot === s.look ? s.seen[i] : undefined;
    const now = verdict !== undefined && i === s.seen.length - 1;
    const tone: Tone = verdict ? toneOf[verdict] : s.edited ? "violet" : "idle";
    return (
      <Block
        key={`e${e.id}`}
        x={x(i)}
        y={rowY(r)}
        w={box.w}
        h={box.h}
        depth={v.pick(10, 6)}
        size={v.pick(27, 17)}
        label={e.key}
        sub={String(e.hash)}
        tone={verdict === "number" && now ? "focus" : tone}
        lift={now}
        dim={verdict === "number" && !now}
      />
    );
  };
  return (
    <>
      {s.rows.flatMap((row, r) => [
        s.look === row.slot ? (
          <Pill
            key={`no${row.slot}`}
            x={x(0) - box.w / 2 - v.pick(44, 22)}
            y={rowY(r)}
            size={v.pick(20, 13)}
            mono
            text={String(row.slot)}
            tone={s.answer === "none" ? "danger" : s.answer === "found" ? "done" : "focus"}
          />
        ) : (
          <Say
            key={`no${row.slot}`}
            x={x(0) - box.w / 2 - v.pick(44, 22)}
            y={rowY(r)}
            size={v.pick(20, 14)}
            mono
            text={String(row.slot)}
            dim
          />
        ),
        ...(row.chain.length === 0
          ? [
              <Block
                key={`slot${row.slot}`}
                x={x(0)}
                y={rowY(r)}
                w={box.w}
                h={box.h}
                depth={0}
                tone="ghost"
              />,
            ]
          : []),
        ...row.chain
          .slice(1)
          .map((e, i) => (
            <Wire
              key={`w${e.id}`}
              from={{ x: x(i) + box.w / 2 + v.pick(10, 6), y: rowY(r) }}
              to={{ x: x(i + 1) - box.w / 2, y: rowY(r) }}
              tone={i + 1 < s.seen.length ? "focus" : "idle"}
              active={i + 1 < s.seen.length}
            />
          )),
        ...row.chain.map((e, i) => block(e, i, r)),
        ...(row.slot === s.look
          ? s.seen.flatMap((verdict, i) => [
              <Pill
                key={`a${i}`}
                x={x(i)}
                y={rowY(r) + mark}
                size={v.pick(17, 12)}
                text={text(verdict, 0)}
                tone={verdict === "number" ? "idle" : "focus"}
              />,
              ...(verdict === "letters" || verdict === "same"
                ? [
                    <Pill
                      key={`b${i}`}
                      x={x(i)}
                      y={rowY(r) + mark + v.pick(40, 30)}
                      size={v.pick(17, 12)}
                      text={text(verdict, 1)}
                      tone={toneOf[verdict]}
                    />,
                  ]
                : []),
            ])
          : []),
      ])}
      {s.want ? (
        <>
          <Block
            key={`want-${s.want}`}
            x={v.cx + v.pick(24, 14)}
            y={v.pick(one ? 130 : 108, one ? 142 : 100)}
            w={box.w}
            h={box.h}
            depth={v.pick(10, 6)}
            size={v.pick(27, 17)}
            label={s.want}
            sub={String(sumOf(s.want))}
            tone="violet"
          />
          <Say
            key="want-title"
            x={v.cx + v.pick(24, 14)}
            y={v.pick(one ? 66 : 46, one ? 94 : 52)}
            size={v.pick(18, 13)}
            text={ko ? "찾는 키와 그 해시" : "the key we want and its hash"}
            dim
          />
        </>
      ) : null}
      {s.edited && s.answer === "none" && s.want === null ? (
        <Pill
          key="lost"
          x={v.cx + v.pick(24, 14)}
          y={v.pick(108, 100)}
          size={v.pick(20, 14)}
          text={ko ? "fig 도 figs 도 찾지 못함" : "neither fig nor figs is found"}
          tone="danger"
        />
      ) : null}
      {s.rows.length === 2 && s.look === 1 ? (
        <Pill
          key="empty"
          x={x(0)}
          y={rowY(0)}
          size={v.pick(18, 13)}
          text={ko ? "비었음" : "empty"}
          tone="danger"
        />
      ) : null}
    </>
  );
}

export function HashAndEqualityScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "해시를 견주고 글자를 견주기" : "Compare the hash, then the letters"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}

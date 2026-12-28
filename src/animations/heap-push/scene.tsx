"use client";

// 넣기 (DSA-004). 보라가 새 값, 주황이 견주는 부모, 파랑이 지나온 길이다. 자리를 잡으면 새 값이 초록이 된다.
import { Block, Pill, ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { heapActors, heapPlace } from "../heap-in-an-array/heap-actors";
import { BIG, START, describe, scenarios, type PushState } from "./frames";

function draw(s: PushState, v: StageView, ko: boolean) {
  const tall = s.items.length >= BIG.length;
  const slots = tall ? BIG.length + 1 : START.length + 1;
  const head = v.pick(tall ? 46 : 62, 52);
  const look = { levels: tall ? 4 : 3, above: head, slots, numbers: true };
  const place = heapPlace(v, look);
  const headY = place.top - place.node.h / 2 - head + v.pick(16, 14);
  const tone = (i: number): Tone =>
    i === s.at
      ? s.done
        ? "done"
        : "violet"
      : i === s.other
        ? "focus"
        : s.path.includes(i)
          ? "active"
          : "idle";
  return (
    <>
      {heapActors(v, s.items, {
        ...look,
        tone,
        lift: (i) => i === s.at || i === s.other,
        wire: (i) =>
          (i === s.at && s.other !== null) || (s.path.includes(i) && i !== s.at)
            ? i === s.at
              ? "focus"
              : "active"
            : null,
      })}
      {s.waiting ? (
        <Block
          key={`n${s.waiting.id}`}
          x={v.cx - v.pick(300, 140)}
          y={headY + v.pick(12, 8)}
          w={place.node.w}
          h={place.node.h}
          depth={v.pick(8, 5)}
          size={v.pick(25, 17)}
          label={String(s.waiting.key)}
          tone="violet"
          lift
        />
      ) : null}
      <Pill
        key="count"
        x={v.cx + v.pick(300, 102)}
        y={headY + v.pick(6, 4)}
        text={ko ? `견줌 ${s.looked}, 바꿈 ${s.moved}` : `${s.looked} compared, ${s.moved} swapped`}
        size={v.pick(19, 13)}
        tone={s.done ? "done" : s.looked ? "focus" : "idle"}
      />
    </>
  );
}

export function HeapPushScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "끝에 붙이고 위로 올리기" : "Add at the end, then move up"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}

"use client";

// OSI 일곱 계층이 하는 일: 두꺼운 판 일곱 장이 쌓여 있고, 한 장씩 나오면 옆에서 그 층의 일을 작은 그림으로 보인다.
import { Block, Device, Say, ScenePlayer, Wire, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { LAYERS, describe, scenarios, type SevenState } from "./frames";

/** 바꿔 끼우는 두 층의 이름 */
const LOW = {
  wired: { 2: { ko: "이더넷", en: "Ethernet" }, 1: { ko: "케이블", en: "Cable" } },
  wireless: { 2: { ko: "Wi-Fi", en: "Wi-Fi" }, 1: { ko: "전파", en: "Radio" } },
} as const;

/** 층 하나가 하는 일을 물건 몇 개로 보인 그림. 가운데가 (x, y) 다 */
function job(n: number, v: StageView) {
  const x = v.pick(690, 200);
  const y = v.pick(236, 328);
  const k = v.pick(1, 0.64);
  const at = (dx: number, dy = 0) => ({ x: x + dx * k, y: y + dy * k });
  const value = v.pick(34, 21);
  // 좁은 화면에서는 위 라우터의 안테나가 더미에 닿지 않게 덜 벌린다
  const up = v.pick(-70, -30);
  const down = v.pick(70, 60);
  switch (n) {
    case 7:
      return <Device key="job7" kind="terminal" {...at(0)} size={170 * k} tone="active" />;
    case 6:
      return (
        <>
          <Wire key="job6w" from={at(-40)} to={at(48)} active arrow after={1} />
          <Block key="job6a" {...at(-98)} w={100 * k} h={100 * k} label="H" size={value} />
          <Block
            key="job6b"
            {...at(106)}
            w={100 * k}
            h={100 * k}
            label="48"
            size={value}
            tone="active"
            from={at(-98)}
            after={1}
          />
        </>
      );
    case 5:
      return (
        <>
          <Wire key="job5w" from={at(-62)} to={at(62)} active after={1} />
          <Device key="job5a" kind="person" {...at(-112)} size={104 * k} tone="active" />
          <Device key="job5b" kind="person" {...at(112)} size={104 * k} tone="teal" />
        </>
      );
    case 4:
      return ["1", "2", "3"].map((label, i) => (
        <Block
          key={`job4${label}`}
          {...at((i - 1) * 108)}
          w={88 * k}
          h={88 * k}
          label={label}
          size={value}
          tone="active"
          from={at(0)}
          after={i * 0.5}
        />
      ));
    case 3:
      return (
        <>
          <Wire key="job3a" from={at(-78, 10)} to={at(78, up + 16)} active after={1} />
          <Wire key="job3b" from={at(-78, 22)} to={at(78, down + 10)} />
          <Device key="job3r" kind="router" {...at(-116)} size={94 * k} tone="active" lift />
          <Device key="job3s" kind="router" {...at(116, up)} size={94 * k} tone="active" />
          <Device key="job3t" kind="router" {...at(116, down)} size={94 * k} tone="idle" />
        </>
      );
    case 2:
      return (
        <>
          <Wire key="job2w" from={at(-62, 4)} to={at(58, 4)} active after={1} />
          <Device key="job2a" kind="pc" {...at(-112)} size={112 * k} tone="active" />
          <Device key="job2b" kind="switch" {...at(112)} size={112 * k} tone="active" />
        </>
      );
    default:
      return (
        <>
          <Wire key="job1w" from={at(-160, 62)} to={at(160, 62)} active />
          {[..."0100"].map((bit, i) => (
            <Block
              key={`job1${i}`}
              {...at((i - 1.5) * 84, -6)}
              w={66 * k}
              h={66 * k}
              label={bit}
              size={value}
              tone={bit === "1" ? "active" : "idle"}
              after={i * 0.35}
            />
          ))}
        </>
      );
  }
}

function tone(n: number, s: SevenState) {
  if (s.at === n) return "active";
  if (s.seen.includes(n)) return "done";
  return s.bottom === "wired" && n <= 2 ? "active" : "idle";
}

function draw(s: SevenState, v: StageView, locale: Locale) {
  const swapping = s.bottom !== "names";
  const w = v.pick(swapping ? 270 : 300, 180);
  const h = v.pick(46, 30);
  const pitch = v.pick(58, 37);
  const depth = v.pick(15, 9);
  const size = v.pick(22, 15);
  const x = s.centered ? v.cx : v.pick(264, 200);
  const top = (s.centered ? v.cy : v.pick(v.cy, 142)) - pitch * 3;
  const y = (n: number) => top + (7 - n) * pitch;
  // 바꿔 끼우는 두 층이 쉬는 자리는 더미의 양옆이다. 넓은 화면에서는 빈자리가 다 드러나게 비켜선다
  const aside = v.pick(285, 94);
  const layers = [...LAYERS].reverse();
  const info = LAYERS.find((l) => l.n === s.at);
  return (
    <>
      {swapping && (s.bottom === "pulled" || s.bottom === "ready")
        ? [1, 2].map((n) => (
            <Block key={`gap${n}`} x={v.cx} y={y(n)} w={w} h={h} tone="ghost" depth={0} />
          ))
        : null}
      {layers
        .filter((l) => !swapping || l.n > 2)
        .map((l) => (
          <Block
            key={`slab${l.n}`}
            x={s.at === l.n ? x + v.pick(46, 12) : x}
            y={y(l.n)}
            w={w}
            h={h}
            depth={depth}
            size={size}
            mono={false}
            align="left"
            label={`${l.n}  ${l.name[locale]}`}
            tone={tone(l.n, s)}
            lift={s.at === l.n}
            after={s.at === null && s.seen.length === 7 ? (7 - l.n) * 0.12 : 0}
          />
        ))}
      {swapping
        ? ([1, 2] as const).flatMap((n) => {
            // 좁은 화면에는 셋을 나란히 놓을 자리가 없어, 새 층이 오면 옛 층은 사라진다
            const wired = s.bottom !== "wireless" && !(v.narrow && s.bottom === "ready");
            const ready = s.bottom === "ready" || s.bottom === "wireless";
            return [
              wired ? (
                <Block
                  key={`wired${n}`}
                  x={s.bottom === "wired" ? v.cx : v.cx + aside}
                  y={y(n)}
                  w={w}
                  h={h}
                  depth={depth}
                  size={size}
                  mono={false}
                  align="left"
                  label={`${n}  ${LOW.wired[n][locale]}`}
                  tone={s.bottom === "wired" ? "active" : "idle"}
                  dim={s.bottom === "ready"}
                  after={(2 - n) * 0.3}
                />
              ) : null,
              ready ? (
                <Block
                  key={`wireless${n}`}
                  x={s.bottom === "ready" ? v.cx - aside : v.cx}
                  y={y(n)}
                  w={w}
                  h={h}
                  depth={depth}
                  size={size}
                  mono={false}
                  align="left"
                  label={`${n}  ${LOW.wireless[n][locale]}`}
                  tone="teal"
                  lift={s.bottom === "ready"}
                  from={{ x: v.cx - aside - v.pick(120, 60), y: y(n) }}
                  after={(2 - n) * 0.3}
                />
              ) : null,
            ];
          })
        : null}
      {info ? (
        <>
          {job(info.n, v)}
          <Say
            key="job"
            x={v.pick(690, 200)}
            y={v.pick(394, 418)}
            text={info.job[locale]}
            size={v.pick(26, 18)}
          />
        </>
      ) : null}
    </>
  );
}

export function OsiSevenLayersScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={locale === "ko" ? "OSI 일곱 계층이 하는 일" : "What each of the seven OSI layers does"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}

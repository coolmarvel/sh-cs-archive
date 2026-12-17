"use client";

// TCP/IP 4계층과 OSI: 일곱 판이 네 번에 나눠 오른쪽으로 날아가 두꺼운 덩어리 넷이 된다. 왼쪽에는 점선 이름이 남는다.
import { Block, Say, ScenePlayer, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { LAYERS } from "../osi-seven-layers/frames";
import { MERGES, describe, scenarios, type MergeState } from "./frames";

function draw(s: MergeState, v: StageView, locale: Locale) {
  const w = v.pick(290, 176);
  const h = v.pick(47, 37);
  const pitch = v.pick(57, 46);
  const depth = v.pick(14, 8);
  const size = v.pick(21, 15);
  const begun = s.now !== null || s.done.length > 0;
  const left = begun ? v.pick(288, 103) : v.cx;
  const right = v.pick(672, 293);
  const y = (n: number) => v.pick(286, 244) + (4 - n) * pitch;
  const groupOf = (n: number) => MERGES.find((m) => m.from.includes(n))!;
  const heading = v.pick(54, 54);
  return (
    <>
      <Say key="osi" x={left} y={heading} text="OSI" size={v.pick(24, 17)} tone="idle" />
      {begun ? (
        <Say key="tcpip" x={right} y={heading} text="TCP/IP" size={v.pick(24, 17)} tone="active" />
      ) : null}
      {LAYERS.map((l) => {
        const group = groupOf(l.n).id;
        if (group !== s.now && !s.done.includes(group)) return null;
        const called = s.called.includes(l.n);
        return (
          <Block
            key={`name${l.n}`}
            x={left}
            y={y(l.n)}
            w={w}
            h={h}
            depth={called ? depth : 0}
            tone={called ? "focus" : "ghost"}
            lift={called}
            mono={false}
            size={size}
            label={called ? `L${l.n}  ${l.name[locale]}` : `${l.n}  ${l.name[locale]}`}
          />
        );
      })}
      {[...LAYERS].reverse().map((l) => {
        const group = groupOf(l.n).id;
        if (s.done.includes(group)) return null;
        const flying = group === s.now;
        // 떠오른 덩어리 뒤에 꼭 맞게 숨도록 같은 만큼 올라간다
        const merged = (groupOf(l.n).from.length - 1) * pitch + h;
        const rise = Math.min(8, merged * 0.08);
        return (
          <Block
            key={`slab${l.n}`}
            x={flying ? right : left}
            y={y(l.n) - (flying ? rise : 0)}
            w={w}
            h={h}
            depth={depth}
            tone={flying ? "active" : "idle"}
            mono={false}
            size={size}
            label={flying ? undefined : `${l.n}  ${l.name[locale]}`}
          />
        );
      })}
      {[...MERGES].reverse().map((m) => {
        if (m.id !== s.now && !s.done.includes(m.id)) return null;
        const top = y(m.from[0]) - h / 2;
        const bottom = y(m.from.at(-1)!) + h / 2;
        return (
          <Block
            key={m.id}
            x={right}
            y={(top + bottom) / 2}
            w={w}
            h={bottom - top}
            depth={depth}
            tone={m.id === s.now ? "active" : "done"}
            lift={m.id === s.now}
            mono={false}
            size={v.pick(21, 15)}
            label={`${m.name[locale]}: ${m.protocols[locale]}`}
            after={m.id === s.now ? 1.5 : 0}
          />
        );
      })}
    </>
  );
}

export function TcpIpLayersScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "OSI 일곱 층이 TCP/IP 네 층이 된다"
          : "OSI's seven layers become TCP/IP's four"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}

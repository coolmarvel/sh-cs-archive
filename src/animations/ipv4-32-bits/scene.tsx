"use client";

// 주소 하나를 비트로 (NET-006): 위는 우리가 적는 수, 아래는 비트 32칸. 넓은 쪽은 한 줄, 좁은 쪽은 바이트마다 한 줄.
import { Block, Say, ScenePlayer, spread } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { bitsOf, toInt } from "@/lib/ipv4";
import { CUT, bytesOf, describe, scenarios, sumOf } from "./frames";

export function Ipv432BitsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "주소 하나를 비트로 펼치기" : "Unfolding one address into bits"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => {
        const bytes = bytesOf(s.ip);
        const bits = bitsOf(toInt(s.ip));
        const joined = s.shape !== "bytes";
        const started = s.open.length > 0;
        // 좁은 쪽: 한 수로 이을 때만 위로 올라가 아래에 자리를 낸다
        const rowY = (b: number) => (joined ? 60 : 104) + b * 82;
        const bitAt = (i: number) => {
          const b = Math.floor(i / 8);
          const j = i % 8;
          if (v.narrow) return { x: joined ? spread(200, 8, 44, j) : 133 + 33 * j, y: rowY(b) };
          if (s.shape === "split") return { x: 61 + 26.5 * i + (i >= CUT ? 16 : 0), y: 374 };
          return { x: joined ? 61.5 + 27 * i : 60.75 + 25.5 * i + 16 * b, y: 374 };
        };
        const byteAt = (b: number) => {
          if (v.narrow) {
            if (joined) return { x: spread(200, 4, 84, b), y: 400 };
            return { x: started ? 58 : 200, y: rowY(b) };
          }
          return { x: spread(480, 4, joined ? 196 : 220, b), y: started ? 190 : 270 };
        };
        const top = { x: v.cx, y: v.pick(190, 400) };
        const h = v.pick(124, 60);
        return (
          <>
            {s.shape === "split"
              ? null
              : bytes.map((value, b) => (
                  <Block
                    key={`byte-${b}`}
                    x={byteAt(b).x}
                    y={byteAt(b).y}
                    w={v.pick(196, 84)}
                    h={v.narrow ? 56 : h}
                    tone={s.now.includes(b) || s.summed === b ? "focus" : "active"}
                    label={joined ? undefined : value}
                    size={v.pick(54, 28)}
                    lift={s.now.includes(b) || s.summed === b}
                    dim={started && !joined && !s.open.includes(b)}
                  />
                ))}
            {s.shape === "whole" ? (
              <Block
                key="whole"
                x={top.x}
                y={top.y + v.pick(3, 2)}
                w={v.pick(812, 352)}
                h={h + v.pick(12, 8)}
                tone="focus"
                label={String(toInt(s.ip))}
                size={v.pick(60, 34)}
                lift
                after={1}
              />
            ) : null}
            {s.shape === "split" ? (
              <>
                <Block
                  key="network"
                  x={v.pick(363, 146)}
                  y={top.y}
                  w={v.pick(630, 236)}
                  h={h}
                  tone={s.changed.some((i) => i < CUT) ? "focus" : "teal"}
                  label={bytes.slice(0, 3).join(".")}
                  sub={ko ? "네트워크" : "network"}
                  size={v.pick(50, 24)}
                  lift={s.changed.some((i) => i < CUT) || s.look === "network"}
                  dim={s.look === "host"}
                  from={top}
                />
                <Block
                  key="host"
                  x={v.pick(806, 324)}
                  y={top.y}
                  w={v.pick(206, 96)}
                  h={h}
                  tone={s.changed.some((i) => i >= CUT) ? "focus" : "violet"}
                  label={bytes[3]}
                  sub={ko ? "호스트" : "host"}
                  size={v.pick(50, 24)}
                  lift={s.changed.some((i) => i >= CUT) || s.look === "host"}
                  dim={s.look === "network"}
                  from={top}
                />
              </>
            ) : null}
            {bits.map((bit, i) => {
              const b = Math.floor(i / 8);
              if (!s.open.includes(b)) return null;
              const part = s.shape === "split" ? (i < CUT ? "teal" : "violet") : null;
              return (
                <Block
                  key={`bit-${i}`}
                  x={bitAt(i).x}
                  y={bitAt(i).y}
                  w={v.pick(22, joined ? 36 : 28)}
                  h={v.pick(84, 44)}
                  depth={v.pick(6, 5)}
                  tone={s.changed.includes(i) ? "focus" : (part ?? (bit ? "active" : "dark"))}
                  label={String(bit)}
                  size={v.pick(25, 21)}
                  lift={s.changed.includes(i)}
                  dim={s.look !== null && i < CUT !== (s.look === "network")}
                  from={byteAt(b)}
                  after={s.now.includes(b) ? (i % 8) * 0.1 : 0}
                />
              );
            })}
            {s.summed === null ? null : (
              <Say
                key={`sum-${s.summed}`}
                x={v.narrow ? 248 : byteAt(s.summed).x}
                y={bitAt(s.summed * 8).y + v.pick(72, 35)}
                text={`${sumOf(s.ip, s.summed)}${s.summed === 2 ? "" : ` = ${bytes[s.summed]}`}`}
                size={v.pick(24, 15)}
                tone="focus"
                mono
                after={s.now.length ? 1 : 0}
              />
            )}
          </>
        );
      }}
    </ScenePlayer>
  );
}

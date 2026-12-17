"use client";

// 계층별 프로토콜 이름: https 주소를 여는 동안 블록이 위에서 하나씩 떨어져 두 탑이 된다. 블록의 높이가 맡는 계층이다.
import { Block, Say, ScenePlayer, type StageView } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/locale-context";
import { PROTOS, describe, scenarios, type TowerState } from "./frames";

function draw(s: TowerState, v: StageView, locale: Locale) {
  const pitch = v.pick(68, 57);
  const h = v.pick(58, 47);
  const y = (layer: number) => v.pick(440, 372) - (layer - 2) * pitch;
  const tower = {
    base: { x: v.pick(516, 213), w: v.pick(660, 324) },
    name: { x: v.pick(334, 125), w: v.pick(296, 148) },
    page: { x: v.pick(680, 291), w: v.pick(332, 168) },
  };
  const now = s.now.flatMap((id) => (id === "mime" ? [] : [PROTOS[id]]));
  const lit = (layer: number) =>
    now.some((p) => p.from <= layer && layer <= p.to) || (layer === 7 && s.now.includes("mime"));
  return (
    <>
      {[2, 3, 4, 5, 6, 7].map((layer) => (
        <Say
          key={`level${layer}`}
          x={v.pick(132, 30)}
          y={y(layer)}
          text={v.narrow ? String(layer) : locale === "ko" ? `${layer}계층` : `Layer ${layer}`}
          size={v.pick(19, 15)}
          tone={lit(layer) ? "focus" : "idle"}
        />
      ))}
      {s.stack.map((id) => {
        if (id === "mime")
          return (
            <Block
              key={id}
              x={tower.page.x + v.pick(78, 36)}
              y={y(7)}
              w={v.pick(146, 86)}
              h={v.pick(38, 30)}
              depth={v.pick(8, 5)}
              label="text/html"
              size={v.pick(19, 13)}
              tone="focus"
              from={{ x: tower.page.x + v.pick(78, 36), y: -30 }}
            />
          );
        const p = PROTOS[id];
        const { x, w } = tower[p.tower];
        const fresh = s.now.includes(id);
        const top = y(p.to) - h / 2;
        const bottom = y(p.from) + h / 2;
        return (
          <Block
            key={id}
            x={x}
            y={(top + bottom) / 2}
            w={w}
            h={bottom - top}
            depth={v.pick(14, 8)}
            mono={false}
            label={p.label[locale]}
            // 좁은 화면에서는 이름만 크게 적는다. 하는 일은 단계 설명과 아래 표에 있다
            sub={v.narrow ? undefined : p.sub[locale]}
            size={v.pick(24, 20)}
            align={id === "http" ? "left" : "center"}
            tone={fresh ? "active" : p.tower === "base" ? "dark" : "done"}
            lift={fresh}
            from={{ x, y: -60 }}
            after={fresh ? s.now.indexOf(id) : 0}
          />
        );
      })}
    </>
  );
}

export function LayerProtocolsScene() {
  const locale = useLocale();
  return (
    <ScenePlayer
      title={
        locale === "ko"
          ? "https 주소 하나를 열 때 쌓이는 프로토콜"
          : "The protocols that stack up to open one https page"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, locale)}
    </ScenePlayer>
  );
}

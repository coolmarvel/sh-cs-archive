"use client";

// 왼쪽(좁은 화면에서는 위)이 표의 한 페이지, 오른쪽(아래)이 지금의 상태와 T3 이 찍어 둔 스냅숏이다.
// 초록이 보이는 버전과 확정, 흐린 것이 보이지 않는 버전이다. 스냅숏에서는 청록이 끝남, 주황이 하는 중, 점선이 아직 쓰이지 않은 번호다 (DB-005).
import { ScenePlayer, type StageView, type Tone } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  FATE_TONE,
  asRow,
  drawPage,
  drawTiles,
  fateText,
  type Tile,
} from "../row-versions/version-actors";
import { describe, scenarios, type Noted, type PickState } from "./frames";

const NOTED: Readonly<Record<Noted, { tone: Tone; ko: string; en: string }>> = {
  done: { tone: "teal", ko: "끝남", en: "done" },
  running: { tone: "focus", ko: "하는 중", en: "running" },
  later: { tone: "ghost", ko: "아직", en: "not yet" },
};

function draw(s: PickState, v: StageView, ko: boolean) {
  const shape = { slots: 4, tight: true, x: v.pick(278, 200), y: v.pick(296, 157) };
  const side = { x: v.pick(734, 200), w: v.pick(380, 366), h: v.pick(188, 84) };
  const tile = {
    w: v.pick(s.now.length > 2 ? 80 : 120, s.now.length > 2 ? 74 : 100),
    h: v.pick(72, 42),
    gap: v.pick(13, 12),
  };
  const consulted = (id: number) => {
    const x = s.look && s.versions.find((o) => o.slot === s.look!.slot);
    return Boolean(x && (x.born === id || x.died === id));
  };
  const now: Tile[] = s.now.map((x) => ({
    key: String(x.id),
    label: String(x.id),
    sub: x.fate ? fateText(x.fate, ko) : ko ? "아직 없음" : "unused",
    tone: x.fate ? FATE_TONE[x.fate] : "ghost",
    lift: s.fresh === "now" && x.id === 12,
  }));
  const snap: Tile[] = (s.snap ?? []).map((x) => ({
    key: String(x.id),
    label: String(x.id),
    sub: ko ? NOTED[x.noted].ko : NOTED[x.noted].en,
    tone: NOTED[x.noted].tone,
    lift: consulted(x.id),
  }));
  const blank: Tile[] = s.now.map((x) => ({
    key: String(x.id),
    label: "",
    sub: "",
    tone: "ghost",
  }));
  return [
    drawPage(
      v,
      shape,
      s.versions.map(asRow),
      (slot) => {
        const seen = s.verdict[slot];
        const now = s.look?.slot === slot ? s.look : null;
        return {
          tone: seen ? "done" : "idle",
          lift: Boolean(now) || (seen === true && s.look === null),
          dim: seen === false && !now,
          born: now ? { tone: NOTED[now.born].tone, lift: true } : undefined,
          third: now?.died ? { tone: NOTED[now.died].tone, lift: true } : undefined,
        };
      },
      ko,
    ),
    drawTiles(
      v,
      "now",
      { ...side, y: v.pick(164, 311) },
      ko ? "지금의 상태" : "status right now",
      now,
      tile,
      s.fresh === "now" ? "done" : undefined,
    ),
    drawTiles(
      v,
      "snap",
      { ...side, y: v.pick(376, 403) },
      ko ? "T3 의 스냅숏" : "T3's snapshot",
      s.snap ? snap : blank,
      tile,
      s.fresh === "snap" ? "teal" : undefined,
    ),
  ];
}

export function WhichVersionIsVisibleScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "스냅숏으로 버전 고르기" : "Choosing versions with a snapshot"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => draw(s, v, ko)}
    </ScenePlayer>
  );
}

"use client";

// 갱신 손실 (DB-004). 그림은 deposit-scene.tsx.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawDeposit } from "./deposit-scene";
import { describe, scenarios } from "./frames";

export function LostUpdateScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "두 입금 가운데 하나가 사라진다" : "One of two deposits disappears"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => drawDeposit(s, v, ko)}
    </ScenePlayer>
  );
}

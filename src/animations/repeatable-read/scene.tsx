"use client";

// REPEATABLE READ (DB-004). 그림은 READ COMMITTED 와 같은 photo-scene.tsx.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { drawPhoto } from "../read-committed/photo-scene";
import { describe, scenarios } from "./frames";

export function RepeatableReadScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "처음 찍은 스냅숏을 끝까지" : "One snapshot to the end"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => drawPhoto(s, v, ko)}
    </ScenePlayer>
  );
}

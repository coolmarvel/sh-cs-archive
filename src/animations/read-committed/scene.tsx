"use client";

// READ COMMITTED (DB-004). 그림은 photo-scene.tsx.
import { ScenePlayer } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios } from "./frames";
import { drawPhoto } from "./photo-scene";

export function ReadCommittedScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "문장마다 새 스냅숏" : "A new snapshot for every statement"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => drawPhoto(s, v, ko)}
    </ScenePlayer>
  );
}

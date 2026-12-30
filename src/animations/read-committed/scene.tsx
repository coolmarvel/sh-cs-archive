"use client";

// READ COMMITTED (DB-004). 그림은 photo-scene.tsx.
import { scene } from "@/components/stage";
import { describe, scenarios } from "./frames";
import { drawPhoto } from "./photo-scene";

export default scene(
  { ko: "문장마다 새 스냅숏", en: "A new snapshot for every statement" },
  { scenarios, describe },
  drawPhoto,
);

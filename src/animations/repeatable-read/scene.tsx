"use client";

// REPEATABLE READ (DB-004). 그림은 READ COMMITTED 와 같은 photo-scene.tsx.
import { scene } from "@/components/stage";
import { drawPhoto } from "../read-committed/photo-scene";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "처음 찍은 스냅숏을 끝까지", en: "One snapshot to the end" },
  { scenarios, describe },
  drawPhoto,
);

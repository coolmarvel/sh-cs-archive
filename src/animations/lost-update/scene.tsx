"use client";

// 갱신 손실 (DB-004). 그림은 deposit-scene.tsx.
import { scene } from "@/components/stage";
import { drawDeposit } from "./deposit-scene";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "두 입금 가운데 하나가 사라진다", en: "One of two deposits disappears" },
  { scenarios, describe },
  drawDeposit,
);

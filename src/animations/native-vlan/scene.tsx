"use client";

// 네이티브 VLAN (NET-016): 두 층의 스위치 그림은 "태그와 트렁크" 와 같다. 트렁크 포트 아래에 태그 없는 것을 몇 번으로 보는지 적는다.
import { drawTwoSwitches } from "@/animations/vlan-tag/two-switches";
import { scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "네이티브 VLAN: 태그가 없을 때의 약속", en: "The native VLAN: what no tag means" },
  { scenarios, describe },
  drawTwoSwitches,
);

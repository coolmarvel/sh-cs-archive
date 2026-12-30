"use client";

// 위가 주 서버, 아래가 동기 대기 서버 하나나 둘이다. 로그의 상자 하나가 확정 하나이고, 상자 위의 알약이 확정을 부탁한 쪽이 받은 답이다.
// 상자의 색: 주황은 주 서버에만 있는 것, 파랑은 대기 서버가 받은 것, 초록은 대기 서버의 디스크에도 있는 것 (DB-008).
import { drawCommits } from "@/animations/synchronous-replication/commit-tape";
import { scene } from "@/components/stage";
import { describe, scenarios, type StopState } from "./frames";

export default scene(
  { ko: "답할 대기 서버가 없을 때의 확정", en: "Commits with no standby to answer" },
  { scenarios, describe },
  (s: StopState, v, ko) => drawCommits(s, v, ko),
);

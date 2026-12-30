"use client";

// 시그널과 종료 상태: 128+N, 130, 137, 143 읽기 (레슨 signal-exit-status-128).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "시그널 종료 상태와 128+N", en: "Signal exit status & 128+N" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "codes"
          ? ko
            ? "명령 실행과 종료 원인"
            : "Command & exit cause"
          : ko
            ? "종료 방식과 커널 wait 상태"
            : "Exit path & wait status"
      }
      bottom={
        s.mode === "codes"
          ? ko
            ? "셸 $? 값과 시그널 역조회"
            : "Shell $? & signal lookup"
          : ko
            ? "매크로 판정과 감독자 해석"
            : "Macro values & supervisor view"
      }
    />
  ),
);

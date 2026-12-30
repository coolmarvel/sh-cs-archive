"use client";

// 점잖게 끝내기: SIGTERM, 유예 시간, SIGKILL 과 컨테이너 PID 1 (레슨 graceful-shutdown-and-pid1).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "점잖게 끝내기와 컨테이너 PID 1", en: "Graceful shutdown & container PID 1" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "shutdown"
          ? ko
            ? "대상 프로세스와 종료 시그널"
            : "Target process & stop signal"
          : ko
            ? "컨테이너 PID 1 설정과 종료 요청"
            : "Container PID 1 setup & stop"
      }
      bottom={
        s.mode === "shutdown"
          ? ko
            ? "정리 여부와 종료 상태"
            : "Cleanup & exit outcome"
          : ko
            ? "종료 동작과 결과"
            : "Shutdown behavior & result"
      }
    />
  ),
);

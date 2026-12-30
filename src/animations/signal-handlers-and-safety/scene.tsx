"use client";

// 시그널 처리기, async-signal-safety, 블록 합쳐짐, fork/exec 상속 (레슨 signal-handlers-and-safety).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "시그널 처리기, 차단, fork/exec", en: "Signal handlers, masks & fork/exec" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "safety"
          ? ko
            ? "실행 흐름과 시그널 처리기"
            : "Execution flow & signal handler"
          : ko
            ? "시그널 마스크와 프로세스 호출"
            : "Signal masks & process calls"
      }
      bottom={
        s.mode === "safety"
          ? ko
            ? "안전성 결과와 정리 흐름"
            : "Safety outcome & cleanup flow"
          : ko
            ? "전달 횟수와 마스크 변화"
            : "Delivery count & mask result"
      }
    />
  ),
);

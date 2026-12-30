"use client";

// 시그널: 비동기 알림과 기본 동작, 잡을 수 없는 예외 (레슨 linux-signals-and-defaults).
import { scene } from "@/components/stage";
import { FourBoxes } from "./four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "시그널 기본 동작과 예외", en: "Signal defaults & exceptions" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "defaults"
          ? ko
            ? "시그널과 처리 방식 설정"
            : "Signals & disposition setup"
          : ko
            ? "대상 프로세스 상태와 시그널"
            : "Process state & sent signal"
      }
      bottom={
        s.mode === "defaults"
          ? ko
            ? "커널 판정과 실제 결과"
            : "Kernel rule & outcome"
          : ko
            ? "프로세스 반응과 이유"
            : "Process outcome & reason"
      }
    />
  ),
);

"use client";

// 특수 비트 setuid, setgid, sticky 와 s/S, t/T, 해제 규칙 (레슨 special-bits-suid-sgid-sticky).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "특수 비트 setuid, setgid, sticky", en: "Special bits: setuid, setgid, sticky" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "three-bits"
          ? ko
            ? "대상 파일/디렉터리와 실행 행동"
            : "Target entry & action"
          : ko
            ? "모드 비교와 chmod 적용"
            : "Mode comparison & chmod command"
      }
      bottom={
        s.mode === "three-bits"
          ? ko
            ? "특수 비트 동작 결과"
            : "Effect of the special bit"
          : ko
            ? "표시 의미와 실제 적용 결과"
            : "Display meaning & actual mode"
      }
    />
  ),
);

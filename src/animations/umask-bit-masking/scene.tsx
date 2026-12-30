"use client";

// umask 비트 마스킹과 상속, 기본 ACL 예외 (레슨 umask-bit-masking).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "umask 비트 마스킹과 상속", en: "umask bitmasking & inheritance" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "bitmask"
          ? ko
            ? "생성 요청 모드와 umask 비트"
            : "Requested mode & umask bits"
          : ko
            ? "프로세스 umask 와 환경 조건"
            : "Process umask & environment"
      }
      bottom={
        s.mode === "bitmask"
          ? ko
            ? "비트 연산 결과 (mode & ~umask)"
            : "Bitwise result (mode & ~umask)"
          : ko
            ? "새 파일과 디렉터리의 최종 권한"
            : "Resulting permissions for new entries"
      }
    />
  ),
);

"use client";

// 터미널 키, 작업 제어, ps 상태 글자 (레슨 job-control-and-process-groups).
import { scene } from "@/components/stage";
import { FourBoxes } from "../linux-signals-and-defaults/four-boxes";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "터미널 키, 작업 제어, ps 상태", en: "Terminal keys, job control & ps states" },
  { scenarios, describe },
  (s, _view, ko) => (
    <FourBoxes
      s={s}
      top={
        s.mode === "keys-ps"
          ? ko
            ? "터미널 키 입력과 대상 작업"
            : "Terminal key & target job"
          : ko
            ? "셸 모드와 시그널 전달"
            : "Shell mode & sent signal"
      }
      bottom={
        s.mode === "keys-ps"
          ? ko
            ? "작업 상태와 ps STAT 결과"
            : "Job & ps STAT outcome"
          : ko
            ? "프로세스 반응과 해결책"
            : "Process outcome & fix"
      }
    />
  ),
);

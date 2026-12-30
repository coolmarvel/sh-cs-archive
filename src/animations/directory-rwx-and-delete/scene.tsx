"use client";

// 디렉터리의 r, w, x 와 파일 삭제 권한 (레슨 directory-rwx-and-delete).
import { Rooms, scene } from "@/components/stage";
import { describe, scenarios } from "./frames";

export default scene(
  { ko: "디렉터리 r, w, x 와 삭제 권한", en: "Directory r, w, x & delete permission" },
  { scenarios, describe },
  (s, _view, ko) => (
    <Rooms
      tone={s.verdictTone}
      verdict={s.verdict}
      rooms={[
        {
          label: ko ? "디렉터리와 안의 파일 권한" : "Directory & inner file permissions",
          boxes: [
            { id: "dir", tone: s.dirTone, label: s.dirLabel, sub: s.dirSub },
            { id: "file", tone: s.fileTone, label: s.fileLabel, sub: s.fileSub },
          ],
        },
        {
          label: ko ? "두 명령의 실행 결과 비교" : "Results of the two commands",
          boxes: [
            { id: "opa", tone: s.opATone, label: s.opALabel, sub: s.opASub },
            { id: "opb", tone: s.opBTone, label: s.opBLabel, sub: s.opBSub },
          ],
        },
      ]}
      links={[
        { from: "dir", to: "opa", blocked: s.opABlocked },
        { from: "file", to: "opb", blocked: s.opBBlocked },
      ]}
    />
  ),
);

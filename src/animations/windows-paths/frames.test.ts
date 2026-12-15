import { describe, expect, it } from "vitest";
import {
  WIN_SCENARIOS,
  applyCwd,
  canonicalizeSeparators,
  evaluateDots,
  identify,
  trimCharacters,
  winFrames,
  type WinScenarioId,
  DRIVE_CWD,
  PROCESS_CWD,
  SCENE_TEXT,
  STAGE_NAMES,
  VOLUMES,
} from "./frames";
import {
  DEVICE_DX,
  DRIVE_DX,
  NARROW,
  STEP_H,
  TABLE_ROW,
  WIDE,
  charX,
  linkPath,
  rowBox,
  stepTop,
  textWidth,
} from "./layout";

const scenario = (id: WinScenarioId) => WIN_SCENARIOS.find((s) => s.id === id)!;
const paths = (id: WinScenarioId) => winFrames(scenario(id), "ko").map((f) => f.state.path);

describe("CASE-023 윈도우 경로 정규화 단계 (Microsoft 문서 예와 대조)", () => {
  it("종류 판별: 장치, UNC, DOS, 드라이브 상대, 루트 기준, 상대", () => {
    expect(identify("\\\\?\\C:\\Test\\Foo.txt").kind).toBe("device");
    expect(identify("\\\\Server2\\Share\\Test\\Foo.txt")).toEqual({
      kind: "unc",
      decided: { start: 0, end: 15 },
    });
    expect(identify("C:\\Projects\\apilibrary\\apilibrary.sln").kind).toBe("dos");
    expect(identify("C:Projects\\apilibrary\\apilibrary.sln").kind).toBe("drive");
    expect(identify("\\Program Files\\Custom Utilities\\StringFinder.exe").kind).toBe("rooted");
    expect(identify("2018\\January.xlsx").kind).toBe("relative");
    expect(identify("..\\Publications\\TravelBrochure.pdf").kind).toBe("relative");
  });

  it("현재 디렉터리 적용: 문서의 세 예", () => {
    // \utilities, 현재 디렉터리 C:\temp\ -> C:\utilities
    expect(applyCwd("\\utilities", "rooted", { cwd: "C:\\temp\\", drives: {} }).path).toBe(
      "C:\\utilities",
    );
    // D:sources, 현재 디렉터리 C:\Documents\, D: 의 마지막 현재 디렉터리 D:\sources\ -> D:\sources\sources
    expect(
      applyCwd("D:sources", "drive", { cwd: "C:\\Documents\\", drives: { D: "D:\\sources\\" } })
        .path,
    ).toBe("D:\\sources\\sources");
    // 마지막 현재 디렉터리가 없으면 드라이브만
    expect(applyCwd("D:FY2018", "drive", { cwd: "C:\\", drives: {} }).path).toBe("D:\\FY2018");
    // filecompare, 현재 디렉터리 C:\utilities\ -> C:\utilities\filecompare
    expect(applyCwd("filecompare", "relative", { cwd: "C:\\utilities\\", drives: {} }).path).toBe(
      "C:\\utilities\\filecompare",
    );
    // UNC 와 완전한 DOS 경로에는 붙이지 않는다
    expect(applyCwd("C:\\a", "dos").path).toBe("C:\\a");
    expect(applyCwd("\\\\s\\h\\a", "unc").path).toBe("\\\\s\\h\\a");
  });

  it("구분자 정리: / 는 \\ 로, 겹친 구분자는 하나로, UNC 맨 앞 두 개는 남긴다", () => {
    expect(canonicalizeSeparators("C:/a//b", "dos")).toMatchObject({
      path: "C:\\a\\b",
      converted: 2,
      collapsed: 1,
    });
    expect(canonicalizeSeparators("//server/share", "unc").path).toBe("\\\\server\\share");
  });

  it(". 과 .. 처리: 루트(C:\\, \\\\server\\share) 위로는 올라가지 않는다", () => {
    expect(evaluateDots("C:\\a\\.\\b\\..\\c", "dos").path).toBe("C:\\a\\c");
    expect(evaluateDots("C:\\..\\a", "dos").path).toBe("C:\\a");
    const unc = evaluateDots("\\\\server\\share\\docs\\..\\..\\x.txt", "unc");
    expect(unc).toMatchObject({
      path: "\\\\server\\share\\x.txt",
      pairs: ["docs\\.."],
      pastRoot: 1,
    });
  });

  it("끝 글자 자르기: 끝 마침표와 공백, 조각 끝 마침표 하나. 마침표 셋 이름은 그대로", () => {
    expect(trimCharacters("C:\\Users\\Public\\notes.txt.", "dos").path).toBe(
      "C:\\Users\\Public\\notes.txt",
    );
    expect(trimCharacters("C:\\name. . ", "dos").path).toBe("C:\\name");
    expect(trimCharacters("C:\\a.\\b", "dos").path).toBe("C:\\a\\b");
    expect(trimCharacters("C:\\...\\b", "dos").path).toBe("C:\\...\\b");
    // \ 로 끝나면 끝 공백을 남긴다 (문서: 끝 공백 이름을 만들 수 있는 이유)
    expect(trimCharacters("C:\\dir \\", "dos").path).toBe("C:\\dir \\");
  });
});

describe("CASE-023 시나리오 단계", () => {
  it("상대 경로: 현재 디렉터리, 구분자, .., 끝 마침표, 볼륨 순서로 바뀐다", () => {
    expect(paths("relative")).toEqual([
      "..\\Public//notes.txt.",
      "..\\Public//notes.txt.",
      "C:\\Users\\sh\\..\\Public//notes.txt.",
      "C:\\Users\\sh\\..\\Public\\notes.txt.",
      "C:\\Users\\Public\\notes.txt.",
      "C:\\Users\\Public\\notes.txt",
      "\\Device\\HarddiskVolume3\\Users\\Public\\notes.txt",
    ]);
    const f = winFrames(scenario("relative"), "ko");
    // 붙인 글자와 지운 글자 범위
    expect(f[2].state.inserted).toEqual([{ start: 0, end: 12 }]);
    expect(f[2].state.cwdRow).toBe("process");
    expect(f[4].state.removed).toEqual([{ start: 9, end: 15 }]); // "sh\..\"
    expect(f[5].state.removed).toEqual([{ start: 25, end: 26 }]);
    expect(f[6].state.volumeRow).toBe("c");
    expect(f.map((x) => x.state.marks[3]).at(-1)).toBe("done");
  });

  it("드라이브 상대: D: 의 마지막 현재 디렉터리 D:\\data 를 쓴다 (프로세스 현재 디렉터리가 아니다)", () => {
    const f = winFrames(scenario("drive"), "ko");
    expect(f[2].state.path).toBe("D:\\data\\report.txt");
    expect(f[2].state.cwdRow).toBe("D");
    expect(f.at(-1)!.state.path).toBe("\\Device\\HarddiskVolume4\\data\\report.txt");
    expect(f.at(-1)!.state.volumeRow).toBe("d");
  });

  it("루트 기준: 현재 드라이브 C: 만 붙인다", () => {
    expect(paths("rooted")[2]).toBe("C:\\temp\\log.txt");
    expect(paths("rooted").at(-1)).toBe("\\Device\\HarddiskVolume3\\temp\\log.txt");
  });

  it("UNC: 남는 .. 는 루트 위로 못 가고 지워진다. 볼륨은 네트워크 공유", () => {
    const f = winFrames(scenario("unc"), "ko");
    expect(f[2].state.marks[2]).toBe("same");
    expect(f.at(-1)!.state.path).toBe("\\\\server\\share\\x.txt");
    expect(f.at(-1)!.state.volumeRow).toBe("unc");
  });

  it("\\\\?\\: 2-5단계를 건너뛰어 끝 마침표가 남는다", () => {
    const f = winFrames(scenario("device"), "ko");
    expect(f).toHaveLength(4);
    expect(f[2].state.marks.slice(2, 6)).toEqual(["skipped", "skipped", "skipped", "skipped"]);
    expect(f.at(-1)!.state.path).toBe("\\Device\\HarddiskVolume3\\temp\\hidden.");
  });

  it("탑재된 폴더: C: 볼륨에서 \\Mnt\\DDrive 를 만나 D: 볼륨으로 넘어간다", () => {
    const f = winFrames(scenario("mounted"), "ko");
    expect(f.map((x) => x.state.marks[2])).toContain("same");
    expect(f.at(-2)!.state.path).toBe("\\Device\\HarddiskVolume3\\Mnt\\DDrive\\photos\\cat.jpg");
    expect(f.at(-1)!.state).toMatchObject({
      path: "\\Device\\HarddiskVolume4\\photos\\cat.jpg",
      volumeRow: "mnt",
      removed: [{ start: 0, end: 34 }],
    });
  });

  it("모든 시나리오, 두 언어: 단계 문구가 있고, 범위가 문자열 안에 있다", () => {
    for (const sc of WIN_SCENARIOS) {
      for (const locale of ["ko", "en"] as const) {
        for (const { state, caption } of winFrames(sc, locale)) {
          expect(caption.length).toBeGreaterThan(10);
          for (const r of state.inserted) expect(r.end).toBeLessThanOrEqual(state.path.length);
          for (const r of state.removed)
            expect(r.end).toBeLessThanOrEqual((state.before ?? "").length);
          for (let i = 1; i <= state.stage; i += 1) expect(state.notes[i]).not.toBeNull();
        }
      }
    }
  });
});

describe.each([
  ["넓은 배치", WIDE],
  ["좁은 배치", NARROW],
] as const)("CASE-023 배치 (%s): 글자가 칸과 그림 밖으로 나가지 않는다", (_, l) => {
  const MONO = 0.6; // Cascadia Mono, Consolas 글자 폭 / 글자 크기
  it("위 띠 경로 두 줄은 그림 폭 안에 들고, 고정 간격은 글자 폭 이상이다", () => {
    expect(l.ch).toBeGreaterThanOrEqual(l.pathSize * MONO);
    for (const sc of WIN_SCENARIOS)
      for (const { state } of winFrames(sc, "ko")) {
        expect(charX(l, state.path.length), state.path).toBeLessThanOrEqual(l.w - 8);
        expect(charX(l, (state.before ?? "").length)).toBeLessThanOrEqual(l.w - 8);
      }
  });

  it("이름표: 넓은 배치는 글자 시작 앞에서 끝나고, 좁은 배치는 경로 위 줄에 따로 있다 (두 언어)", () => {
    for (const locale of ["ko", "en"] as const)
      for (const name of [
        SCENE_TEXT[locale].input,
        SCENE_TEXT[locale].before,
        SCENE_TEXT[locale].after,
      ]) {
        if (l.narrow) {
          expect(l.label1 + 3).toBeLessThanOrEqual(l.line1 - l.pathSize);
          expect(l.label2 + 3).toBeLessThanOrEqual(l.line2 - l.pathSize);
        } else expect(l.labelX + textWidth(name, 13), name).toBeLessThanOrEqual(l.textX - 4);
      }
    // 두 줄과 강조 칸이 겹치지 않고, 연결선은 아래 줄 강조 칸 밑을 지난다
    if (l.narrow) expect(l.line1 - l.pathSize + l.hlH).toBeLessThanOrEqual(l.label2 - 13);
    else expect(l.line1 + 4).toBeLessThanOrEqual(l.line2 - l.pathSize);
    expect(l.linkY).toBeGreaterThanOrEqual(l.line2 - l.pathSize + l.hlH);
    expect(l.linkY).toBeLessThan(l.groupY);
  });

  it("단계 이름과 결과 한 줄은 단계 묶음 틀 안에 든다 (두 언어)", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const name of STAGE_NAMES[locale])
        expect(l.nameX + textWidth(name, 13), name).toBeLessThanOrEqual(l.stepRight);
      for (const sc of WIN_SCENARIOS)
        for (const { state } of winFrames(sc, locale))
          for (const note of state.notes)
            if (note) expect(l.nameX + textWidth(note, 12), note).toBeLessThanOrEqual(l.stepRight);
      const label = SCENE_TEXT[locale].group;
      expect(l.groupX + 8 + textWidth(label, 12), label).toBeLessThanOrEqual(l.groupX + l.groupW);
    }
  });

  it("오른쪽(좁은 배치는 아래) 표: 이름은 다음 칸 앞에서 끝나고 모든 글자는 그림 폭 안", () => {
    for (const locale of ["ko", "en"] as const) {
      const t = SCENE_TEXT[locale];
      for (const v of VOLUMES) {
        expect(l.panelX + v.name.length * 12 * MONO, v.name).toBeLessThanOrEqual(
          l.panelX + DEVICE_DX - 8,
        );
        const device = v.device[locale];
        const w = /[ㄱ-힣]/.test(device) ? textWidth(device, 12) : device.length * 12 * MONO;
        expect(l.panelX + DEVICE_DX + w, device).toBeLessThanOrEqual(l.w - 4);
      }
      expect(l.panelX + DEVICE_DX + textWidth(t.device, 12)).toBeLessThanOrEqual(l.w - 4);
      for (const dir of Object.values(DRIVE_CWD))
        expect(l.drivesX + DRIVE_DX + dir.length * 12 * MONO).toBeLessThanOrEqual(l.w - 4);
      expect(l.drivesX + textWidth(t.drives, 13), t.drives).toBeLessThanOrEqual(l.w - 4);
      expect(l.cwdX + PROCESS_CWD.length * 12 * MONO).toBeLessThanOrEqual(l.w - 4);
      expect(l.cwdX + textWidth(t.cwd, 13), t.cwd).toBeLessThanOrEqual(l.w - 4);
      expect(l.volumesTop + (VOLUMES.length - 1) * TABLE_ROW + 6).toBeLessThanOrEqual(l.h);
    }
  });

  it("단계 이름과 결과 한 줄은 줄 높이 안에서 서로 떨어져 있다", () => {
    // 휴대폰(좁은 배치)은 글자 상자를 정수 px 로 올려 재므로 두 기준선 사이를 17 이상
    expect(l.noteDy - l.nameDy).toBeGreaterThanOrEqual(l.narrow ? 17 : 15);
    expect(l.nameDy - 13).toBeGreaterThanOrEqual(0);
    expect(l.noteDy + 4).toBeLessThanOrEqual(STEP_H);
  });

  it("단계 줄 위치: 다섯 단계는 묶음 틀 안, 볼륨 찾기는 틀 아래이고 표보다 위", () => {
    for (let i = 1; i <= 5; i += 1) {
      expect(stepTop(l, i)).toBeGreaterThanOrEqual(l.groupY + 16);
      expect(stepTop(l, i) + STEP_H).toBeLessThanOrEqual(l.groupY + l.groupH);
    }
    expect(stepTop(l, 6)).toBeGreaterThan(l.groupY + l.groupH);
    expect(stepTop(l, 6) + STEP_H).toBeLessThanOrEqual(l.narrow ? l.cwdLabelY - 13 : l.h);
  });

  it("강조 상자와 연결선: 상자는 그림 안, 연결선은 단계 묶음을 가로지르지 않는다", () => {
    for (const row of ["process", "C", "D", 0, 1, 2, 3] as const) {
      const b = rowBox(l, row);
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(l.w);
      const d = linkPath(l, b, charX(l, 10));
      // 세로로 올라가는 x: 넓은 배치는 두 칸 사이 홈, 좁은 배치는 그림 가장자리
      const up = Number(/H(\d+(?:\.\d+)?) V/.exec(d)![1]);
      if (l.narrow) expect(up < l.groupX || up > l.groupX + l.groupW).toBe(true);
      else {
        expect(up).toBeGreaterThan(l.groupX + l.groupW);
        expect(up).toBeLessThan(l.cwdX - 6);
      }
    }
  });
});

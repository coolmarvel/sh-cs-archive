import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("fhs-key-directories 장면", () => {
  it("역할별 디렉터리 분기와 재부팅 뒤 /run, /tmp 삭제 및 /var/tmp 보존을 보인다", () => {
    const [byRole, reboot] = scenarios("ko");
    expect(byRole.frames[0].state.targetIdx).toBe(0);
    expect(byRole.frames[3].state.targetIdx).toBe(3);
    expect(reboot.frames[1].state.runAlive).toBe(false);
    expect(reboot.frames[2].state.tmpAlive).toBe(false);
    expect(reboot.frames[3].state.varTmpAlive).toBe(true);
  });
});

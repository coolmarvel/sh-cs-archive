import { describe as suite, expect, it } from "vitest";
import {
  ACCOUNTS,
  ACCOUNT_NAMES,
  BY_LETTER,
  BY_NAME,
  resolve,
  scenarios,
  type AccountState,
  type DriveState,
} from "./frames";

suite("서비스의 계정 (CASE-535)", () => {
  const [drive, account] = scenarios("ko");

  it("드라이브 문자는 세션마다 따로라 서비스는 찾지 못하고, 공유 폴더의 이름으로는 둘 다 닿는다", () => {
    expect(resolve("me", BY_LETTER)).toBe(BY_NAME);
    expect(resolve("service", BY_LETTER)).toBeNull();
    expect(resolve("service", BY_NAME)).toBe(BY_NAME);
    const rows = drive.frames.map((f) => f.state as DriveState);
    expect(rows.map((s) => s.who)).toEqual([null, "me", "service", "service", "service"]);
    expect(rows.map((s) => s.to)).toEqual([null, BY_NAME, null, BY_NAME, BY_NAME]);
    expect(rows.map((s) => s.seen)).toEqual([false, false, false, false, true]);
  });

  it("LocalSystem 만 권한이 넓고, LocalService 만 이름 없이 나간다", () => {
    expect(account.frames.map((f) => (f.state as AccountState).at)).toEqual([
      null,
      ...ACCOUNT_NAMES,
    ]);
    expect(ACCOUNT_NAMES.filter((n) => ACCOUNTS[n].here === "wide")).toEqual(["LocalSystem"]);
    expect(ACCOUNT_NAMES.filter((n) => ACCOUNTS[n].network === "nobody")).toEqual(["LocalService"]);
    expect(ACCOUNT_NAMES.filter((n) => ACCOUNTS[n].network === "computer")).toEqual([
      "LocalSystem",
      "NetworkService",
    ]);
  });
});

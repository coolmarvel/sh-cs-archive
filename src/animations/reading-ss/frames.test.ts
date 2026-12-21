import { describe, expect, it } from "vitest";
import { PID, row, scenarios, type SocketView } from "./frames";

const rows = (n: number) =>
  scenarios("ko")[n].frames.map(({ state }) => (state.socket ? row(state.socket) : null));

describe("ss 읽기 (NET-013)", () => {
  it("맺은 연결의 두 큐는 바이트 수다", () => {
    expect(rows(0).map((r) => r!["Recv-Q"])).toEqual(["0", "0", "0", "0", "5", "0", "0", "0"]);
    expect(rows(0)[6]!["Send-Q"]).toBe("5");
    expect(rows(0)[7]!["Send-Q"]).toBe("0");
  });

  it("듣는 소켓의 두 큐는 기다리는 연결 수와 자리 수다", () => {
    const s: SocketView = {
      state: "LISTEN",
      unread: "",
      unacked: "",
      waiting: 3,
      program: `server ${PID}`,
    };
    expect(row(s)["Recv-Q"]).toBe("3");
    expect(row(s)["Send-Q"]).toBe("50");
    expect(row(s).Peer).toBe("0.0.0.0:*");
  });

  it("프로세스 칸은 실험의 서버 이름과 번호다", () => {
    expect(rows(0)[0]!.Process).toBe("server 28");
    expect(rows(1)[0]!.Process).toBe("server 28");
  });

  it("TIME-WAIT 줄에는 프로세스가 없고, 끝에는 줄이 사라진다", () => {
    expect(rows(2)[0]!.Process).toBe("");
    expect(rows(2).at(-1)).toBeNull();
  });
});

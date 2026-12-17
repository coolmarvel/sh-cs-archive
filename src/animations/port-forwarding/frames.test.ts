import { describe, expect, it } from "vitest";
import { ADDR, scenarios } from "./frames";

const [guest, hairpin] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("포트 포워딩 (NET-008)", () => {
  it("규칙이 없으면 들이지 않고, 규칙이 생기면 B 의 80번으로 간다", () => {
    expect(guest.find((s) => s.refused)).toMatchObject({ open: false, packet: { at: "outside" } });
    expect(guest.filter((s) => !s.open).every((s) => s.packet?.at !== "b")).toBe(true);
    expect(guest.find((s) => s.packet?.at === "b")).toMatchObject({
      open: true,
      packet: { src: ADDR.guest, dst: ADDR.b },
    });
  });

  it("들어올 때는 도착지만, 답장이 나갈 때는 출발지만 바꾼다", () => {
    expect(
      guest.flatMap((s) =>
        s.packet?.changed.length ? [[s.packet.kind, ...s.packet.changed]] : [],
      ),
    ).toEqual([
      ["request", "dst"],
      ["reply", "src"],
    ]);
    expect(guest.at(-1)?.packet).toMatchObject({ src: ADDR.door, dst: ADDR.guest });
  });

  it("헤어핀에서는 B 가 보는 출발지가 공유기의 바깥 주소다", () => {
    expect(hairpin.find((s) => s.packet?.at === "b")?.packet).toMatchObject({
      src: ADDR.hairpin,
      dst: ADDR.b,
    });
    expect(hairpin.at(-1)?.packet).toMatchObject({ at: "a", src: ADDR.door, dst: ADDR.aFrom });
  });
});

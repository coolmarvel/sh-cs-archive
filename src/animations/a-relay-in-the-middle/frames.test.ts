import { describe as group, expect, it } from "vitest";
import { A, B, DESK, EXTRA, PER_SECOND, PLACE, Place, VOICE, scenarios } from "./frames";

const [desk, talk, size] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("가운데서 건네받기", () => {
  it("허락은 주소로만 가린다. 포트가 달라도 같은 주소면 받는다", () => {
    const place = new Place();
    expect(place.takes(B)).toBe(false);
    place.allow("203.0.113.9:1");
    expect(place.takes(B)).toBe(true);
    expect(place.takes(A)).toBe(false);
  });

  it("처음에는 거절되고, 자격을 넣은 뒤에 자리를 얻는다", () => {
    expect(desk.map((s) => s.mail?.fate)).toEqual(["ok", "refused", "ok", "ok"]);
    expect(desk.map((s) => s.place)).toEqual([false, false, false, true]);
  });

  it("허락하기 전의 것만 버려지고, B 가 보는 상대는 늘 A 의 자리다", () => {
    expect(talk.map((s) => s.mail?.fate)).toEqual(["dropped", "ok", "ok", "ok", "ok", "ok"]);
    const seen = talk.filter((s) => s.mail?.way.includes("b")).map((s) => s.mail);
    expect(seen.every((m) => [m?.from, m?.to].includes(PLACE))).toBe(true);
    const inner = talk.filter((s) => s.mail?.way.includes("a")).map((s) => s.mail);
    expect(inner.every((m) => [m?.from, m?.to].includes(DESK))).toBe(true);
  });

  it("덧붙는 바이트", () => {
    expect([VOICE + EXTRA.note, VOICE + EXTRA.channel]).toEqual([196, 164]);
    expect([EXTRA.note * PER_SECOND, EXTRA.channel * PER_SECOND]).toEqual([1800, 200]);
    expect(size.at(-1)?.sizes).toEqual({ note: true, bound: true, channel: true, second: true });
  });
});

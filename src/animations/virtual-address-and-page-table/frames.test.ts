import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("virtual-address-and-page-table frames", () => {
  it("maps the same virtual address 0x2A7C to two distinct frames in isolation mode", () => {
    const [iso] = scenarios("ko");
    expect(iso.frames).toHaveLength(4);
    const last = iso.frames.at(-1)!.state;
    expect(last.procA.va).toBe("0x2A7C");
    expect(last.procB.va).toBe("0x2A7C");
    expect(last.procA.pfn).not.toBe(last.procB.pfn);
    expect(last.arrows).toHaveLength(2);
    expect(last.arrows[0].toFrame).toBe(0);
    expect(last.arrows[1].toFrame).toBe(1);
  });

  it("maps two distinct virtual addresses to the same shared frame in sharing mode", () => {
    const [, share] = scenarios("en");
    expect(share.frames).toHaveLength(4);
    const last = share.frames.at(-1)!.state;
    expect(last.procA.va).not.toBe(last.procB.va);
    expect(last.procA.pfn).toBe(last.procB.pfn);
    expect(last.arrows.every((a) => a.toFrame === 0)).toBe(true);
  });
});

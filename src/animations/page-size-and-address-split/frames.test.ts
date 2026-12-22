import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";

suite("page-size-and-address-split frames", () => {
  it("splits 0x7f3a12345678 into VPN 0x7f3a12345 and offset 0x678 and preserves offset", () => {
    const [split] = scenarios("ko");
    expect(split.frames).toHaveLength(4);
    const last = split.frames.at(-1)!.state;
    expect(last.vpn).toBe("0x7f3a12345");
    expect(last.offset).toBe("0x678");
    expect(last.paText).toBe("0x1a2b3678");
  });

  it("reuses PFN inside page ...5 and switches PFN when crossing to 0x7f3a12346000", () => {
    const [, boundary] = scenarios("en");
    expect(boundary.frames).toHaveLength(4);
    expect(boundary.frames[0].state.pfn).toBe(boundary.frames[1].state.pfn);
    expect(boundary.frames[1].state.offset).toBe("0xfff");
    expect(boundary.frames[2].state.offset).toBe("0x000");
    expect(boundary.frames[2].state.pfn).not.toBe(boundary.frames[1].state.pfn);
  });
});

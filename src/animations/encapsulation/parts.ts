// 프레임을 이루는 조각 다섯의 이름과 색. 캡슐화, PDU 이름, 장비 장면이 같은 색을 써서 같은 조각으로 알아본다.
import type { Tone } from "@/components/stage/tone";

export type Part = "ETH" | "IP" | "TCP" | "UDP" | "DATA" | "FCS";

/** 장면에 실어 보내는 말. 다섯 글자 = UTF-8 다섯 바이트 */
export const MESSAGE = "Hello";

export const PART_TONE: Record<Part, Tone> = {
  ETH: "idle",
  IP: "teal",
  TCP: "violet",
  UDP: "violet",
  DATA: "active",
  FCS: "idle",
};

export const partLabel = (part: Part) => (part === "DATA" ? MESSAGE : part);

/** 조각들을 한 줄로 붙여 놓을 때 조각마다의 가운데 (줄 전체의 가운데가 0) */
export function rowOffsets(widths: readonly number[], gap: number): number[] {
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  let left = -total / 2;
  return widths.map((w) => {
    const center = left + w / 2;
    left += w + gap;
    return center;
  });
}

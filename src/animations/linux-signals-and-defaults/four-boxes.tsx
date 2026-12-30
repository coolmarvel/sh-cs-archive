"use client";

// 위 방에 상자 둘, 아래 방에 상자 둘. 위의 조건이 바로 아래의 결과로 이어진다.
// 시그널과 권한 비트를 다루는 일곱 장면이 함께 쓴다. 장면마다 다른 것은 방의 이름뿐이다.
import { Rooms, type Tone } from "@/components/stage";

export interface FourState {
  topLLabel: string;
  topLSub: string;
  topLTone: Tone;
  topRLabel: string;
  topRSub: string;
  topRTone: Tone;
  botLLabel: string;
  botLSub: string;
  botLTone: Tone;
  botRLabel: string;
  botRSub: string;
  botRTone: Tone;
  /** 오른쪽 길이 막혔다 */
  rightBlocked: boolean;
  /** 이 단계의 결론 */
  verdict: string;
  verdictTone: Tone;
}

export const FourBoxes = ({ s, top, bottom }: { s: FourState; top: string; bottom: string }) => (
  <Rooms
    tone={s.verdictTone}
    verdict={s.verdict}
    rooms={[
      {
        label: top,
        boxes: [
          { id: "tl", tone: s.topLTone, label: s.topLLabel, sub: s.topLSub },
          { id: "tr", tone: s.topRTone, label: s.topRLabel, sub: s.topRSub },
        ],
      },
      {
        label: bottom,
        boxes: [
          { id: "bl", tone: s.botLTone, label: s.botLLabel, sub: s.botLSub },
          { id: "br", tone: s.botRTone, label: s.botRLabel, sub: s.botRSub },
        ],
      },
    ]}
    links={[
      { from: "tl", to: "bl" },
      { from: "tr", to: "br", blocked: s.rightBlocked },
    ]}
  />
);

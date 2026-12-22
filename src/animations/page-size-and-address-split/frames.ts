// 페이지 크기와 주소 나누기 (레슨 page-size-and-address-split).
// 48비트 가상 주소 0x7f3a12345678 을 VPN(36비트) + 위치(12비트)로 나누어 번역하는 과정과,
// 같은 페이지 안(+0x678 -> +0xfff) 대 페이지 경계 넘기(+0x1000) 비교.
import type { Scenario, Tone } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface AddressSplitState {
  mode: "split" | "boundary";
  vaText: string;
  vpn: string;
  offset: string;
  pfn: string;
  paText: string;
  vpnTone: Tone;
  offTone: Tone;
  pfnTone: Tone;
  tableNote: string;
  tableTone: Tone;
  showTable: boolean;
  showPa: boolean;
  verdict: string;
  verdictTone: Tone;
}

export function scenarios(locale: Locale): Scenario<AddressSplitState>[] {
  const ko = locale === "ko";

  const split: Frame<AddressSplitState>[] = [
    {
      state: {
        mode: "split",
        vaText: "0x7f3a12345678",
        vpn: "0x7f3a12345",
        offset: "0x678",
        pfn: "?",
        paText: "?",
        vpnTone: "active",
        offTone: "teal",
        pfnTone: "ghost",
        tableNote: ko ? "4 KiB = 2^12" : "4 KiB = 2^12",
        tableTone: "idle",
        showTable: false,
        showPa: false,
        verdict: ko
          ? "4 KiB 페이지: 아래 12비트(16진 3자리)가 위치"
          : "4 KiB page: low 12 bits (3 hex digits) = offset",
        verdictTone: "idle",
      },
      caption: ko
        ? "4096바이트는 2의 12제곱이라 아래 12비트 0x678 이 위치가 된다."
        : "4096 is 2^12, so the low 12 bits (0x678) form the page offset.",
    },
    {
      state: {
        mode: "split",
        vaText: "0x7f3a12345678",
        vpn: "0x7f3a12345",
        offset: "0x678",
        pfn: "0x1a2b3",
        paText: "?",
        vpnTone: "focus",
        offTone: "teal",
        pfnTone: "focus",
        tableNote: "VPN -> PFN 0x1a2b3",
        tableTone: "focus",
        showTable: true,
        showPa: false,
        verdict: ko
          ? "페이지 표는 위쪽 VPN 만 프레임 번호로 바꾼다"
          : "Page table translates only the upper VPN",
        verdictTone: "focus",
      },
      caption: ko
        ? "MMU 는 위쪽 가상 페이지 번호만 표에서 찾아 프레임 0x1a2b3 을 얻는다."
        : "The MMU looks up only the upper VPN and gets frame 0x1a2b3.",
    },
    {
      state: {
        mode: "split",
        vaText: "0x7f3a12345678",
        vpn: "0x7f3a12345",
        offset: "0x678",
        pfn: "0x1a2b3",
        paText: "0x1a2b3678",
        vpnTone: "active",
        offTone: "teal",
        pfnTone: "done",
        tableNote: "VPN -> PFN 0x1a2b3",
        tableTone: "done",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "위치 0x678 은 번역 없이 뒤에 그대로 붙는다"
          : "Offset 0x678 passes straight through unchanged",
        verdictTone: "done",
      },
      caption: ko
        ? "프레임 번호 뒤에 위치 0x678 을 그대로 붙여 물리 주소가 완성된다."
        : "Append the unchanged offset 0x678 to get physical address 0x1a2b3678.",
    },
    {
      state: {
        mode: "split",
        vaText: "0x7f3a12345678",
        vpn: "0x7f3a12345",
        offset: "0x678",
        pfn: "0x1a2b3",
        paText: "0x1a2b3678",
        vpnTone: "done",
        offTone: "done",
        pfnTone: "done",
        tableNote: ko ? "PAGE_SHIFT = 12" : "PAGE_SHIFT = 12",
        tableTone: "done",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "가상 주소 -> (VPN 번역) + (위치 보존) = 물리 주소"
          : "VA -> translated PFN + unchanged offset = PA",
        verdictTone: "done",
      },
      caption: ko
        ? "한 페이지 4096바이트 안의 모든 주소는 같은 번역을 나눠 쓴다."
        : "All 4096 bytes inside one page share the exact same translation.",
    },
  ];

  const boundary: Frame<AddressSplitState>[] = [
    {
      state: {
        mode: "boundary",
        vaText: "0x7f3a12345678",
        vpn: "0x7f3a12345",
        offset: "0x678",
        pfn: "0x1a2b3",
        paText: "0x1a2b3678",
        vpnTone: "active",
        offTone: "teal",
        pfnTone: "active",
        tableNote: "VPN ...5 -> 0x1a2b3",
        tableTone: "active",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "페이지 ...5 안의 +0x678 -> 프레임 0x1a2b3"
          : "Offset +0x678 in page ...5 -> frame 0x1a2b3",
        verdictTone: "active",
      },
      caption: ko
        ? "가상 페이지 ...5 의 0x678 위치가 프레임 0x1a2b3 으로 번역된다."
        : "Address ...5678 in virtual page ...5 translates to frame 0x1a2b3.",
    },
    {
      state: {
        mode: "boundary",
        vaText: "0x7f3a12345fff",
        vpn: "0x7f3a12345",
        offset: "0xfff",
        pfn: "0x1a2b3",
        paText: "0x1a2b3fff",
        vpnTone: "done",
        offTone: "focus",
        pfnTone: "done",
        tableNote: ko ? "같은 VPN! 번역 재사용" : "Same VPN! Reuse map",
        tableTone: "done",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "끝 바이트 0xfff 도 같은 페이지 -> 같은 프레임"
          : "Last byte 0xfff is still page ...5 -> same frame",
        verdictTone: "done",
      },
      caption: ko
        ? "페이지 끝 바이트 0xfff 도 VPN 이 같아 같은 프레임 0x1a2b3 이다."
        : "Byte 0xfff stays on page ...5 and reuses frame 0x1a2b3.",
    },
    {
      state: {
        mode: "boundary",
        vaText: "0x7f3a12346000",
        vpn: "0x7f3a12346",
        offset: "0x000",
        pfn: "0x4c5d6",
        paText: "0x4c5d6000",
        vpnTone: "focus",
        offTone: "focus",
        pfnTone: "violet",
        tableNote: "VPN ...6 -> 0x4c5d6",
        tableTone: "violet",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "+1바이트로 경계 넘음: VPN ...6 -> 새 프레임 0x4c5d6"
          : "+1 byte crosses page: VPN ...6 -> new frame 0x4c5d6",
        verdictTone: "violet",
      },
      caption: ko
        ? "1바이트만 더해도 위치가 0x000 이 되고 VPN 이 ...6 으로 바뀐다."
        : "Adding 1 byte wraps offset to 0x000 and moves to VPN ...6.",
    },
    {
      state: {
        mode: "boundary",
        vaText: "0x7f3a12346000",
        vpn: "0x7f3a12346",
        offset: "0x000",
        pfn: "0x4c5d6",
        paText: "0x4c5d6000",
        vpnTone: "done",
        offTone: "done",
        pfnTone: "done",
        tableNote: ko ? "가상 연속 != 물리 연속" : "VA contiguous != PA",
        tableTone: "done",
        showTable: true,
        showPa: true,
        verdict: ko
          ? "가상 주소는 이어져도 물리 프레임은 흩어질 수 있다"
          : "Adjacent virtual pages can map anywhere in RAM",
        verdictTone: "done",
      },
      caption: ko
        ? "가상으로는 1바이트 옆이지만 물리 프레임은 전혀 다른 곳일 수 있다."
        : "Adjacent virtual bytes can land in completely separate RAM frames.",
    },
  ];

  return [
    { label: ko ? "4 KiB 주소 나누기" : "4 KiB split", frames: split },
    { label: ko ? "페이지 경계 넘기" : "Page boundary", frames: boundary },
  ];
}

export function describe(s: AddressSplitState): string {
  return `${s.mode} VA=${s.vaText} VPN=${s.vpn} off=${s.offset} PA=${s.paText}`;
}

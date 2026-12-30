"use client";

// 재조립, 구멍, 조각 손실 장면 (NET-012): 목적지 구멍 목록 채우기와 가운데/첫 조각 손실 시한 비교.
import { Lineup, scene, type CardRow } from "@/components/stage";
import { describe, scenarios, type ReasmState } from "./frames";

export default scene(
  {
    ko: "목적지 재조립 버퍼와 조각 손실 시한",
    en: "Destination reassembly buffer and loss timeout",
  },
  { scenarios, describe },
  (s: ReasmState, v, ko) => {
    if (s.mode === "holes") {
      const isPass = s.step === "rtr-pass";
      const isF1 = s.step === "got-f1";
      const isF3 = s.step === "got-f3";
      const isF2 = s.step === "got-f2";
      const isDeliv = s.step === "deliver";
      const color = isDeliv ? "done" : isF3 ? "focus" : "active";

      const rows: readonly CardRow[] = [
        {
          name: ko ? "열쇠" : "Key",
          value: "src .1.10, dst .3.10, ICMP, id 33661",
          tone: isPass ? undefined : "teal",
        },
        {
          name: ko ? "구멍" : "Holes",
          value: isPass
            ? "-"
            : isF1
              ? ko
                ? "552 .. ? (끝 길이 미확정)"
                : "552 .. ? (total unknown)"
              : isF3
                ? ko
                  ? "552 .. 1103 (전체 1480 확정)"
                  : "552 .. 1103 (total 1480 fixed)"
                : ko
                  ? "없음 -> 1480 B 완성"
                  : "None -> 1480 B complete",
          tone: isF3 ? "focus" : isF2 || isDeliv ? "done" : "active",
        },
      ];

      return (
        <Lineup
          items={[
            { id: "a", kind: "pc", label: "A (.1.10)", tone: "idle" },
            { id: "r", kind: "router", label: "R", tone: isPass ? "active" : "teal", lift: isPass },
            { id: "b", kind: "server", label: "B (.3.10)", tone: color, lift: !isPass },
          ]}
          roads={[
            { from: "a", to: "r", tone: isPass ? "active" : "idle", active: isPass },
            { from: "r", to: "b", tone: color, active: !isDeliv },
          ]}
          parcel={{
            at: isPass ? "r" : ["r", "b"],
            by: isPass ? "a" : isDeliv ? "b" : "r",
            tone: color,
            label: isPass
              ? ko
                ? "라우터 R: 조각 맞추지 않고 전달"
                : "Router R: forward without reassembly"
              : isF1
                ? "frag 1 (0..551, MF=1)"
                : isF3
                  ? "frag 3 (1104..1479, MF=0)"
                  : isF2
                    ? "frag 2 (552..1103, MF=1)"
                    : ko
                      ? "윗계층(ICMP)으로 1480 B 전달"
                      : "Hand 1480 B up to ICMP layer",
            sub: isPass
              ? "RFC 1812 sec 5.2.6 MUST NOT"
              : isF1
                ? ko
                  ? "도착 순서 무관, 오프셋 자리에 복사"
                  : "Copied by offset, order independent"
                : isF3
                  ? "138 * 8 + 376 = 1480 B"
                  : isF2
                    ? ko
                      ? "구멍 552..1103 메움"
                      : "Closes hole 552..1103"
                    : "IpReasmReqds 3, IpReasmOKs 1",
          }}
          level={{
            label: `${ko ? "B 재조립 버퍼" : "B reassembly buffer"}: ${s.filled} / ${isF1 || isPass ? "?" : "1480"} B`,
            value: s.filled / 1480,
            tone: isF2 ? "done" : color,
          }}
          cards={[
            {
              id: "map",
              title: ko ? "B 의 재조립 표 (RFC 815)" : "B reassembly map (RFC 815)",
              rows,
            },
          ]}
        />
      );
    }

    // Loss & timeout scenario
    const isDrop = s.step === "loss-drop";
    const isHole = s.step === "loss-hole";
    const isExp = s.step === "loss-expire";
    const isIcmp = s.step === "loss-icmp";
    const isFirst = s.step === "loss-first";

    const rows: readonly CardRow[] = [
      {
        name: ko ? "상태" : "State",
        value: isDrop
          ? ko
            ? "frag2 (off 69) 손실, 구멍 발생"
            : "frag2 (off 69) dropped -> hole"
          : isHole
            ? "have 0..551, 1104..1479 (hole 552..1103)"
            : isExp
              ? ko
                ? "30초 만료 -> 받은 2조각도 전부 폐기"
                : "30 s timeout -> discard all pieces"
              : isIcmp
                ? "Time Exceeded (11, 1), 576 B -> A"
                : ko
                  ? "첫 조각(off 0) 손실 -> ICMP 회신 없음"
                  : "frag 0 lost -> silent drop, no ICMP",
        tone: isDrop || isExp || isFirst ? "danger" : isIcmp ? "focus" : "active",
      },
      {
        name: ko ? "커널" : "Kernel",
        value:
          isDrop || isHole
            ? "ipfrag_time = 30 s (RFC 1122: 60..120 s)"
            : isFirst
              ? "INET_FRAG_FIRST_IN = 0, Fails +1"
              : "ReasmTimeout +1, ReasmFails +1",
        tone: isExp || isFirst ? "danger" : "teal",
      },
    ];

    return (
      <Lineup
        items={[
          {
            id: "a",
            kind: "pc",
            label: "A (.1.10)",
            tone: isIcmp ? "focus" : "idle",
            lift: isIcmp,
          },
          { id: "r", kind: "router", label: "R", tone: "teal" },
          {
            id: "b",
            kind: "server",
            label: "B (.3.10)",
            tone: isExp || isFirst ? "danger" : isIcmp ? "focus" : "active",
            lift: !isDrop,
          },
        ]}
        roads={[
          {
            ...(isIcmp ? { from: "r", to: "a" } : { from: "a", to: "r" }),
            tone: isIcmp ? "focus" : "idle",
            active: isIcmp,
          },
          {
            ...(isIcmp ? { from: "b", to: "r" } : { from: "r", to: "b" }),
            tone: isDrop || isFirst ? "danger" : isIcmp ? "focus" : "idle",
            active: isIcmp,
            blocked: isDrop || isFirst,
          },
        ]}
        parcel={{
          at: isIcmp ? "r" : ["r", "b"],
          by: isDrop || isFirst ? "r" : "b",
          tone: isDrop || isExp || isFirst ? "danger" : isIcmp ? "focus" : "active",
          label: isDrop
            ? ko
              ? "frag 2 손실 (tc filter drop)"
              : "frag 2 dropped (offset 69)"
            : isHole
              ? ko
                ? "구멍 552..1103 대기 중..."
                : "Waiting on hole 552..1103..."
              : isExp
                ? ko
                  ? "30초 만료 -> 1480 B 통째 폐기"
                  : "30 s expired -> drop all 1480 B"
                : isIcmp
                  ? "Time Exceeded (Type 11, Code 1)"
                  : ko
                    ? "frag 1 손실 -> ICMP 없음!"
                    : "frag 1 lost -> no ICMP sent!",
          sub: isDrop
            ? ko
              ? "IP 는 재전송 기능이 없음"
              : "IP has no retransmission"
            : isHole
              ? "ipfrag_time = 30 s"
              : isExp
                ? ko
                  ? "frag 1, 3 도 함께 버려짐"
                  : "Intact frag 1 & 3 discarded too"
                : isIcmp
                  ? ko
                    ? "첫 조각 앞부분 548B 인용 (576B)"
                    : "Quotes first 548 B of frag 1"
                  : ko
                    ? "ip_expire: INET_FRAG_FIRST_IN 없음"
                    : "ip_expire: no INET_FRAG_FIRST_IN",
        }}
        level={{
          value: s.filled / 1480,
          tone: isExp || isFirst ? "danger" : isHole ? "focus" : "active",
          label:
            isExp || isIcmp || isFirst
              ? ko
                ? "B 재조립 버퍼: 0 / 1480 B (전부 폐기)"
                : "B reassembly buffer: 0 / 1480 B (discarded)"
              : ko
                ? `B 재조립 버퍼: ${s.filled} / 1480 B (구멍 남음)`
                : `B reassembly buffer: ${s.filled} / 1480 B (hole remains)`,
        }}
        cards={[
          {
            id: "loss",
            title: ko ? "조각 손실과 첫 조각 규칙 (ip_expire)" : "Loss & fragment-zero rule",
            rows,
          },
        ]}
      />
    );
  },
);

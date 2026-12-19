"use client";

// 재조립, 구멍, 조각 손실 장면 (NET-012): 목적지 구멍 목록 채우기와 가운데/첫 조각 손실 시한 비교.
import {
  Block,
  Card,
  Cross,
  Device,
  Gauge,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type ReasmState } from "./frames";

export function IpReassemblyAndLossScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "목적지 재조립 버퍼와 조각 손실 시한"
          : "Destination reassembly buffer and loss timeout"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: ReasmState, v) => {
        const a: Point = v.pick({ x: 164, y: 102 }, { x: 64, y: 62 });
        const r: Point = v.pick({ x: 480, y: 102 }, { x: 200, y: 62 });
        const b: Point = v.pick({ x: 796, y: 102 }, { x: 336, y: 62 });
        const dsz = v.pick(60, 38);
        const off = v.pick(40, 24);

        if (s.mode === "holes") {
          const isPass = s.step === "rtr-pass";
          const isF1 = s.step === "got-f1";
          const isF3 = s.step === "got-f3";
          const isF2 = s.step === "got-f2";
          const isDeliv = s.step === "deliver";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "열쇠" : "Key",
              value: "src .1.10 · dst .3.10 · ICMP · id 33661",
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
            <>
              <Wire
                key="w-a-r"
                from={{ x: a.x + off, y: a.y }}
                to={{ x: r.x - off, y: r.y }}
                tone={isPass ? "active" : "idle"}
                active={isPass}
                arrow={isPass}
              />
              <Wire
                key="w-r-b"
                from={{ x: r.x + off, y: r.y }}
                to={{ x: b.x - off, y: b.y }}
                tone={isDeliv ? "done" : isF3 ? "focus" : "active"}
                active={!isDeliv}
                arrow={!isDeliv}
              />

              <Device
                key="dev-a"
                kind="pc"
                x={a.x}
                y={a.y}
                size={dsz}
                label="A (.1.10)"
                labelSize={v.pick(16, 12)}
                tone="idle"
              />
              <Device
                key="dev-r"
                kind="router"
                x={r.x}
                y={r.y}
                size={dsz}
                label="R"
                labelSize={v.pick(16, 12)}
                tone={isPass ? "active" : "teal"}
                lift={isPass}
              />
              <Device
                key="dev-b"
                kind="server"
                x={b.x}
                y={b.y}
                size={dsz}
                label="B (.3.10)"
                labelSize={v.pick(16, 12)}
                tone={isDeliv ? "done" : isF3 ? "focus" : "active"}
                lift={!isPass}
              />

              <Block
                key="pkt-reasm"
                x={v.narrow ? 200 : isPass ? 480 : 660}
                y={v.pick(204, 142)}
                w={v.pick(364, 312)}
                h={v.pick(52, 40)}
                depth={v.pick(7, 4)}
                tone={isDeliv ? "done" : isF3 ? "focus" : "active"}
                lift
                label={
                  isPass
                    ? ko
                      ? "라우터 R: 조각 맞추지 않고 전달"
                      : "Router R: forward without reassembly"
                    : isF1
                      ? "frag 1 (0..551 · MF=1)"
                      : isF3
                        ? "frag 3 (1104..1479 · MF=0)"
                        : isF2
                          ? "frag 2 (552..1103 · MF=1)"
                          : ko
                            ? "윗계층(ICMP)으로 1480 B 전달"
                            : "Hand 1480 B up to ICMP layer"
                }
                sub={
                  isPass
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
                          : "IpReasmReqds 3 · IpReasmOKs 1"
                }
                mono
                size={v.pick(15, 12)}
              />

              <Gauge
                key="buf-gauge"
                x={v.pick(480, 200)}
                y={v.pick(298, 236)}
                w={v.pick(720, 340)}
                h={v.pick(22, 16)}
                value={s.filled / 1480}
                tone={isDeliv || isF2 ? "done" : isF3 ? "focus" : "active"}
                label={
                  ko
                    ? `B 재조립 버퍼: ${s.filled} / ${isF1 || isPass ? "?" : "1480"} B`
                    : `B reassembly buffer: ${s.filled} / ${isF1 || isPass ? "?" : "1480"} B`
                }
                size={v.pick(16, 12)}
              />

              <Card
                key="card-reasm"
                x={v.pick(480, 200)}
                y={v.pick(408, 348)}
                w={v.pick(720, 356)}
                size={v.pick(15, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "B 의 재조립 표 (Map<FragKey, Buffer>)" : "B reassembly map (RFC 815)"}
                rows={rows}
              />
            </>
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
                ? "frag2 (off 69) 손실 · 구멍 발생"
                : "frag2 (off 69) dropped -> hole"
              : isHole
                ? "have 0..551, 1104..1479 (hole 552..1103)"
                : isExp
                  ? ko
                    ? "30초 만료 -> 받은 2조각도 전부 폐기"
                    : "30 s timeout -> discard all pieces"
                  : isIcmp
                    ? "Time Exceeded (11, 1) · 576 B -> A"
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
                  ? "INET_FRAG_FIRST_IN = 0 · Fails +1"
                  : "ReasmTimeout +1 · ReasmFails +1",
            tone: isExp || isFirst ? "danger" : "teal",
          },
        ];

        return (
          <>
            <Wire
              key="w-a-r"
              from={isIcmp ? { x: r.x - off, y: r.y } : { x: a.x + off, y: a.y }}
              to={isIcmp ? { x: a.x + off, y: a.y } : { x: r.x - off, y: r.y }}
              tone={isIcmp ? "focus" : "idle"}
              active={isIcmp}
              arrow={isIcmp}
            />
            <Wire
              key="w-r-b"
              from={isIcmp ? { x: b.x - off, y: b.y } : { x: r.x + off, y: r.y }}
              to={isIcmp ? { x: r.x + off, y: r.y } : { x: b.x - off, y: b.y }}
              tone={isDrop || isFirst ? "danger" : isIcmp ? "focus" : "idle"}
              active={isDrop || isIcmp || isFirst}
              arrow={isDrop || isIcmp || isFirst}
              broken={isDrop || isFirst}
            />

            <Device
              key="dev-a"
              kind="pc"
              x={a.x}
              y={a.y}
              size={dsz}
              label="A (.1.10)"
              labelSize={v.pick(16, 12)}
              tone={isIcmp ? "focus" : "idle"}
              lift={isIcmp}
            />
            <Device
              key="dev-r"
              kind="router"
              x={r.x}
              y={r.y}
              size={dsz}
              label="R"
              labelSize={v.pick(16, 12)}
              tone="teal"
            />
            <Device
              key="dev-b"
              kind="server"
              x={b.x}
              y={b.y}
              size={dsz}
              label="B (.3.10)"
              labelSize={v.pick(16, 12)}
              tone={isExp || isFirst ? "danger" : isIcmp ? "focus" : "active"}
              lift={isHole || isExp || isIcmp || isFirst}
            />

            {isDrop || isFirst ? (
              <Cross key="x-loss" x={v.pick(638, 268)} y={v.pick(102, 62)} r={v.pick(17, 11)} />
            ) : null}

            <Block
              key="pkt-loss"
              x={v.narrow ? 200 : isIcmp ? 480 : 660}
              y={v.pick(204, 142)}
              w={v.pick(364, 312)}
              h={v.pick(52, 40)}
              depth={v.pick(7, 4)}
              tone={isDrop || isExp || isFirst ? "danger" : isIcmp ? "focus" : "active"}
              lift
              label={
                isDrop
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
                          : "frag 1 lost -> no ICMP sent!"
              }
              sub={
                isDrop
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
                          : "ip_expire: no INET_FRAG_FIRST_IN"
              }
              mono
              size={v.pick(15, 12)}
            />

            <Gauge
              key="loss-gauge"
              x={v.pick(480, 200)}
              y={v.pick(298, 236)}
              w={v.pick(720, 340)}
              h={v.pick(22, 16)}
              value={s.filled / 1480}
              tone={isExp || isFirst ? "danger" : isHole ? "focus" : "active"}
              label={
                isExp || isIcmp || isFirst
                  ? ko
                    ? "B 재조립 버퍼: 0 / 1480 B (전부 폐기)"
                    : "B reassembly buffer: 0 / 1480 B (discarded)"
                  : ko
                    ? `B 재조립 버퍼: ${s.filled} / 1480 B (구멍 남음)`
                    : `B reassembly buffer: ${s.filled} / 1480 B (hole remains)`
              }
              size={v.pick(16, 12)}
            />

            <Card
              key="card-loss"
              x={v.pick(480, 200)}
              y={v.pick(408, 348)}
              w={v.pick(720, 356)}
              size={v.pick(15, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "조각 손실과 첫 조각 규칙 (ip_expire)" : "Loss & fragment-zero rule"}
              rows={rows}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

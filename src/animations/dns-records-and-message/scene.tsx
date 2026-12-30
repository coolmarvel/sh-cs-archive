"use client";

// DNS 메시지와 레코드 (NET-007): 12바이트 헤더 + 네 구역 구조와 CNAME 별명 따라가기.
import {
  Block,
  Card,
  Device,
  Pill,
  Wire,
  Zone,
  scene,
  type CardRow,
  type Point,
  type Tone,
} from "@/components/stage";
import { describe, scenarios, type MessageKind, type RecordMessageState } from "./frames";

interface MessageView {
  badge: string;
  badgeTone: Tone;
  headerRows: readonly CardRow[];
  narrowHeaderRows: readonly CardRow[];
  sections: readonly {
    id: string;
    title: string;
    value: string;
    tone: Tone;
    lift?: boolean;
  }[];
}

function messageData(kind: MessageKind, ko: boolean): MessageView {
  switch (kind) {
    case "query":
      return {
        badge: ko ? "질의 (QR=0)" : "Query (QR=0)",
        badgeTone: "active",
        headerRows: [
          { name: "QR", value: ko ? "0 (질의)" : "0 (Query)", tone: "active" },
          { name: "Flags", value: "RD=1  AA=0  TC=0" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=0 NS=0 AR=0" },
        ],
        narrowHeaderRows: [
          { name: "QR/Flag", value: "QR=0  RD=1  AA=0", tone: "active" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=0 NS=0 AR=0" },
        ],
        sections: [
          {
            id: "q",
            title: ko ? "질문 (Question)" : "Question",
            value: "www.example.com. IN A",
            tone: "active",
            lift: true,
          },
          { id: "an", title: ko ? "답 (Answer)" : "Answer", value: "-", tone: "ghost" },
          { id: "ns", title: ko ? "권한 (Authority)" : "Authority", value: "-", tone: "ghost" },
          { id: "ar", title: ko ? "덧붙임 (Additional)" : "Additional", value: "-", tone: "ghost" },
        ],
      };
    case "referral":
      return {
        badge: ko ? "위임 안내 (Referral)" : "Referral (AA=0)",
        badgeTone: "focus",
        headerRows: [
          { name: "QR", value: ko ? "1 (응답)" : "1 (Reply)" },
          { name: "Flags", value: "AA=0  RD=0  RA=0", tone: "focus" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=0 NS=1 AR=1", tone: "focus" },
        ],
        narrowHeaderRows: [
          { name: "QR/Flag", value: "QR=1  AA=0  RD=0", tone: "focus" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=0 NS=1 AR=1", tone: "focus" },
        ],
        sections: [
          {
            id: "q",
            title: ko ? "질문 (Question)" : "Question",
            value: "www.example.com. IN A",
            tone: "idle",
          },
          { id: "an", title: ko ? "답 (Answer)" : "Answer", value: "-", tone: "ghost" },
          {
            id: "ns",
            title: ko ? "권한 (Authority)" : "Authority",
            value: "com. NS a.gtld-servers.net.",
            tone: "focus",
            lift: true,
          },
          {
            id: "ar",
            title: ko ? "덧붙임 (Additional)" : "Additional",
            value: "a.gtld-servers.net. A 192.5.6.30",
            tone: "teal",
            lift: true,
          },
        ],
      };
    case "answer":
      return {
        badge: ko ? "원본 답 (AA=1)" : "Authoritative answer",
        badgeTone: "done",
        headerRows: [
          { name: "QR", value: ko ? "1 (응답)" : "1 (Reply)" },
          { name: "Flags", value: "AA=1  RD=0  RA=0", tone: "done" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=1 NS=0 AR=0", tone: "done" },
        ],
        narrowHeaderRows: [
          { name: "QR/Flag", value: "QR=1  AA=1  RD=0", tone: "done" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=1 NS=0 AR=0", tone: "done" },
        ],
        sections: [
          {
            id: "q",
            title: ko ? "질문 (Question)" : "Question",
            value: "www.example.com. IN A",
            tone: "idle",
          },
          {
            id: "an",
            title: ko ? "답 (Answer)" : "Answer",
            value: "www.example.com. 300 A 203.0.113.80",
            tone: "done",
            lift: true,
          },
          { id: "ns", title: ko ? "권한 (Authority)" : "Authority", value: "-", tone: "ghost" },
          { id: "ar", title: ko ? "덧붙임 (Additional)" : "Additional", value: "-", tone: "ghost" },
        ],
      };
    case "cname":
      return {
        badge: ko ? "별명 응답 (AN=2)" : "Alias reply (AN=2)",
        badgeTone: "done",
        headerRows: [
          { name: "QR", value: ko ? "1 (응답)" : "1 (Reply)" },
          { name: "Flags", value: "AA=1  RD=0  RA=0" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=2 NS=0 AR=0", tone: "done" },
        ],
        narrowHeaderRows: [
          { name: "QR/Flag", value: "QR=1  AA=1  RD=0" },
          { name: "RCODE", value: "0 (NOERROR)" },
          { name: "Counts", value: "QD=1 AN=2 NS=0 AR=0", tone: "done" },
        ],
        sections: [
          {
            id: "q",
            title: ko ? "질문 (Question)" : "Question",
            value: "shop.example.com. IN A",
            tone: "idle",
          },
          {
            id: "an",
            title: ko ? "답 (Answer, 2줄)" : "Answer (2 lines)",
            value: "CNAME www.example.com. + A 203.0.113.80",
            tone: "done",
            lift: true,
          },
          { id: "ns", title: ko ? "권한 (Authority)" : "Authority", value: "-", tone: "ghost" },
          { id: "ar", title: ko ? "덧붙임 (Additional)" : "Additional", value: "-", tone: "ghost" },
        ],
      };
    case "nxdomain":
      return {
        badge: ko ? "이름 없음 (RCODE 3)" : "NXDOMAIN (RCODE 3)",
        badgeTone: "danger",
        headerRows: [
          { name: "QR", value: ko ? "1 (응답)" : "1 (Reply)" },
          { name: "Flags", value: "AA=1  RD=0  RA=0" },
          { name: "RCODE", value: "3 (NXDOMAIN)", tone: "danger" },
          { name: "Counts", value: "QD=1 AN=0 NS=1 AR=0", tone: "danger" },
        ],
        narrowHeaderRows: [
          { name: "QR/Flag", value: "QR=1  AA=1  RD=0" },
          { name: "RCODE", value: "3 (NXDOMAIN)", tone: "danger" },
          { name: "Counts", value: "QD=1 AN=0 NS=1 AR=0", tone: "danger" },
        ],
        sections: [
          {
            id: "q",
            title: ko ? "질문 (Question)" : "Question",
            value: "wwww.example.com. IN A",
            tone: "idle",
          },
          { id: "an", title: ko ? "답 (Answer)" : "Answer", value: "-", tone: "ghost" },
          {
            id: "ns",
            title: ko ? "권한 (Authority)" : "Authority",
            value: "example.com. 900 IN SOA ns1...",
            tone: "danger",
            lift: true,
          },
          { id: "ar", title: ko ? "덧붙임 (Additional)" : "Additional", value: "-", tone: "ghost" },
        ],
      };
  }
}

export default scene(
  { ko: "DNS 메시지 구조와 CNAME", en: "DNS message layout and CNAME" },
  { scenarios, describe },
  (s: RecordMessageState, v, ko) => {
    if (s.mode === "message") {
      const data = messageData(s.kind, ko);
      const secX = v.pick(690, 200);
      const secW = v.pick(452, 372);
      const secH = v.pick(82, 54);
      const secYs = v.pick([120, 220, 320, 420], [190, 258, 326, 394]);
      return (
        <>
          <Card
            key="hdr"
            x={v.pick(234, 200)}
            y={v.pick(250, 86)}
            w={v.pick(380, 372)}
            size={v.pick(20, 14)}
            title={ko ? "12바이트 헤더" : "12-byte header"}
            rows={v.narrow ? data.narrowHeaderRows : data.headerRows}
          />
          {v.narrow ? null : (
            <Pill key="badge" x={234} y={404} text={data.badge} tone={data.badgeTone} size={20} />
          )}
          {data.sections.map((sec, idx) => (
            <Block
              key={`sec-${sec.id}`}
              x={secX}
              y={secYs[idx]}
              w={secW}
              h={secH}
              tone={sec.tone}
              lift={sec.lift}
              label={sec.value}
              sub={sec.title}
              mono
              size={v.pick(21, 15)}
            />
          ))}
        </>
      );
    }

    const resPos: Point = v.pick({ x: 132, y: 270 }, { x: 200, y: 66 });
    const zonePos: Point = v.pick({ x: 696, y: 270 }, { x: 200, y: 326 });
    const rec1Y = v.pick(204, 286);
    const rec2Y = v.pick(342, 380);
    const recX = zonePos.x;
    const recW = v.pick(388, 336);
    const recH = v.pick(82, 52);

    const isAsk = s.step === "ask";
    const isHit = s.step === "hit-cname";
    const isFollow = s.step === "follow-a";
    const isReturn = s.step === "return-both";

    return (
      <>
        <Zone
          key="zone-auth"
          x={zonePos.x}
          y={zonePos.y}
          w={v.pick(440, 372)}
          h={v.pick(348, 214)}
          label={ko ? "example.com 권한 서버" : "example.com auth server"}
          tone={isHit || isFollow ? "focus" : "idle"}
          on={isHit || isFollow}
          size={v.pick(20, 13.5)}
        />

        <Wire
          key="w-main"
          from={isReturn ? v.pick({ x: 476, y: 270 }, { x: 200, y: 219 }) : resPos}
          to={isReturn ? resPos : v.pick({ x: 476, y: 270 }, { x: 200, y: 219 })}
          tone={isReturn ? "done" : isAsk ? "active" : "idle"}
          active={isAsk || isReturn}
          arrow={isAsk || isReturn}
        />

        <Wire
          key="w-alias"
          from={{ x: recX, y: rec1Y }}
          to={{ x: recX, y: rec2Y }}
          tone={isFollow || isReturn ? "done" : "idle"}
          active={isFollow}
          arrow={isFollow || isReturn}
          dim={isAsk}
        />

        <Device
          key="dev-res"
          kind="server"
          x={resPos.x}
          y={resPos.y}
          size={v.pick(92, 48)}
          label={ko ? "재귀 리졸버" : "Resolver"}
          labelSize={v.pick(20, 13.5)}
          tone={isReturn ? "done" : isAsk ? "active" : "teal"}
          lift={isAsk || isReturn}
        />

        <Block
          key="rec-cname"
          x={recX}
          y={rec1Y}
          w={recW}
          h={recH}
          tone={isHit ? "focus" : isFollow || isReturn ? "done" : "idle"}
          lift={isHit}
          label="shop.example.com. CNAME"
          sub="www.example.com."
          mono
          size={v.pick(21, 15)}
        />

        <Block
          key="rec-a"
          x={recX}
          y={rec2Y}
          w={recW}
          h={recH}
          tone={isFollow || isReturn ? "done" : "idle"}
          lift={isFollow}
          dim={isAsk || isHit}
          label="www.example.com. A"
          sub="203.0.113.80 (TTL 300)"
          mono
          size={v.pick(21, 15)}
        />

        {isAsk ? (
          <Block
            key="pkt-q"
            x={v.pick(326, 200)}
            y={v.pick(178, 162)}
            w={v.pick(270, 250)}
            h={v.pick(70, 52)}
            tone="active"
            lift
            label="shop.example.com A"
            sub={ko ? "질의 (Query)" : "Query"}
            mono
            size={v.pick(21, 15)}
            from={resPos}
          />
        ) : null}

        {isReturn ? (
          <Block
            key="pkt-ans"
            x={v.pick(326, 200)}
            y={v.pick(172, 177)}
            w={v.pick(290, 318)}
            h={v.pick(78, 54)}
            tone="done"
            lift
            label="CNAME www.example.com."
            sub="A 203.0.113.80 (Answer 2)"
            mono
            size={v.pick(21, 15)}
            from={zonePos}
          />
        ) : null}
      </>
    );
  },
);

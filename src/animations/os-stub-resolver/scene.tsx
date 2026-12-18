"use client";

// 운영체제의 이름 풀이 (NET-007): getent(nsswitch -> hosts) vs dig(resolv.conf -> DNS), 그리고 search + ndots.
import { Block, Card, Device, Pill, ScenePlayer, Wire, Zone, type Point } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type OsStubState } from "./frames";

export function OsStubResolverScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "운영체제 스텁 리졸버 경로와 ndots" : "OS stub resolver paths and ndots"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: OsStubState, v) => {
        if (s.mode === "diverge") {
          const isSetup = s.step === "setup";
          const isGetNss = s.step === "getent-nss";
          const isGetHit = s.step === "getent-hit";
          const isDigDns = s.step === "dig-dns";
          const isDigNx = s.step === "dig-nx";

          const getentPath = isGetNss || isGetHit;
          const digPath = isDigDns || isDigNx;

          const pGet: Point = v.pick({ x: 162, y: 158 }, { x: 108, y: 66 });
          const pDig: Point = v.pick({ x: 162, y: 344 }, { x: 292, y: 66 });
          const pNss: Point = v.pick({ x: 462, y: 158 }, { x: 108, y: 186 });
          const pRes: Point = v.pick({ x: 462, y: 344 }, { x: 292, y: 186 });
          const pHosts: Point = v.pick({ x: 778, y: 158 }, { x: 108, y: 306 });
          const pDns: Point = v.pick({ x: 778, y: 344 }, { x: 292, y: 306 });

          const bw = v.pick(220, 162);
          const bh = v.pick(72, 56);

          const badgeText = isSetup
            ? ko
              ? "대상: test.example.com (/etc/hosts 에만 존재)"
              : "Target: test.example.com (in /etc/hosts only)"
            : isGetNss
              ? ko
                ? "getent: nsswitch.conf 의 files -> dns 순서 확인"
                : "getent: reads files then dns from nsswitch.conf"
              : isGetHit
                ? ko
                  ? "getent 결과: 198.51.100.7 (/etc/hosts 적중)"
                  : "getent result: 198.51.100.7 (hit /etc/hosts)"
                : isDigDns
                  ? ko
                    ? "dig: /etc/hosts 건너뛰고 resolv.conf 서버에 질의"
                    : "dig: skips /etc/hosts and queries resolv.conf server"
                  : ko
                    ? "dig 결과: NXDOMAIN (바깥 DNS 에 없음)"
                    : "dig result: NXDOMAIN (missing in outside DNS)";

          const badgeTone = isGetHit
            ? "done"
            : isDigNx
              ? "danger"
              : getentPath || digPath
                ? "active"
                : "idle";

          return (
            <>
              <Wire
                key="w-g1"
                from={v.pick({ x: pGet.x + 112, y: pGet.y }, { x: pGet.x, y: pGet.y + 30 })}
                to={v.pick({ x: pNss.x - 112, y: pNss.y }, { x: pNss.x, y: pNss.y - 30 })}
                tone={isGetHit ? "done" : getentPath ? "active" : "idle"}
                active={getentPath}
                arrow={getentPath}
                dim={digPath}
              />
              <Wire
                key="w-g2"
                from={v.pick({ x: pNss.x + 112, y: pNss.y }, { x: pNss.x, y: pNss.y + 30 })}
                to={v.pick({ x: pHosts.x - 124, y: pHosts.y }, { x: pHosts.x, y: pHosts.y - 30 })}
                tone={isGetHit ? "done" : "idle"}
                active={isGetHit}
                arrow={isGetHit}
                dim={digPath}
              />
              <Wire
                key="w-d1"
                from={v.pick({ x: pDig.x + 112, y: pDig.y }, { x: pDig.x, y: pDig.y + 30 })}
                to={v.pick({ x: pRes.x - 112, y: pRes.y }, { x: pRes.x, y: pRes.y - 30 })}
                tone={isDigNx ? "danger" : digPath ? "active" : "idle"}
                active={digPath}
                arrow={digPath}
                dim={getentPath}
              />
              <Wire
                key="w-d2"
                from={v.pick({ x: pRes.x + 112, y: pRes.y }, { x: pRes.x, y: pRes.y + 30 })}
                to={v.pick({ x: pDns.x - 52, y: pDns.y }, { x: pDns.x, y: pDns.y - 30 })}
                tone={isDigNx ? "danger" : isDigDns ? "active" : "idle"}
                active={digPath}
                arrow={digPath}
                dim={getentPath}
              />

              <Block
                key="b-getent"
                x={pGet.x}
                y={pGet.y}
                w={bw}
                h={bh}
                depth={v.pick(9, 5)}
                tone={isGetHit ? "done" : isGetNss ? "active" : "idle"}
                lift={getentPath}
                dim={digPath}
                label="getent hosts"
                sub="test.example.com"
                mono
                size={v.pick(18, 13.5)}
              />

              <Block
                key="b-dig"
                x={pDig.x}
                y={pDig.y}
                w={bw}
                h={bh}
                depth={v.pick(9, 5)}
                tone={isDigNx ? "danger" : isDigDns ? "active" : "idle"}
                lift={digPath}
                dim={getentPath}
                label="dig"
                sub="test.example.com"
                mono
                size={v.pick(18, 13.5)}
              />

              <Block
                key="b-nss"
                x={pNss.x}
                y={pNss.y}
                w={bw}
                h={bh}
                depth={v.pick(9, 5)}
                tone={isGetNss ? "focus" : isGetHit ? "done" : "idle"}
                lift={isGetNss}
                dim={digPath}
                label="/etc/nsswitch.conf"
                sub="hosts: files dns"
                mono
                size={v.pick(17, 13)}
              />

              <Block
                key="b-res"
                x={pRes.x}
                y={pRes.y}
                w={bw}
                h={bh}
                depth={v.pick(9, 5)}
                tone={isDigDns ? "focus" : isDigNx ? "danger" : "idle"}
                lift={isDigDns}
                dim={getentPath}
                label="/etc/resolv.conf"
                sub="nameserver 192.0.2.53"
                mono
                size={v.pick(17, 13)}
              />

              <Block
                key="b-hosts"
                x={pHosts.x}
                y={pHosts.y}
                w={v.pick(244, 162)}
                h={v.pick(74, 58)}
                depth={v.pick(9, 5)}
                tone={isGetHit ? "done" : "teal"}
                lift={isGetHit}
                dim={digPath}
                label="/etc/hosts"
                sub="198.51.100.7"
                mono
                size={v.pick(18, 13.5)}
              />

              {v.narrow ? (
                <Block
                  key="b-dns"
                  x={pDns.x}
                  y={pDns.y}
                  w={162}
                  h={58}
                  depth={5}
                  tone={isDigNx ? "danger" : isDigDns ? "active" : "idle"}
                  lift={isDigNx}
                  dim={getentPath}
                  label={ko ? "바깥 DNS" : "Outside DNS"}
                  sub={isDigNx ? "NXDOMAIN" : "192.0.2.53"}
                  mono
                  size={13.5}
                />
              ) : (
                <Device
                  key="dev-dns"
                  kind="server"
                  x={pDns.x}
                  y={pDns.y}
                  size={74}
                  label={
                    isDigNx
                      ? "DNS · NXDOMAIN"
                      : ko
                        ? "바깥 DNS · 192.0.2.53"
                        : "Outside DNS · 192.0.2.53"
                  }
                  labelSize={16}
                  tone={isDigNx ? "danger" : isDigDns ? "active" : "idle"}
                  lift={digPath}
                  dim={getentPath}
                />
              )}

              <Pill
                key="verdict"
                x={v.pick(480, 200)}
                y={v.pick(458, 404)}
                text={badgeText}
                tone={badgeTone}
                size={v.pick(17, 12)}
              />
            </>
          );
        }

        // ndots scenario
        const isShort = s.step === "short";
        const isDotted = s.step === "dotted";
        const isAbs = s.step === "trailing-dot";

        const leftZ: Point = v.pick({ x: 256, y: 318 }, { x: 106, y: 276 });
        const rightZ: Point = v.pick({ x: 704, y: 318 }, { x: 294, y: 276 });
        const zw = v.pick(368, 168);
        const zh = v.pick(244, 208);
        const topY = v.pick(282, 232);
        const botY = v.pick(388, 336);
        const bw = v.pick(312, 146);
        const bh = v.pick(60, 50);

        return (
          <>
            <Card
              key="resolv-cfg"
              x={v.pick(480, 200)}
              y={v.pick(102, 72)}
              w={v.pick(476, 344)}
              size={v.pick(16, 13)}
              depth={v.pick(9, 5)}
              title="/etc/resolv.conf"
              rows={[
                { name: "search", value: "corp.example", tone: isShort ? "focus" : undefined },
                {
                  name: "options",
                  value: "ndots:1",
                  tone: isShort || isDotted ? "active" : undefined,
                },
              ]}
            />

            <Zone
              key="z-short"
              x={leftZ.x}
              y={leftZ.y}
              w={zw}
              h={zh}
              label={
                isAbs
                  ? ko
                    ? "끝의 점(.) 있음"
                    : "Trailing dot (.)"
                  : ko
                    ? "점 0개 (< ndots:1)"
                    : "0 dots (< ndots:1)"
              }
              tone={isAbs ? "teal" : isShort ? "focus" : "idle"}
              on={isShort || isAbs}
              size={v.pick(17, 12.5)}
            />

            <Wire
              key="w-short"
              from={{ x: leftZ.x, y: topY + bh / 2 + 3 }}
              to={{ x: leftZ.x, y: botY - bh / 2 - 3 }}
              tone={isAbs ? "teal" : isShort ? "focus" : "idle"}
              active={isShort || isAbs}
              arrow
              dim={isDotted}
            />

            <Block
              key="in-short"
              x={leftZ.x}
              y={topY}
              w={bw}
              h={bh}
              depth={v.pick(8, 5)}
              tone={isAbs ? "teal" : isShort ? "active" : "idle"}
              lift={isShort || isAbs}
              dim={isDotted}
              label={isAbs ? "db." : "db"}
              sub={
                isAbs
                  ? ko
                    ? "완전한 이름 (absolute)"
                    : "Absolute name"
                  : ko
                    ? "상대 이름 (점 0개)"
                    : "Relative (0 dots)"
              }
              mono
              size={v.pick(17, 13)}
            />

            <Block
              key="out-short"
              x={leftZ.x}
              y={botY}
              w={bw}
              h={bh}
              depth={v.pick(8, 5)}
              tone={isAbs ? "teal" : isShort ? "focus" : "idle"}
              lift={isShort || isAbs}
              dim={isDotted}
              label={isAbs ? "db." : "db.corp.example."}
              sub={
                isAbs
                  ? v.narrow
                    ? ko
                      ? "search 생략"
                      : "Skip search"
                    : ko
                      ? "search 생략 · 그대로 질의"
                      : "Skip search · query as is"
                  : v.narrow
                    ? ko
                      ? "search 먼저 붙임"
                      : "Append search"
                    : ko
                      ? "1차: search 먼저 붙임"
                      : "1st: append search first"
              }
              mono
              size={v.pick(17, 12.5)}
            />

            <Zone
              key="z-dotted"
              x={rightZ.x}
              y={rightZ.y}
              w={zw}
              h={zh}
              label={ko ? "점 2개 (>= ndots:1)" : "2 dots (>= ndots:1)"}
              tone={isDotted ? "done" : "idle"}
              on={isDotted}
              size={v.pick(17, 12.5)}
            />

            <Wire
              key="w-dotted"
              from={{ x: rightZ.x, y: topY + bh / 2 + 3 }}
              to={{ x: rightZ.x, y: botY - bh / 2 - 3 }}
              tone={isDotted ? "done" : "idle"}
              active={isDotted}
              arrow
              dim={isShort || isAbs}
            />

            <Block
              key="in-dotted"
              x={rightZ.x}
              y={topY}
              w={bw}
              h={bh}
              depth={v.pick(8, 5)}
              tone={isDotted ? "active" : "idle"}
              lift={isDotted}
              dim={isShort || isAbs}
              label="www.example.com"
              sub={ko ? "점 2개 (>= 1)" : "2 dots (>= 1)"}
              mono
              size={v.pick(17, 12.5)}
            />

            <Block
              key="out-dotted"
              x={rightZ.x}
              y={botY}
              w={bw}
              h={bh}
              depth={v.pick(8, 5)}
              tone={isDotted ? "done" : "idle"}
              lift={isDotted}
              dim={isShort || isAbs}
              label="www.example.com."
              sub={
                v.narrow
                  ? ko
                    ? "그대로 먼저 질의"
                    : "Query as is first"
                  : ko
                    ? "1차: 이름 그대로 먼저 질의"
                    : "1st: try as is first"
              }
              mono
              size={v.pick(17, 12.5)}
            />

            <Pill
              key="ndots-note"
              x={v.pick(480, 200)}
              y={v.pick(474, 412)}
              text={
                isAbs
                  ? ko
                    ? "끝에 점(.)이 있으면 search 를 붙이지 않는다"
                    : "A trailing dot skips the search list"
                  : isShort
                    ? ko
                      ? "점 < ndots -> search 목록을 차례로 붙인다"
                      : "dots < ndots -> try search suffixes first"
                    : isDotted
                      ? ko
                        ? "점 >= ndots -> 이름 그대로 먼저 묻는다"
                        : "dots >= ndots -> try the name as is first"
                      : ko
                        ? "점이 ndots 이상이면 그대로, 미만이면 search 부터"
                        : "At least ndots -> as is; fewer -> append search"
              }
              tone={isAbs ? "teal" : isDotted ? "done" : isShort ? "focus" : "idle"}
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

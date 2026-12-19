"use client";

// 자바 InetAddress.isReachable 장면 (NET-010): root vs uid 1000 결과 역전과 Socket.connect 비교.
import {
  Block,
  Card,
  Cross,
  Device,
  Pill,
  ScenePlayer,
  Wire,
  type CardRow,
  type Point,
} from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type JavaReachState } from "./frames";

export function JavaIcmpReachableScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={
        ko
          ? "자바 InetAddress.isReachable 권한별 동작"
          : "Java InetAddress.isReachable by privilege"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: JavaReachState, v) => {
        if (s.mode === "priv") {
          const root: Point = v.pick({ x: 174, y: 92 }, { x: 70, y: 58 });
          const user: Point = v.pick({ x: 174, y: 226 }, { x: 70, y: 164 });
          const jdk: Point = v.pick({ x: 480, y: 158 }, { x: 200, y: 112 });
          const bi: Point = v.pick({ x: 786, y: 158 }, { x: 330, y: 112 });
          const dsz = v.pick(62, 38);
          const off = v.pick(42, 24);

          const isCall = s.step === "call";
          const isREcho = s.step === "root-echo";
          const isRFalse = s.step === "root-false";
          const isUTcp = s.step === "user-tcp";
          const isUTrue = s.step === "user-true";
          const isRoot = isREcho || isRFalse;
          const isUser = isUTcp || isUTrue;

          const rows: readonly CardRow[] = [
            {
              name: "root",
              value: isCall
                ? ko
                  ? "원시 소켓 생성 가능"
                  : "Can open raw socket"
                : isREcho
                  ? ko
                    ? "ICMP Echo 전송 (TCP 미시도)"
                    : "Sends ICMP Echo (no TCP retry)"
                  : ko
                    ? "응답 없음 -> false (2001 ms)"
                    : "No reply -> false (2001 ms)",
              tone: isRFalse || isUTrue ? "danger" : isREcho ? "focus" : undefined,
            },
            {
              name: "uid 1000",
              value:
                isCall || isRoot
                  ? ko
                    ? "원시 소켓 권한 없음"
                    : "No raw socket permission"
                  : isUTcp
                    ? "tcp_ping4 -> TCP SYN port 7"
                    : "RST (ECONNREFUSED) -> true (0 ms)",
              tone: isUTrue ? "done" : isUTcp ? "active" : undefined,
            },
          ];

          return (
            <>
              <Wire
                key="w-r-j"
                from={{ x: root.x + off, y: root.y }}
                to={{ x: jdk.x - off, y: jdk.y - 10 }}
                tone={isRFalse ? "danger" : isREcho ? "focus" : "idle"}
                active={isCall || isRoot}
                arrow={isCall || isRoot}
                dim={isUser}
              />
              <Wire
                key="w-u-j"
                from={{ x: user.x + off, y: user.y }}
                to={{ x: jdk.x - off, y: jdk.y + 10 }}
                tone={isUTrue ? "done" : isUTcp ? "active" : "idle"}
                active={isCall || isUser}
                arrow={isCall || isUser}
                dim={isRoot}
              />
              <Wire
                key="w-j-b"
                from={isUTrue ? { x: bi.x - off, y: bi.y } : { x: jdk.x + off, y: jdk.y }}
                to={isUTrue ? { x: jdk.x + off, y: jdk.y } : { x: bi.x - off, y: bi.y }}
                tone={isRFalse ? "danger" : isUTrue ? "done" : isREcho ? "focus" : "active"}
                active={!isCall}
                arrow={!isCall}
                broken={isRFalse}
              />

              <Device
                key="dev-root"
                kind="terminal"
                x={root.x}
                y={root.y}
                size={dsz}
                label="root"
                labelSize={v.pick(16, 12)}
                tone={isRFalse ? "danger" : isREcho ? "focus" : "idle"}
                lift={isRoot}
                dim={isUser}
              />
              <Device
                key="dev-user"
                kind="terminal"
                x={user.x}
                y={user.y}
                size={dsz}
                label="uid 1000"
                labelSize={v.pick(16, 12)}
                tone={isUTrue ? "done" : isUTcp ? "active" : "idle"}
                lift={isUser}
                dim={isRoot}
              />
              <Device
                key="dev-jdk"
                kind="gear"
                x={jdk.x}
                y={jdk.y}
                size={dsz}
                label="OpenJDK 21"
                labelSize={v.pick(16, 12)}
                tone={isUTrue ? "done" : isRFalse ? "danger" : "teal"}
                lift
              />
              <Device
                key="dev-bi"
                kind="server"
                x={bi.x}
                y={bi.y}
                size={dsz}
                label="BI (.3.12)"
                labelSize={v.pick(16, 12)}
                tone={isRFalse ? "danger" : isUTrue ? "done" : "focus"}
                lift={isRFalse || isUTrue}
              />

              {isRFalse ? (
                <Cross key="x-bi" x={v.pick(633, 265)} y={v.pick(158, 112)} r={v.pick(17, 11)} />
              ) : null}

              <Block
                key="pkt-java"
                x={v.pick(616, 200)}
                y={v.pick(274, 246)}
                w={v.pick(344, 308)}
                h={v.pick(52, 42)}
                depth={v.pick(7, 4)}
                tone={isRFalse ? "danger" : isUTrue ? "done" : isREcho ? "focus" : "active"}
                lift
                label={
                  isCall
                    ? "isReachable(2000) -> BI"
                    : isREcho
                      ? "Raw ICMP Echo (Type 8)"
                      : isRFalse
                        ? ko
                          ? "Echo 무시 -> false (2001ms)"
                          : "Echo ignored -> false"
                        : isUTcp
                          ? "tcp_ping4 -> SYN port 7"
                          : "RST -> true (0 ms!)"
                }
                sub={
                  isCall
                    ? "icmp_echo_ignore_all = 1"
                    : isREcho
                      ? "Inet4AddressImpl.c isReachable0"
                      : isRFalse
                        ? ko
                          ? "원시 소켓 성공 시 TCP 미시도"
                          : "No fallback to TCP"
                        : isUTcp
                          ? ko
                            ? "원시 소켓 권한 없어 폴백"
                            : "Fallback without CAP_NET_RAW"
                          : "ECONNREFUSED = host alive"
                }
                mono
                size={v.pick(15.5, 12)}
              />

              <Card
                key="card-java"
                x={v.pick(480, 200)}
                y={v.pick(406, 358)}
                w={v.pick(720, 356)}
                size={v.pick(15.5, 12.5)}
                depth={v.pick(8, 5)}
                title={
                  ko ? "같은 코드, 같은 대상 BI: 권한별 결과" : "Same code, same BI: result by user"
                }
                rows={rows}
              />
            </>
          );
        }

        // Service check comparison
        const isGoal = s.step === "svc-goal";
        const isReach = s.step === "svc-reach";
        const isSock = s.step === "svc-sock";
        const isExact = s.step === "svc-exact";

        const rows: readonly CardRow[] = [
          {
            name: "isReach",
            value: ko
              ? "ICMP / 포트 7 확인 -> 8080 상태와 무관"
              : "ICMP / port 7 only -> blind to 8080",
            tone: isReach ? "danger" : undefined,
          },
          {
            name: "Socket",
            value: ko
              ? "connect(:8080, 2000) -> 앱 포트 확인"
              : "connect(:8080, 2000) -> tests app",
            tone: isSock || isExact ? "done" : undefined,
          },
        ];

        return (
          <>
            <Block
              key="b-bad"
              x={v.pick(274, 110)}
              y={v.pick(124, 72)}
              w={v.pick(364, 168)}
              h={v.pick(74, 54)}
              depth={v.pick(8, 5)}
              tone={isReach ? "danger" : "idle"}
              lift={isReach}
              label="isReachable(2000)"
              sub={
                v.narrow
                  ? "ICMP / :7"
                  : ko
                    ? "권한 따라 ICMP 또는 포트 7"
                    : "ICMP or TCP :7 by priv"
              }
              mono
              size={v.pick(16.5, 12)}
            />
            <Block
              key="b-good"
              x={v.pick(686, 290)}
              y={v.pick(124, 72)}
              w={v.pick(364, 168)}
              h={v.pick(74, 54)}
              depth={v.pick(8, 5)}
              tone={isSock || isExact ? "done" : "teal"}
              lift={isSock || isExact}
              label="Socket.connect()"
              sub={
                v.narrow
                  ? "port 8080"
                  : ko
                    ? "실제 서비스 포트 8080 연결"
                    : "Connect to real port 8080"
              }
              mono
              size={v.pick(16.5, 12)}
            />

            <Card
              key="card-svc"
              x={v.pick(480, 200)}
              y={v.pick(286, 214)}
              w={v.pick(720, 356)}
              size={v.pick(15.5, 12.5)}
              depth={v.pick(8, 5)}
              title={ko ? "서비스 가동 확인 방법 비교" : "Checking whether a service is up"}
              rows={rows}
            />

            <Pill
              key="pill-svc"
              x={v.pick(480, 200)}
              y={v.pick(422, 344)}
              text={
                isExact
                  ? v.narrow
                    ? ko
                      ? "timeout 0 은 무한 대기 주의"
                      : "Avoid timeout = 0 (infinite)"
                    : ko
                      ? "Socket.connect 의 timeout 0 은 무한 대기이므로 반드시 제한 시간 지정"
                      : "Socket.connect(endpoint, 0) waits forever; always pass a finite timeout"
                  : isGoal
                    ? v.narrow
                      ? ko
                        ? "목표: 8080 서비스 확인"
                        : "Goal: check port 8080"
                      : ko
                        ? "호스트가 아니라 서비스 포트가 열려 있는지 묻는 것이 정확하다"
                        : "Test the service port directly instead of guessing from host reachability"
                    : isSock
                      ? v.narrow
                        ? ko
                          ? "서비스 포트 8080 직접 연결"
                          : "Direct connect to port 8080"
                        : ko
                          ? "실제 서비스 포트 8080 에 제한 시간 두고 직접 연결해 확인"
                          : "Connect directly to service port 8080 with a finite timeout"
                      : v.narrow
                        ? ko
                          ? "방화벽·권한에 흔들리는 isReachable"
                          : "isReachable varies by priv/FW"
                        : ko
                          ? "isReachable 은 방화벽과 실행 권한에 따라 같은 대상도 답이 달라진다"
                          : "isReachable can flip between true and false depending on privileges and firewalls"
              }
              tone={isExact || isSock ? "done" : isReach ? "danger" : "teal"}
              size={v.pick(16, 12)}
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

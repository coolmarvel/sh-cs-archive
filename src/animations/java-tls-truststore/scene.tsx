"use client";

// 자바 PKIX 오류와 신뢰 저장소 장면 (NET-011).
import { Block, Card, Pill, ScenePlayer, Wire, type CardRow } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import { describe, scenarios, type JavaTlsState } from "./frames";

export function JavaTlsTruststoreScene() {
  const locale = useLocale();
  const ko = locale === "ko";

  return (
    <ScenePlayer
      title={
        ko ? "자바 JSSE 신뢰 저장소 찾기와 PKIX 오류" : "Java JSSE trust store lookup and PKIX"
      }
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s: JavaTlsState, v) => {
        if (s.mode === "pkix") {
          const isReq = s.step === "req";
          const isLook = s.step === "lookup";
          const isFail = s.step === "fail";
          const isImp = s.step === "import";
          const isOk = s.step === "ok";

          const rows: readonly CardRow[] = [
            {
              name: ko ? "1 trustStore" : "1 trustStore",
              value:
                isImp || isOk
                  ? "lab-trust.p12 (Lab Root)"
                  : ko
                    ? "미지정 -> 다음 후보로"
                    : "Unset -> check next",
              tone: isImp || isOk ? "teal" : isLook ? "active" : undefined,
              mono: isImp || isOk,
            },
            {
              name: "2 jssecacerts",
              value:
                isImp || isOk
                  ? ko
                    ? "건너뜀 (1번 파일만 사용)"
                    : "Skipped (step 1 only)"
                  : ko
                    ? "파일 없음 -> cacerts 로"
                    : "Absent -> try cacerts",
              mono: false,
            },
            {
              name: "3 cacerts",
              value:
                isImp || isOk
                  ? ko
                    ? "건너뜀"
                    : "Skipped"
                  : v.narrow
                    ? "117 roots (no Lab Root)"
                    : "117 public roots, pw=changeit (no Lab Root)",
              tone: isFail ? "danger" : undefined,
              mono: !isImp && !isOk,
            },
            {
              name: ko ? "연결 결과" : "Result",
              value: isFail
                ? v.narrow
                  ? "PKIX failed (CCS + TCP FIN)"
                  : "PKIX path building failed (CCS + TCP FIN, no alert)"
                : isOk
                  ? v.narrow
                    ? "200 OK | TLSv1.3 AES-256"
                    : "HTTP_1_1 200 | TLSv1.3 AES_256_GCM"
                  : ko
                    ? "신뢰 경로 확인 중"
                    : "Checking trust path",
              tone: isFail ? "danger" : isOk ? "done" : undefined,
              mono: isFail || isOk,
            },
          ];

          return (
            <>
              <Block
                key="b-jvm"
                x={v.pick(175, 64)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isFail ? "danger" : isOk ? "done" : "active"}
                lift={isReq || isFail || isOk}
                label="Java 21"
                sub="HttpClient"
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-js"
                from={{ x: v.pick(282, 118), y: v.pick(104, 78) }}
                to={{ x: v.pick(372, 146), y: v.pick(104, 78) }}
                tone={isFail ? "danger" : isImp || isOk ? "teal" : "active"}
                active
                arrow
              />
              <Block
                key="b-store"
                x={v.pick(480, 200)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={
                  isFail ? "danger" : isImp ? "teal" : isLook ? "focus" : isOk ? "done" : "idle"
                }
                lift={isLook || isImp}
                label={isImp || isOk ? "lab-trust" : "cacerts"}
                sub={isImp || isOk ? "Lab Root" : "117 roots"}
                mono
                size={v.pick(15, 12)}
              />
              <Wire
                key="w-sn"
                from={{ x: v.pick(588, 254), y: v.pick(104, 78) }}
                to={{ x: v.pick(678, 282), y: v.pick(104, 78) }}
                tone={isFail ? "danger" : isOk ? "done" : "idle"}
                active={isFail || isOk}
                broken={isFail}
                arrow
              />
              <Block
                key="b-ngx"
                x={v.pick(785, 336)}
                y={v.pick(104, 78)}
                w={v.pick(205, 100)}
                h={v.pick(66, 54)}
                depth={v.pick(8, 5)}
                tone={isOk ? "done" : "idle"}
                lift={isOk}
                label="shop.example"
                sub={isOk ? "200 OK" : "Lab Root"}
                mono
                size={v.pick(15, 12)}
              />

              <Card
                key="card-jvm"
                x={v.pick(480, 200)}
                y={v.pick(286, 232)}
                w={v.pick(740, 360)}
                size={v.pick(15.5, 12)}
                depth={v.pick(8, 5)}
                title={ko ? "JSSE 신뢰 저장소 탐색 순서" : "JSSE trust store lookup order"}
                tone={isFail ? "danger" : isOk ? "done" : "active"}
                rows={rows}
              />

              <Pill
                key="pill-jvm"
                x={v.pick(480, 200)}
                y={v.pick(460, 384)}
                tone={isFail ? "danger" : isOk ? "done" : "focus"}
                size={v.pick(15.5, 12)}
                text={
                  isFail
                    ? ko
                      ? v.narrow
                        ? "PKIX 오류 -> TrustManager 끄기 금지"
                        : "PKIX 실패 시 TrustManager 를 끄지 말고 신뢰 저장소에 루트 추가"
                      : v.narrow
                        ? "PKIX fail -> never disable TrustManager"
                        : "Fix PKIX in the trust store; never disable TrustManager"
                    : ko
                      ? v.narrow
                        ? "keytool -importcert 로 사내 루트 등록"
                        : "keytool -importcert + -Djavax.net.ssl.trustStore 로 안전 해결"
                      : v.narrow
                        ? "Add root via keytool -importcert"
                        : "Register root via keytool -importcert and trustStore flag"
                }
              />
            </>
          );
        }

        const isOnly = s.step === "only-lab";
        const isLabOk = s.step === "lab-ok";
        const isPubFail = s.step === "pub-fail";
        const isCopy = s.step === "copy-fix";

        const rows: readonly CardRow[] = [
          {
            name: ko ? "지정한 파일" : "Configured",
            value: isCopy
              ? v.narrow
                ? "cacerts copy + Lab Root"
                : "Copy of cacerts (117 roots) + Lab Root = 118"
              : v.narrow
                ? "lab-trust.p12 (1 root only)"
                : "lab-trust.p12 (only Lab Root, replaces cacerts!)",
            tone: isCopy ? "teal" : "focus",
            mono: false,
          },
          {
            name: "shop.example",
            value: isOnly ? "-" : ko ? "200 OK (실험 루트 일치)" : "200 OK (matches Lab Root)",
            tone: isLabOk || isCopy ? "done" : undefined,
            mono: false,
          },
          {
            name: ko ? "공인 사이트" : "Public site",
            value: isPubFail
              ? ko
                ? "PKIX 실패! (공인 루트 117개 빠짐)"
                : "PKIX FAIL! (117 public roots gone)"
              : isCopy
                ? ko
                  ? "200 OK (공인 루트 그대로 유지)"
                  : "200 OK (public roots preserved)"
                : "-",
            tone: isPubFail ? "danger" : isCopy ? "done" : undefined,
            mono: false,
          },
          {
            name: ko ? "원칙" : "Rule",
            value: ko
              ? v.narrow
                ? "trustStore 는 cacerts 를 대체함"
                : "trustStore 옵션은 cacerts 와 합치지 않고 대체함"
              : v.narrow
                ? "trustStore replaces cacerts"
                : "javax.net.ssl.trustStore replaces cacerts completely",
            mono: false,
          },
        ];

        return (
          <>
            <Block
              key="b-t-store"
              x={v.pick(175, 64)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isCopy ? "teal" : "focus"}
              lift={isOnly || isCopy}
              label="trustStore"
              sub={isCopy ? "118 roots" : "1 root only"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-t1"
              from={{ x: v.pick(282, 118), y: v.pick(104, 78) }}
              to={{ x: v.pick(372, 146), y: v.pick(104, 78) }}
              tone={isLabOk || isCopy ? "done" : "active"}
              active
              arrow
            />
            <Block
              key="b-t-lab"
              x={v.pick(480, 200)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isLabOk || isCopy ? "done" : "idle"}
              lift={isLabOk}
              label="shop.example"
              sub={isOnly ? "internal" : "200 OK"}
              mono
              size={v.pick(15, 12)}
            />
            <Wire
              key="w-t2"
              from={{ x: v.pick(588, 254), y: v.pick(104, 78) }}
              to={{ x: v.pick(678, 282), y: v.pick(104, 78) }}
              tone={isPubFail ? "danger" : isCopy ? "done" : "idle"}
              active={isPubFail || isCopy}
              broken={isPubFail}
              arrow
            />
            <Block
              key="b-t-pub"
              x={v.pick(785, 336)}
              y={v.pick(104, 78)}
              w={v.pick(205, 100)}
              h={v.pick(66, 54)}
              depth={v.pick(8, 5)}
              tone={isPubFail ? "danger" : isCopy ? "done" : "idle"}
              lift={isPubFail || isCopy}
              label={ko ? "공인 HTTPS" : "Public TLS"}
              sub={isPubFail ? "PKIX FAIL" : isCopy ? "200 OK" : "example.org"}
              mono
              size={v.pick(15, 12)}
            />

            <Card
              key="card-trap"
              x={v.pick(480, 200)}
              y={v.pick(286, 232)}
              w={v.pick(740, 360)}
              size={v.pick(15.5, 12)}
              depth={v.pick(8, 5)}
              title={ko ? "trustStore 단독 파일의 함정" : "Single-root trustStore trap"}
              tone={isPubFail ? "danger" : isCopy ? "done" : "active"}
              rows={rows}
            />

            <Pill
              key="pill-trap"
              x={v.pick(480, 200)}
              y={v.pick(460, 384)}
              tone={isPubFail ? "danger" : "done"}
              size={v.pick(15.5, 12)}
              text={
                isCopy
                  ? ko
                    ? v.narrow
                      ? "cacerts 복사 + 루트 -> 둘 다 통과"
                      : "cacerts 복사본 + 사내 루트 -> 사내와 공인 모두 통과"
                    : v.narrow
                      ? "Copy cacerts + root -> both work"
                      : "Copy cacerts + add internal root -> both internal and public work"
                  : ko
                    ? v.narrow
                      ? "새 파일만 지정하면 공인 루트가 빠짐"
                      : "javax.net.ssl.trustStore 를 주면 그 파일만 써서 공인 루트가 빠짐"
                    : v.narrow
                      ? "Custom file drops all public roots"
                      : "Passing a fresh trustStore drops all default cacerts roots"
              }
            />
          </>
        );
      }}
    </ScenePlayer>
  );
}

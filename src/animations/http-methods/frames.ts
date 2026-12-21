// HTTP 메서드: 안전함과 멱등성 장면 상태 (NET-009).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";

export type MethodStep =
  | "safe"
  | "idempotent"
  | "non-idempotent"
  | "case-405"
  | "put-drop"
  | "put-retry"
  | "post-drop"
  | "post-stop";

export interface MethodState {
  mode: "props" | "retry";
  step: MethodStep;
}

export function scenarios(locale: Locale): readonly Scenario<MethodState>[] {
  const ko = locale === "ko";
  return [
    {
      label: ko ? "안전함과 멱등성" : "Safe & idempotent",
      frames: [
        {
          state: { mode: "props", step: "safe" },
          caption: ko
            ? "GET, HEAD, OPTIONS 는 서버 상태 변화를 요청하지 않는 안전한 메서드다."
            : "GET, HEAD and OPTIONS are safe methods: they do not ask the server to change state.",
        },
        {
          state: { mode: "props", step: "idempotent" },
          caption: ko
            ? "PUT 과 DELETE 는 상태를 바꾸지만 값을 정하듯 여러 번 보내도 최종 상태는 같다."
            : "PUT and DELETE change state, yet like setting a value, repeating them leaves the same state.",
        },
        {
          state: { mode: "props", step: "non-idempotent" },
          caption: ko
            ? "POST 와 PATCH 는 목록에 덧붙이듯 다시 보내면 항목이 또 생기거나 값이 또 바뀐다."
            : "POST and PATCH are not idempotent: like appending to a list, repeating them creates another entry.",
        },
        {
          state: { mode: "props", step: "case-405" },
          caption: ko
            ? "메서드는 대소문자를 가리며, 모르면 501, 이 대상에 금지면 Allow 를 붙여 405 로 답한다."
            : "Methods are case-sensitive: unknown gets 501, disallowed gets 405 with an Allow header.",
        },
      ],
    },
    {
      label: ko ? "끊겼을 때 재전송" : "Retry on drop",
      frames: [
        {
          state: { mode: "retry", step: "put-drop" },
          caption: ko
            ? "PUT /users/7 을 보냈는데 응답이 오기 전에 TCP 연결이 끊겨 처리 여부를 모른다."
            : "The TCP connection drops after PUT /users/7 before a response arrives; outcome is unknown.",
        },
        {
          state: { mode: "retry", step: "put-retry" },
          caption: ko
            ? "PUT 은 멱등이므로 새 연결에서 저절로 다시 보내도 사용자 7 의 최종 상태는 같다."
            : "Because PUT is idempotent, resending automatically on a new connection yields the same state.",
        },
        {
          state: { mode: "retry", step: "post-drop" },
          caption: ko
            ? "이번엔 POST /orders 를 보낸 뒤 응답 전에 연결이 끊겼다. 주문이 이미 들어갔을 수도 있다."
            : "Now TCP drops after POST /orders before a response; the order may already have been placed.",
        },
        {
          state: { mode: "retry", step: "post-stop" },
          caption: ko
            ? "POST 는 비멱등이라 자동 재전송을 막아(SHOULD NOT) 주문이 두 번 들어가지 않게 한다."
            : "Non-idempotent POST SHOULD NOT be auto-retried, preventing a duplicate order.",
        },
      ],
    },
  ];
}

export function describe(s: MethodState): string {
  return `${s.mode}:${s.step}`;
}

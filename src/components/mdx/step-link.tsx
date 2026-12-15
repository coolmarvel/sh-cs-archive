"use client";

// 레슨 글 안의 단계 링크 (ADR-0010). [3단계](?s=1&step=3#anim-1) 처럼 쓰면 같은 쪽의 재생기를 그 시나리오와 단계로 옮기고
// 재생기로 스크롤한다. 쪽을 다시 불러오지 않고 주소만 기록에 쌓아 뒤로 가기로 앞 단계 주소에 돌아온다.
// 새 탭, 새 창(가운데 단추, Ctrl, Shift, Meta)은 브라우저에 맡긴다: 새 탭은 그 주소를 새로 열며 적용한다.
// class 를 달지 않아 레슨 글의 링크 모양을 그대로 쓴다 (레슨 글 CSS 는 class 없는 요소에만 걸린다).
import type { MouseEvent, ReactNode } from "react";
import { followStepLink } from "@/components/player/step-link-dom";

export function StepLink({ href, children }: { href: string; children: ReactNode }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    void followStepLink(href, e.currentTarget);
  };
  return (
    <a href={href} data-step-link="" onClick={onClick}>
      {children}
    </a>
  );
}

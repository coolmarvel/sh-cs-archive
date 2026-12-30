"use client";

// 미리 받기를 미루는 링크. next/link 는 화면에 보이는 링크의 쪽을 모두 미리 받는데, 목차에는 링크가 수십 개라
// 레슨 한 쪽을 열 때 나가는 요청 133개 가운데 115개가 그것이었다(2026-12-30 에 잰 값, ADR-0023).
// 마우스나 손가락이 닿거나 키보드로 고를 때 받는다. 누르기까지의 짧은 사이에 받으므로 옮겨 가는 속도는 그대로다.
import Link from "next/link";
import { useState, type ComponentProps } from "react";

export function QuietLink(props: ComponentProps<typeof Link>) {
  const [near, setNear] = useState(false);
  const wake = () => setNear(true);
  return <Link {...props} prefetch={near ? null : false} onPointerEnter={wake} onFocus={wake} />;
}

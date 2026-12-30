"use client";

// 한국어 목차. 언어마다 부품을 나눠, 루트 레이아웃이 제 언어의 목차만 싣는다.
import nodes from "@/content/nav-ko.static";
import { SiteNav } from "./site-nav";

export const KoreanNav = () => <SiteNav nodes={nodes} />;

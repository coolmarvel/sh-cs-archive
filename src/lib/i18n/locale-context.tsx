"use client";

// 클라이언트 부품이 현재 언어를 읽는 통로. 언어별 루트 레이아웃이 LocaleProvider 로 감싼다.
// 함수가 든 문구 객체는 서버에서 클라이언트로 넘길 수 없으므로, 클라이언트는 언어 값만 받고 문구는 직접 가져온다.
import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale, type Localized } from "./config";
import { MESSAGES, type Messages } from "./messages";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useMessages(): Messages {
  return MESSAGES[useContext(LocaleContext)];
}

/** Localized 값에서 현재 언어 것을 고른다 */
export function useLocalized(): <T>(value: Localized<T>) => T {
  const locale = useContext(LocaleContext);
  return (value) => value[locale];
}

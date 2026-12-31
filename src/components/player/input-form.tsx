"use client";

// 직접 입력 줄 (ADR-0024): 입력칸, [적용], [무작위], 받을 수 있는 값. 읽지 못한 글은 까닭으로 바꿔 보인다.
import { useId } from "react";
import { useLocale, useMessages } from "@/lib/i18n/locale-context";
import { keepText } from "@/lib/keep-words";
import type { Field, Words } from "@/lib/player/input";

export function InputForm({
  fields,
  texts,
  whys,
  onType,
  onApply,
  onRandom,
}: {
  fields: readonly Field<unknown>[];
  /** 입력칸에 지금 적힌 글 */
  texts: readonly string[];
  /** 읽지 못한 까닭. 읽었으면 null */
  whys: readonly (Words | null)[];
  onType: (texts: readonly string[]) => void;
  /** 넣는다. 읽지 못했으면 false */
  onApply: () => boolean;
  /** 아무 값이나 골라 바로 넣는다 */
  onRandom: () => void;
}) {
  const locale = useLocale();
  const m = useMessages().player;
  const id = useId();
  return (
    <form
      className="sh-toolbar sh-toolbar--option anim__input"
      onSubmit={(event) => {
        event.preventDefault();
        // 읽혔으면 초점을 재생기로 옮긴다. 휴대폰의 자판이 닫히고, 스페이스바와 화살표가 바로 듣는다
        if (onApply()) event.currentTarget.closest("figure")?.focus({ preventScroll: true });
      }}
    >
      {fields.map((field, i) => (
        <label key={field.label.en} className="anim__field">
          <span className="anim__option-label">{field.label[locale]}</span>
          <input
            className="sh-input"
            type="text"
            inputMode={field.keys}
            autoComplete="off"
            spellCheck={false}
            value={texts[i] ?? ""}
            aria-invalid={whys[i] ? true : undefined}
            aria-describedby={`${id}-${i}`}
            onChange={(event) =>
              onType(fields.map((_, k) => (k === i ? event.target.value : texts[k])))
            }
          />
        </label>
      ))}
      <div className="anim__apply">
        <button type="submit" className="sh-btn">
          {m.apply}
        </button>
        <button type="button" className="sh-btn" onClick={onRandom}>
          {m.random}
        </button>
      </div>
      <div className="anim__notes" aria-live="polite">
        {fields.map((field, i) => (
          <p
            key={field.label.en}
            id={`${id}-${i}`}
            className={whys[i] ? "sh-field-error" : "anim__hint"}
          >
            {keepText(
              `${fields.length > 1 ? `${field.label[locale]}: ` : ""}${(whys[i] ?? field.hint)[locale]}`,
            )}
          </p>
        ))}
      </div>
    </form>
  );
}

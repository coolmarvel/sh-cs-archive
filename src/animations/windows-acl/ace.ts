// 명단의 한 줄을 icacls 가 찍는 글자 그대로 적는다. 뒤의 레슨들이 함께 쓴다.

/** 명단의 한 줄. what 은 괄호 안의 글자("RX", "WD,AD"), marks 는 폴더의 줄이 내려가는 범위("(OI)(CI)") */
export interface Ace {
  who: string;
  what: string;
  deny?: boolean;
  /** 폴더에서 물려받은 줄 */
  inherited?: boolean;
  marks?: string;
}

export const aceText = ({ who, what, deny, inherited, marks }: Ace): string =>
  `${who}:${inherited ? "(I)" : ""}${marks ?? ""}${deny ? "(DENY)" : ""}(${what})`;

export const sameAce = (a: Ace, b: Ace): boolean => aceText(a) === aceText(b);

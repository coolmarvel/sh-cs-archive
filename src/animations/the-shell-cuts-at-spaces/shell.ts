// 셸이 한 줄을 읽는 모형 (OS-026). 이 묶음의 장면이 함께 쓴다. POSIX 셸 규격의 차례 그대로 다섯 단계를 나누어 둔다:
//   typed 친 줄을 빈칸에서 끊기 -> filled ~ 와 $ 를 값으로 -> cut 값에서 온 빈칸에서 다시 끊기 -> named 별표를 이름으로 -> bare 따옴표 지우기
// 다루는 것은 보기에 나오는 만큼이다: 따옴표 셋, ~, $이름, 별표와 물음표. 진짜 bash 와 견준 결과는 docs/domain-contract.md OS-026.

/** 셸이 보는 글자 하나 */
export interface Letter {
  char: string;
  /** 따옴표나 역슬래시. 할 일을 마치면 지워진다 */
  mark?: boolean;
  /** 셸이 뜻을 두고 읽는 글자: ~, $ 와 그 이름, 별표와 물음표 */
  live?: boolean;
  /** 따옴표가 지켜서, 값에서 와도 끊기지 않고 별표도 글자로 남는다 */
  safe?: boolean;
  /** 변수의 값에서 왔다 */
  value?: boolean;
}
/** 낱말 하나. 끝까지 펴지면 인자 하나가 된다 */
export type Word = readonly Letter[];

export interface Shell {
  vars?: Readonly<Record<string, string>>;
  /** 폴더에 있는 이름들. 안쪽 폴더의 것은 "sub/d.txt" 로 적는다 */
  names?: readonly string[];
}

/** 친 줄의 글자마다 몇 번째 낱말인가. 낱말 사이의 빈칸은 null. open 은 닫히지 않은 따옴표 */
export function read(line: string): { letters: Letter[]; at: (number | null)[]; open: string } {
  const letters: Letter[] = [];
  const at: (number | null)[] = [];
  let word = -1;
  let started = false;
  let quote = "";
  const put = (text: string, more: Omit<Letter, "char"> = {}) => {
    if (!started) word++;
    started = true;
    for (const char of text) {
      letters.push({ char, ...more });
      at.push(word);
    }
  };
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const rest = line.slice(i + 1);
    const safe = quote ? { safe: true } : {};
    const name = quote !== "'" && char === "$" ? /^[A-Za-z_]\w*/.exec(rest)?.[0] : undefined;
    // 큰따옴표 안의 역슬래시는 이 글자들 앞에서만 일한다
    if (char === "\\" && (quote === "" || (quote === '"' && /^[$`"\\]/.test(rest)))) {
      put(char, { mark: true });
      if (rest) put(line[++i], { safe: true });
    } else if (quote ? char === quote : char === "'" || char === '"') {
      put(char, { mark: true });
      quote = quote ? "" : char;
    } else if (!quote && char === " ") {
      letters.push({ char });
      at.push(null);
      started = false;
    } else if (name) {
      put(char + name, { live: true, ...safe });
      i += name.length;
    } else {
      const live =
        !quote && (/[*?]/.test(char) || (char === "~" && !started && /^(\/| |$)/.test(rest)));
      put(char, live ? { live } : safe);
    }
  }
  return { letters, at, open: quote };
}

/** 1. 친 줄을 낱말로 */
export function typed(line: string): Word[] {
  const { letters, at } = read(line);
  const words: Letter[][] = [];
  letters.forEach((letter, i) => {
    const word = at[i];
    if (word !== null) (words[word] ??= []).push(letter);
  });
  return words;
}

const spread = (text: string, safe: boolean): Letter[] =>
  [...text].map((char) => ({
    char,
    value: true,
    ...(safe ? { safe } : /[*?]/.test(char) ? { live: true } : {}),
  }));

/** 2. ~ 와 $ 를 값으로. 큰따옴표 안의 $ 도 일하고 작은따옴표 안의 $ 는 글자다 */
export function filled(words: readonly Word[], { vars = {} }: Shell): Word[] {
  return words.map((word) => {
    const out: Letter[] = [];
    for (let i = 0; i < word.length; i++) {
      const { char, live, safe = false } = word[i];
      if (live && char === "~") out.push(...spread(vars.HOME ?? "", true));
      else if (live && char === "$") {
        let name = "";
        while (word[i + 1]?.live && /\w/.test(word[i + 1].char)) name += word[++i].char;
        out.push(...spread(vars[name] ?? "", safe));
      } else out.push(word[i]);
    }
    return out;
  });
}

/** 3. 따옴표 밖의 값에 든 빈칸에서 다시 끊는다. 아무것도 남지 않은 낱말은 사라진다 */
export function cut(words: readonly Word[]): Word[] {
  return words.flatMap((word) => {
    const out: Letter[][] = [[]];
    for (const letter of word) {
      if (letter.value && !letter.safe && letter.char === " ") out.push([]);
      else out[out.length - 1].push(letter);
    }
    return out.filter((part) => part.length > 0);
  });
}

const star = ({ char, live }: Letter) => !!live && /[*?]/.test(char);
/** 이름이 무늬에 걸리나. 별표와 물음표는 / 를 넘지 못하고, 맨 앞의 점에는 걸리지 않는다 */
export function fits(word: Word, name: string): boolean {
  const shown = word.filter((letter) => !letter.mark);
  const pattern = shown.map((letter, i) => {
    if (!star(letter)) return letter.char.replace(/[\\^$.*+?()[\]{}|]/, "\\$&");
    const first = i === 0 || shown[i - 1].char === "/";
    return `${first ? "(?!\\.)" : ""}[^/]${letter.char === "*" ? "*" : ""}`;
  });
  return new RegExp(`^${pattern.join("")}$`).test(name);
}

/** 4. 별표가 든 낱말을 걸리는 이름들로 바꾼다. 걸리는 이름이 없으면 그대로 둔다 */
export function named(words: readonly Word[], { names = [] }: Shell): Word[] {
  return words.flatMap((word) => {
    const hits = word.some(star) ? [...names].sort().filter((name) => fits(word, name)) : [];
    return hits.length ? hits.map((name) => spread(name, true)) : [word];
  });
}

/** 5. 따옴표를 지우면 프로그램이 받는 인자다 */
export const bare = (words: readonly Word[]): string[] =>
  words.map((word) =>
    word
      .filter((letter) => !letter.mark)
      .map((letter) => letter.char)
      .join(""),
  );

export const show = (word: Word): string => word.map((letter) => letter.char).join("");

/** 한 줄을 끝까지 읽어 얻는 인자들 */
export const args = (line: string, shell: Shell = {}): string[] =>
  bare(named(cut(filled(typed(line), shell)), shell));

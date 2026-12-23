// 순서가 중요하다: > out 2>&1 대 2>&1 > out (레슨 redirection-order-and-2-to-1).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FdKernel } from "../file-descriptors-and-open-table/model";

export interface RedirOrderState {
  mode: "file-first" | "dup-first";
  step: number;
  stepTitle: string;
  fd0: string;
  fd1: string;
  fd2: string;
  t1: "dark" | "active" | "focus" | "done" | "danger";
  t2: "dark" | "active" | "focus" | "done" | "danger";
  outContent: string;
  ttyContent: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildFileFirst(ko: boolean): Frame<RedirOrderState>[] {
  const k = new FdKernel();
  k.fork("sh", "cmd");

  const frames: Frame<RedirOrderState>[] = [
    {
      state: {
        mode: "file-first",
        step: 0,
        stepTitle: "cmd > out.txt 2>&1",
        fd0: "tty",
        fd1: "tty",
        fd2: "tty",
        t1: "dark",
        t2: "dark",
        outContent: "-",
        ttyContent: "-",
        verdict: ko ? "시작: 0, 1, 2 모두 터미널(tty)" : "Start: 0, 1, 2 all point to tty",
        verdictTone: "idle",
      },
      caption: ko
        ? "처음에는 0, 1, 2 세 칸이 모두 터미널을 가리킨다."
        : "Initially, descriptors 0, 1, and 2 all point to the terminal.",
    },
  ];

  const f = k.open("cmd", "out.txt", { trunc: true });
  if (!f.ok) throw new Error();
  k.dup2("cmd", f.fd, 1);
  k.close("cmd", f.fd);
  frames.push({
    state: {
      mode: "file-first",
      step: 1,
      stepTitle: "1) > out.txt",
      fd0: "tty",
      fd1: k.targetName("cmd", 1),
      fd2: k.targetName("cmd", 2),
      t1: "active",
      t2: "dark",
      outContent: ko ? "(준비됨)" : "(open)",
      ttyContent: "-",
      verdict: ko
        ? "왼쪽 먼저 > out.txt: 1번이 out.txt 로 변경"
        : "Left first > out.txt: fd 1 moves to out.txt",
      verdictTone: "active",
    },
    caption: ko
      ? "왼쪽부터 처리해 > out.txt 가 1번을 out.txt 로 바꾼다."
      : "Processed left to right, > out.txt first switches fd 1 to out.txt.",
  });

  k.dup2("cmd", 1, 2);
  frames.push({
    state: {
      mode: "file-first",
      step: 2,
      stepTitle: "2) 2>&1 (dup2(1, 2))",
      fd0: "tty",
      fd1: k.targetName("cmd", 1),
      fd2: k.targetName("cmd", 2),
      t1: "active",
      t2: "focus",
      outContent: ko ? "1, 2 모두 연결" : "1 & 2 -> file",
      ttyContent: "-",
      verdict: ko
        ? "2>&1 때 1번이 이미 out.txt -> 2번도 out.txt 복사!"
        : "2>&1 copies fd 1's current target: out.txt!",
      verdictTone: "focus",
    },
    caption: ko
      ? "이어서 2>&1(dup2(1, 2)) 이 실행될 때 1번이 이미 out.txt 라 2번도 같다."
      : "Next, 2>&1 (dup2(1, 2)) copies what fd 1 holds now, so fd 2 also points to out.txt.",
  });

  k.write("cmd", 1, "OUT, ");
  k.write("cmd", 2, "ERR");
  const outRes = k.files.get("out.txt") ?? "";
  frames.push({
    state: {
      mode: "file-first",
      step: 3,
      stepTitle: "write(1, OUT) + write(2, ERR)",
      fd0: "tty",
      fd1: "out.txt",
      fd2: "out.txt",
      t1: "done",
      t2: "done",
      outContent: outRes,
      ttyContent: k.ttyOut.length ? k.ttyOut.join(", ") : ko ? "(비었음)" : "(empty)",
      verdict: ko
        ? "결과: OUT, ERR 모두 out.txt, 터미널 비어 있음"
        : "Result: both OUT & ERR in out.txt; tty empty",
      verdictTone: "done",
    },
    caption: ko
      ? "결국 표준 출력과 표준 오류 모두 out.txt 로 들어가고 터미널은 비어 있다."
      : "Both stdout (OUT) and stderr (ERR) land in out.txt, leaving the terminal empty.",
  });

  return frames;
}

function buildDupFirst(ko: boolean): Frame<RedirOrderState>[] {
  const k = new FdKernel();
  k.fork("sh", "cmd");

  const frames: Frame<RedirOrderState>[] = [
    {
      state: {
        mode: "dup-first",
        step: 0,
        stepTitle: "cmd 2>&1 > out.txt",
        fd0: "tty",
        fd1: "tty",
        fd2: "tty",
        t1: "dark",
        t2: "dark",
        outContent: "-",
        ttyContent: "-",
        verdict: ko ? "시작: 0, 1, 2 모두 터미널(tty)" : "Start: 0, 1, 2 all point to tty",
        verdictTone: "idle",
      },
      caption: ko
        ? "같은 조각이지만 순서를 뒤집어 2>&1 을 먼저 적었다."
        : "The same two redirections, now with 2>&1 written first.",
    },
  ];

  k.dup2("cmd", 1, 2);
  frames.push({
    state: {
      mode: "dup-first",
      step: 1,
      stepTitle: "1) 2>&1 (dup2(1, 2))",
      fd0: "tty",
      fd1: k.targetName("cmd", 1),
      fd2: k.targetName("cmd", 2),
      t1: "dark",
      t2: "focus",
      outContent: "-",
      ttyContent: ko ? "2번 = 아직 tty" : "fd 2 still tty",
      verdict: ko
        ? "1번이 아직 tty 일 때 2>&1 -> 2번은 tty 그대로!"
        : "fd 1 is still tty -> 2>&1 copies tty!",
      verdictTone: "focus",
    },
    caption: ko
      ? "2>&1 때 1번이 아직 터미널이라 2번은 터미널을 그대로 베낀다."
      : "When 2>&1 runs first, fd 1 still points to tty, so fd 2 copies tty.",
  });

  const f = k.open("cmd", "out.txt", { trunc: true });
  if (!f.ok) throw new Error();
  k.dup2("cmd", f.fd, 1);
  k.close("cmd", f.fd);
  frames.push({
    state: {
      mode: "dup-first",
      step: 2,
      stepTitle: "2) > out.txt",
      fd0: "tty",
      fd1: k.targetName("cmd", 1),
      fd2: k.targetName("cmd", 2),
      t1: "active",
      t2: "danger",
      outContent: ko ? "1번만 연결" : "only fd 1",
      ttyContent: ko ? "2번 잔류!" : "fd 2 stays!",
      verdict: ko
        ? "> out.txt 는 1번만 바꿈, 2번은 따라가지 않음!"
        : "> out.txt moves fd 1; fd 2 does NOT follow!",
      verdictTone: "danger",
    },
    caption: ko
      ? "그다음 > out.txt 가 1번만 파일로 바꾸며 2번은 1번을 따라가지 않는다."
      : "Next, > out.txt moves only fd 1 to out.txt; fd 2 does not follow fd 1.",
  });

  k.write("cmd", 1, "OUT");
  k.write("cmd", 2, "ERR");
  frames.push({
    state: {
      mode: "dup-first",
      step: 3,
      stepTitle: "write(1, OUT) + write(2, ERR)",
      fd0: "tty",
      fd1: "out.txt",
      fd2: "tty",
      t1: "active",
      t2: "danger",
      outContent: k.files.get("out.txt") ?? "",
      ttyContent: k.ttyOut.join(", "),
      verdict: ko
        ? "결과: OUT 만 out.txt, ERR 는 여전히 터미널 출력!"
        : "Only OUT in out.txt; ERR stays on tty!",
      verdictTone: "danger",
    },
    caption: ko
      ? "그래서 OUT 만 파일에 적히고 ERR 는 여전히 터미널에 찍힌다."
      : "Only OUT goes into out.txt while ERR still prints on the terminal.",
  });

  return frames;
}

export function scenarios(locale: Locale): Scenario<RedirOrderState>[] {
  return [
    { label: "> out.txt 2>&1", frames: buildFileFirst(locale === "ko") },
    { label: "2>&1 > out.txt", frames: buildDupFirst(locale === "ko") },
  ];
}

export function describe(s: RedirOrderState): string {
  return `${s.mode} step=${s.step} 1=${s.fd1} 2=${s.fd2} out=${s.outContent} tty=${s.ttyContent}`;
}

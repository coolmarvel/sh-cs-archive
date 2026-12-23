// 리다이렉션: 셸이 실행 전에 fd 표를 고치는 법 (레슨 shell-redirection-and-dup2).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FdKernel } from "../file-descriptors-and-open-table/model";

export interface ShellRedirState {
  mode: "three-steps" | "pre-exec-traps";
  step: number;
  // three-steps fields
  actionTitle: string;
  childSlots: readonly {
    fd: string;
    target: string;
    tone: "idle" | "active" | "done" | "focus" | "dark" | "ghost";
  }[];
  shellNote: string;
  outText: string;
  // pre-exec-traps fields
  cmdLine: string;
  shellStep: string;
  cmdStep: string;
  outcome: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildThreeSteps(ko: boolean): Frame<ShellRedirState>[] {
  const k = new FdKernel();
  k.fork("sh", "cmd");

  const emptyTrap = { cmdLine: "", shellStep: "", cmdStep: "", outcome: "" };
  const frames: Frame<ShellRedirState>[] = [
    {
      state: {
        mode: "three-steps",
        step: 0,
        actionTitle: "fork() -> child",
        childSlots: [
          { fd: "0", target: "tty", tone: "dark" },
          { fd: "1", target: "tty", tone: "dark" },
          { fd: "2", target: "tty", tone: "dark" },
          { fd: "3", target: "-", tone: "ghost" },
        ],
        shellNote: "sh: 0,1,2=tty",
        outText: ko ? "(아직 안 열림)" : "(not open)",
        ...emptyTrap,
        verdict: ko
          ? "fork 직후: 자식이 0, 1, 2(tty) 물려받음"
          : "After fork: child inherits 0, 1, 2 -> tty",
        verdictTone: "idle",
      },
      caption: ko
        ? "셸은 명령을 실행할 자식을 fork 해 0, 1, 2(터미널) 표를 물려준다."
        : "The shell forks a child that inherits 0, 1, and 2 pointing to the terminal.",
    },
  ];

  const opened = k.open("cmd", "out.txt", { trunc: true });
  if (!opened.ok) throw new Error();
  frames.push({
    state: {
      mode: "three-steps",
      step: 1,
      actionTitle: `open("out.txt", O_TRUNC) -> ${opened.fd}`,
      childSlots: [
        { fd: "0", target: "tty", tone: "dark" },
        { fd: "1", target: "tty", tone: "dark" },
        { fd: "2", target: "tty", tone: "dark" },
        { fd: "3", target: "out.txt", tone: "active" },
      ],
      shellNote: "sh: 0,1,2=tty",
      outText: ko ? "크기 0 으로 생성" : "truncated 0 B",
      ...emptyTrap,
      verdict: ko
        ? "open 이 가장 작은 빈 번호 3 에 out.txt 를 연다"
        : "open() places out.txt in lowest free fd 3",
      verdictTone: "active",
    },
    caption: ko
      ? "자식이 out.txt 를 쓰기(O_TRUNC)로 열면 가장 작은 빈 번호 3 을 받는다."
      : "Opening out.txt with O_TRUNC truncates it to 0 bytes and assigns lowest free fd 3.",
  });

  k.dup2("cmd", 3, 1);
  frames.push({
    state: {
      mode: "three-steps",
      step: 2,
      actionTitle: "dup2(3, 1)",
      childSlots: [
        { fd: "0", target: "tty", tone: "dark" },
        { fd: "1", target: k.targetName("cmd", 1), tone: "focus" },
        { fd: "2", target: "tty", tone: "dark" },
        { fd: "3", target: "out.txt", tone: "active" },
      ],
      shellNote: "sh: 0,1,2=tty",
      outText: ko ? "1번 -> out.txt" : "fd 1 -> out.txt",
      ...emptyTrap,
      verdict: ko
        ? "dup2(3, 1): 기존 1번(tty) 닫고 out.txt 참조 복사"
        : "dup2(3, 1): closes tty on 1, copies out.txt",
      verdictTone: "focus",
    },
    caption: ko
      ? "dup2(3, 1) 이 1번의 기존 터미널을 닫고 3번과 같은 out.txt 로 바꾼다."
      : "dup2(3, 1) closes the terminal on fd 1 and points fd 1 at out.txt.",
  });

  k.close("cmd", 3);
  frames.push({
    state: {
      mode: "three-steps",
      step: 3,
      actionTitle: "close(3)",
      childSlots: [
        { fd: "0", target: "tty", tone: "dark" },
        { fd: "1", target: "out.txt", tone: "focus" },
        { fd: "2", target: "tty", tone: "dark" },
        { fd: "3", target: "-", tone: "ghost" },
      ],
      shellNote: "sh: 0,1,2=tty",
      outText: ko ? "임시 3번 정리" : "temp fd 3 closed",
      ...emptyTrap,
      verdict: ko
        ? "close(3) 으로 다 쓴 임시 번호 3 을 정리"
        : "close(3) cleans up the temporary slot 3",
      verdictTone: "violet",
    },
    caption: ko
      ? "임시로 열었던 3번을 닫아 1번만 out.txt 를 가리키게 정리한다."
      : "Closing temporary fd 3 leaves only fd 1 pointing to out.txt.",
  });

  k.write("cmd", 1, "hello");
  frames.push({
    state: {
      mode: "three-steps",
      step: 4,
      actionTitle: "execve(cmd) -> write(1)",
      childSlots: [
        { fd: "0", target: "tty", tone: "dark" },
        { fd: "1", target: "out.txt", tone: "done" },
        { fd: "2", target: "tty", tone: "dark" },
        { fd: "3", target: "-", tone: "ghost" },
      ],
      shellNote: "sh: 0,1,2=tty",
      outText: `out.txt: "${k.files.get("out.txt")}"`,
      ...emptyTrap,
      verdict: ko
        ? "cmd 는 모른 채 1번에 쓰기 -> 셸 표는 그대로 유지"
        : "cmd writes fd 1; parent shell untouched",
      verdictTone: "done",
    },
    caption: ko
      ? "execve 뒤 cmd 는 1번에 쓸 뿐이고, 부모 셸의 fd 표는 처음 그대로다."
      : "After execve, cmd just writes to fd 1 while the parent shell's own table never changed.",
  });

  return frames;
}

function buildPreExecTraps(ko: boolean): Frame<ShellRedirState>[] {
  const empty3 = { actionTitle: "", childSlots: [] as const, shellNote: "", outText: "" };
  return [
    {
      state: {
        mode: "pre-exec-traps",
        step: 0,
        ...empty3,
        cmdLine: "sort f > f",
        shellStep: ko ? "1. > f (O_TRUNC)" : "1. > f (O_TRUNC)",
        cmdStep: ko ? "2. 그다음 sort 실행" : "2. then exec sort",
        outcome: ko ? "f = 0바이트 (빈 파일!)" : "f = 0 bytes (empty!)",
        verdict: ko
          ? "sort 실행 전에 셸이 f 를 0B 로 비워 버림!"
          : "Shell truncates f to 0 B BEFORE sort runs!",
        verdictTone: "danger",
      },
      caption: ko
        ? "sort f > f 는 셸이 > f 를 먼저 처리해 f 를 비운 뒤 sort 를 실행한다."
        : "In sort f > f, the shell handles > f first, truncating f to 0 bytes before sort even starts.",
    },
    {
      state: {
        mode: "pre-exec-traps",
        step: 1,
        ...empty3,
        cmdLine: "sort -o f f",
        shellStep: ko ? "셸 리다이렉션 없음" : "no > redirection",
        cmdStep: ko ? "sort 가 읽고 나서 씀" : "reads then writes",
        outcome: "a, b, c (OK)",
        verdict: ko
          ? "sort -o f f 나 임시 파일 + mv 로 안전하게 저장"
          : "Use sort -o f f or temp file + mv safely",
        verdictTone: "done",
      },
      caption: ko
        ? "sort -o f f 처럼 명령에 출력을 맡기거나 임시 파일 뒤 mv 로 바꾼다."
        : "Let sort manage the output with -o f, or write to a temporary file and mv it over.",
    },
    {
      state: {
        mode: "pre-exec-traps",
        step: 2,
        ...empty3,
        cmdLine: "sudo echo x > /root/f",
        shellStep: ko ? "1. 일반 셸이 open" : "1. user shell open",
        cmdStep: ko ? "2. sudo 미실행" : "2. sudo never runs",
        outcome: "Permission denied",
        verdict: ko
          ? "> /root/f 는 sudo 가 아니라 일반 셸이 열어 거부됨!"
          : "User shell opens /root/f before sudo -> EACCES!",
        verdictTone: "danger",
      },
      caption: ko
        ? "리다이렉션은 일반 사용자 셸이 먼저 하므로 sudo 는 실행조차 안 된다."
        : "Your unprivileged shell tries to open /root/f before running sudo, failing with Permission denied.",
    },
    {
      state: {
        mode: "pre-exec-traps",
        step: 3,
        ...empty3,
        cmdLine: "echo x | sudo tee /root/f",
        shellStep: ko ? "파이프로 데이터 전달" : "pipe sends data",
        cmdStep: ko ? "root tee 가 열기" : "root tee opens it",
        outcome: ko ? "성공 (root 열기)" : "OK (root open)",
        verdict: ko
          ? "sudo tee 나 sudo sh -c 로 root 가 파일을 열게 함"
          : "Use sudo tee or sudo sh -c so root opens it",
        verdictTone: "done",
      },
      caption: ko
        ? "echo x | sudo tee /root/f 처럼 root 로 도는 프로세스가 파일을 열게 한다."
        : "Piping into sudo tee (or running sudo sh -c) ensures a root process opens the file.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<ShellRedirState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "> out.txt 세 걸음" : "> out.txt 3 steps", frames: buildThreeSteps(ko) },
    { label: ko ? "실행 전 함정 둘" : "Pre-exec traps", frames: buildPreExecTraps(ko) },
  ];
}

export function describe(s: ShellRedirState): string {
  if (s.mode === "three-steps") {
    return `3steps step=${s.step} act=${s.actionTitle} out=${s.outText}`;
  }
  return `traps step=${s.step} cmd=${s.cmdLine} res=${s.outcome}`;
}

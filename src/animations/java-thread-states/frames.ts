// 자바 Thread.State 와 OS 상태 비교 프레임 (OS-001).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type JavaThreadState =
  | { mode: "map"; step: "new" | "runnable" | "blocked" | "waiting" | "terminated" }
  | { mode: "io-trap"; step: "call" | "os-sleep" | "jvm-state" | "lesson" };

export function describe(s: JavaThreadState): string {
  return `${s.mode}:${s.step}`;
}

export function scenarios(locale: Locale): readonly Scenario<JavaThreadState>[] {
  const ko = locale === "ko";

  const map: readonly Frame<JavaThreadState>[] = [
    {
      state: { mode: "map", step: "new" },
      caption: ko
        ? "start() 를 부르기 전 스레드는 NEW 로 OS 의 New 와 닮았다."
        : "Before start(), a thread is NEW, similar to OS New.",
    },
    {
      state: { mode: "map", step: "runnable" },
      caption: ko
        ? "RUNNABLE 은 OS 의 Ready 와 Running 을 하나로 합친 상태다."
        : "RUNNABLE merges both OS Ready and OS Running into one state.",
    },
    {
      state: { mode: "map", step: "blocked" },
      caption: ko
        ? "synchronized 모니터 잠금을 기다리면 BLOCKED 가 된다."
        : "Waiting to acquire a synchronized monitor lock puts it in BLOCKED.",
    },
    {
      state: { mode: "map", step: "waiting" },
      caption: ko
        ? "wait() 나 join() 은 WAITING, 시한이 있으면 TIMED_WAITING 이다."
        : "wait()/join() enter WAITING; sleep(ms) or timed waits enter TIMED_WAITING.",
    },
    {
      state: { mode: "map", step: "terminated" },
      caption: ko
        ? "run() 이 끝나면 TERMINATED 가 되어 다시 시작할 수 없다."
        : "Once run() exits, the thread becomes TERMINATED.",
    },
  ];

  const ioTrap: readonly Frame<JavaThreadState>[] = [
    {
      state: { mode: "io-trap", step: "call" },
      caption: ko
        ? "자바 스레드가 소켓에서 input.read() 를 불러 패킷을 기다린다."
        : "A Java thread calls socket input.read() and waits for network bytes.",
    },
    {
      state: { mode: "io-trap", step: "os-sleep" },
      caption: ko
        ? "OS 커널은 데이터가 올 때까지 이 OS 스레드를 Waiting 으로 재운다."
        : "The OS kernel puts the underlying OS thread into Waiting/Sleeping.",
    },
    {
      state: { mode: "io-trap", step: "jvm-state" },
      caption: ko
        ? "그런데 자바 getState() 와 jstack 은 여전히 RUNNABLE 로 찍는다."
        : "Yet Java's getState() and jstack still report RUNNABLE.",
    },
    {
      state: { mode: "io-trap", step: "lesson" },
      caption: ko
        ? "Thread.State 는 JVM 상태일 뿐 OS 스레드 상태를 그대로 비추지 않는다."
        : "Thread.State reflects JVM state only, never raw OS thread state.",
    },
  ];

  return [
    {
      label: ko ? "자바 6상태 대응" : "Java 6 states",
      frames: map,
    },
    {
      label: ko ? "소켓 I/O 함정" : "Socket I/O trap",
      frames: ioTrap,
    },
  ];
}

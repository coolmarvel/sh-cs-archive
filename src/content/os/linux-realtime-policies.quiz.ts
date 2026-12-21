// 리눅스 실시간 정책: FIFO 와 RR 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_REALTIME_POLICIES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "CPU 하나에서 SCHED_FIFO 우선순위 10 인 X 와 Y 가 준비되어 있고, 먼저 돈 X 는 막히지 않는 루프입니다. Y 는 언제 도나?",
      en: "On one CPU, X and Y are ready under SCHED_FIFO at priority 10, and X, which ran first, is a loop that never blocks. When does Y run?",
    },
    choices: [
      { ko: "100 ms 마다 X 와 번갈아 돈다", en: "It alternates with X every 100 ms" },
      {
        ko: "X 가 막히거나 sched_yield 를 부르거나 끝날 때까지 돌지 못한다",
        en: "Not until X blocks, calls sched_yield or exits",
      },
      { ko: "X 와 CPU 를 반씩 나눈다", en: "It shares the CPU half and half with X" },
      {
        ko: "1 초마다 fair 서버가 주는 50 ms 동안 돈다",
        en: "It runs during the 50 ms the fair server gives every second",
      },
    ],
    answer: 1,
    explanation: {
      ko: "FIFO 에는 시간 조각이 없어, 같은 우선순위끼리 나누지 않는다. 번갈아 도는 것은 RR 이다. 더 높은 스레드가 X 를 밀어내도 X 는 줄 맨 앞에 남아, 높은 쪽이 막히면 X 가 다시 돈다. fair 서버의 50 ms 는 보통 태스크 몫이라 Y 가 아니라 보통 태스크가 받는다. 실험에서도 FIFO 둘은 1 초 내내 X 만 돌았다.",
      en: "FIFO has no time slice, so equal priorities do not share. Alternating is what RR does. If a higher thread preempts X, X stays at the head of the list and resumes when the higher thread blocks. The fair server's 50 ms is for normal tasks, so it goes to them, not to Y. In the experiment, two FIFO loops ran X only for the whole second.",
    },
  },
  {
    prompt: {
      ko: "퀀텀이 100 ms 인 SCHED_RR 스레드가 50 ms 를 돈 뒤 더 높은 우선순위 스레드에 밀렸습니다. 높은 쪽이 다시 막혀 이 스레드가 돌아오면?",
      en: "A SCHED_RR thread with a 100 ms quantum is preempted by a higher-priority thread after running 50 ms. When the higher one blocks again and this thread comes back, what happens?",
    },
    choices: [
      { ko: "새 퀀텀 100 ms 를 받는다", en: "It gets a fresh 100 ms quantum" },
      {
        ko: "같은 우선순위 줄 끝으로 가서 기다린다",
        en: "It goes to the end of its priority's list and waits",
      },
      { ko: "FIFO 로 바뀌어 끝까지 돈다", en: "It turns into FIFO and runs to the end" },
      {
        ko: "남은 50 ms 만 마저 돌고 줄 끝으로 간다",
        en: "It runs only the 50 ms left, then goes to the end of the list",
      },
    ],
    answer: 3,
    explanation: {
      ko: "sched(7) 은 밀렸다 돌아온 RR 이 남은 퀀텀을 마저 쓴다고 적는다. 밀린 동안에도 제 줄 맨 앞에 남아 있어서 높은 쪽이 막히자마자 이어 돈다. 장면의 둘째 시나리오 7단계가 이 모습이다.",
      en: "sched(7) says an RR thread that was preempted and resumes completes the unexpired portion of its quantum. While preempted it stays at the head of its list, so it carries on as soon as the higher one blocks. Step 7 of the second scenario shows this.",
    },
  },
  {
    prompt: {
      ko: "리눅스 6.18 에서 CPU 하나에 막히지 않는 SCHED_FIFO 루프와 보통 루프를 함께 돌렸습니다. 보통 루프가 받는 몫과 그 까닭은?",
      en: "On Linux 6.18, a SCHED_FIFO loop that never blocks and a normal loop share one CPU. What share does the normal loop get, and why?",
    },
    choices: [
      {
        ko: "약 5%. fair 서버가 1000 ms 마다 50 ms 동안 보통 태스크를 돌린다",
        en: "About 5%: the fair server runs normal tasks for 50 ms of every 1000 ms",
      },
      {
        ko: "0%. 실시간 태스크가 있으면 보통 태스크는 전혀 돌지 않는다",
        en: "0%: normal tasks never run while a real-time task exists",
      },
      { ko: "약 50%. 두 루프가 반씩 나눈다", en: "About 50%: the two loops split it evenly" },
      {
        ko: "약 25%. nice 0 의 무게만큼 받는다",
        en: "About 25%: as much as the weight of nice 0 gives",
      },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스 6.12 부터 CPU 마다 fair 서버가 1000 ms 마다 50 ms 를 받아, 보통 태스크가 굶으면 주기의 끝에 돌린다. sched(7) 의 sched_rt_runtime_us 950000 과 같은 95 대 5 다. 이 PC 에서는 세 번 모두 보통 루프가 4.7 ~ 4.9% 를 받았다.",
      en: "Since Linux 6.12 each CPU's fair server gets 50 ms of every 1000 ms and, when normal tasks are starving, runs them at the end of the period. That is the same 95 to 5 as sched(7)'s sched_rt_runtime_us of 950000. On this PC the normal loop got 4.7 to 4.9% in all three runs.",
    },
  },
  {
    prompt: {
      ko: "uid 0 으로 도는 컨테이너에 CAP_SYS_NICE 능력이 없습니다. 이 안에서 chrt -f 10 명령 을 실행하면?",
      en: "A container runs as uid 0 but lacks the CAP_SYS_NICE capability. What happens when chrt -f 10 command runs inside it?",
    },
    choices: [
      {
        ko: "uid 0 이라 SCHED_FIFO 10 으로 돈다",
        en: "It runs under SCHED_FIFO 10 because the user is uid 0",
      },
      { ko: "SCHED_RR 10 으로 바뀌어 돈다", en: "It falls back to SCHED_RR 10" },
      {
        ko: "Operation not permitted 로 실패한다",
        en: "It fails with Operation not permitted",
      },
      {
        ko: "우선순위 1 로 낮춰 SCHED_FIFO 로 돈다",
        en: "It runs under SCHED_FIFO at a lowered priority of 1",
      },
    ],
    answer: 2,
    explanation: {
      ko: "실시간 정책으로 올리려면 CAP_SYS_NICE 나, 요청한 우선순위(10) 이상인 RLIMIT_RTPRIO 소프트 한도가 있어야 한다. 이 컨테이너는 한도가 0 이었다. 실험에서 이 컨테이너는 'failed to set pid 0's policy: Operation not permitted' 를 냈고, 보통 정책끼리 바꾸는 chrt -b 0 과 chrt -i 0 만 됐다.",
      en: 'Raising a thread to a real-time policy needs CAP_SYS_NICE or an RLIMIT_RTPRIO soft limit of at least the requested priority (10); in this container the limit was 0. In the experiment this container printed "failed to set pid 0\'s policy: Operation not permitted", and only chrt -b 0 and chrt -i 0, which switch between normal policies, worked.',
    },
  },
];

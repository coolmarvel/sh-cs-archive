// 세마포어와 생산자 소비자 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SEMAPHORE_PRODUCER_CONSUMER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "허가 1개로 만든 Semaphore 를 잠금처럼 쓰던 코드가 예외 경로에서 acquire 없이 release 를 두 번 더 불렀다. 그 뒤 availablePermits 는?",
      en: "Code that uses new Semaphore(1) as a lock calls release() twice more on an error path, without acquire(). What does availablePermits() return afterwards?",
    },
    choices: [
      {
        ko: "1. 허가 수는 처음 값을 넘을 수 없다",
        en: "1, because the count cannot go above its initial value",
      },
      {
        ko: "0. 주인이 아닌 release 는 무시되고 허가 하나가 사라진다",
        en: "0, because a release by a non-owner is ignored and a permit is lost",
      },
      {
        ko: "3. release 는 부를 때마다 허가를 하나씩 더한다",
        en: "3, because every release() adds a permit",
      },
      {
        ko: "IllegalMonitorStateException 이 나서 값을 읽을 수 없다",
        en: "None: an IllegalMonitorStateException is thrown first",
      },
    ],
    answer: 2,
    explanation: {
      ko: "세마포어에는 주인이라는 개념이 없고, 문서도 release 하는 스레드가 그 허가를 acquire 했어야 한다는 조건이 없다고 적는다. 실험에서도 허가 1개짜리에 release 를 두 번 더 부르자 3개가 되었고 예외는 없었다. 이제 두 스레드가 함께 들어올 수 있다. 쥐지 않은 스레드의 unlock 에 예외를 던지는 것은 ReentrantLock 이다.",
      en: "Semaphores have no notion of ownership, and the documentation says there is no requirement that a thread that releases a permit must have acquired it. In the lab, two extra release() calls on a one-permit semaphore left 3 permits and no exception. Now two threads can be inside together. It is ReentrantLock that throws when a thread that does not hold it calls unlock().",
    },
  },
  {
    prompt: {
      ko: "세마포어 셋으로 만든 유한 버퍼에서 put 과 take 전체를 mutex 로 감쌌다. 빈 버퍼에서 소비자가 먼저 돌자 프로그램이 멈췄다. 맞는 설명은?",
      en: "In a bounded buffer built from three semaphores, all of put() and take() is wrapped in the mutex. The consumer runs first on the empty buffer, and the program stops. Which description is right?",
    },
    choices: [
      {
        ko: "소비자가 mutex 를 쥔 채 full 에서 잠들어 생산자가 mutex 를 얻지 못한다. jcmd 덤프는 교착 상태를 보고하지 않는다",
        en: "The consumer sleeps on full while holding the mutex, so the producer cannot get the mutex. A jcmd dump does not report a deadlock",
      },
      {
        ko: "소비자가 mutex 를 쥔 채 full 에서 잠들고, jcmd 덤프 끝에 Found one Java-level deadlock 이 찍힌다",
        en: "The consumer sleeps on full while holding the mutex, and the jcmd dump ends with Found one Java-level deadlock",
      },
      {
        ko: "full 의 초깃값 0 이 잘못이다. 1 로 두면 같은 순서로도 멈추지 않는다",
        en: "The initial value 0 of full is the mistake. With 1, the same order never stops",
      },
      {
        ko: "생산자가 버퍼를 넘치게 채워 ArrayDeque 가 망가졌다",
        en: "The producer overfilled the buffer and broke the ArrayDeque",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 그림 31.11 의 교착 상태다. 소비자는 생산자의 full 의 release 를, 생산자는 소비자의 mutex 의 release 를 기다린다. 실험에서 세 번 모두 값 0개에서 멈췄고, 덤프에 Found one 은 없었으며 findDeadlockedThreads 도 null 이었다. 세마포어에는 주인이 없어 누가 무엇을 쥐었는지 화살표를 그릴 수 없기 때문이다. 고치려면 mutex 가 버퍼를 고치는 줄만 감싸게 한다. full 을 1 로 두면 빈 버퍼에서 꺼내게 될 뿐이다.",
      en: "This is the deadlock of OSTEP Figure 31.11. The consumer waits for the producer's release of full, and the producer waits for the consumer's release of the mutex. In the lab all three runs stopped after 0 values, the dump had no Found one line, and findDeadlockedThreads() returned null: a semaphore has no owner, so no arrow from holder to waiter can be drawn. The fix is to let the mutex cover only the line that changes the buffer. Starting full at 1 would only let a consumer take from an empty buffer.",
    },
  },
  {
    prompt: {
      ko: "모니터 버퍼의 take 가 큐가 비었는지 if 로 한 번 보고 비었으면 wait 한 뒤, 이어서 q.remove 를 부른다. 생산자 하나, 소비자 둘로 돌리니 notifyAll 을 써도 가끔 NoSuchElementException 이 난다. 까닭은?",
      en: "A monitor buffer's take() runs if (q.isEmpty()) wait(); and then q.remove(). With one producer and two consumers it sometimes throws NoSuchElementException, even with notifyAll(). Why?",
    },
    choices: [
      {
        ko: "notifyAll 은 가짜 깨어남을 일으키므로 notify 로 바꾸면 사라진다",
        en: "notifyAll() causes spurious wakeups, so switching to notify() makes it go away",
      },
      {
        ko: "wait 가 모니터를 놓지 않아 생산자가 값을 넣지 못한다",
        en: "wait() does not release the monitor, so the producer cannot put a value",
      },
      {
        ko: "ArrayDeque 의 remove 는 여러 스레드에서 부르면 늘 이 예외를 던진다",
        en: "ArrayDeque.remove() always throws this exception when called from several threads",
      },
      {
        ko: "깨어난 소비자가 모니터를 다시 얻기 전에 다른 소비자가 값을 가져갈 수 있는데, if 는 조건을 다시 보지 않는다",
        en: "Before a woken consumer gets the monitor back, another consumer can take the value, and if does not check the condition again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "OSTEP 그림 30.9 의 상황이다. 신호는 상태가 바뀌었다는 힌트일 뿐이고, 깨어난 스레드가 달릴 때 그 상태가 그대로라는 보장은 없다(Mesa 의미론). 게다가 자바는 가짜 깨어남도 허용한다. 그래서 늘 while 로 다시 확인한다. 실험에서 if 판은 notifyAll 로도 notify 로도 5번 모두 수천 개 안에서 이 예외를 냈고, while 판은 5번 모두 끝났다.",
      en: "This is OSTEP Figure 30.9. A signal is only a hint that the state changed, with no guarantee that the state still holds when the woken thread runs (Mesa semantics), and Java also permits spurious wakeups. So always check again with while. In the lab the if version threw this within a few thousand values in all 5 runs with both notifyAll() and notify(), and the while version finished all 5.",
    },
  },
  {
    prompt: {
      ko: "while 로 기다리는 한 칸짜리 모니터 버퍼를 생산자 하나, 소비자 둘이 쓰는데, notify 로 깨우면 세 스레드가 모두 WAITING 으로 멈춘다. 연산마다 스레드를 하나씩만 깨우면서 고치는 방법은?",
      en: "A one-slot monitor buffer that waits in while is used by one producer and two consumers, and with notify() all three threads stop in WAITING. How do you fix it while still waking only one thread per operation?",
    },
    choices: [
      {
        ko: "while 을 if 로 바꿔 깨어난 스레드가 곧바로 진행하게 한다",
        en: "Change while to if so that a woken thread goes ahead at once",
      },
      {
        ko: "ReentrantLock 하나에 Condition 둘, notFull 과 notEmpty 를 두고 소비자는 notFull 에, 생산자는 notEmpty 에 signal 한다",
        en: "Use one ReentrantLock with two Conditions, notFull and notEmpty; consumers signal notFull and producers signal notEmpty",
      },
      {
        ko: "버퍼를 한 칸에서 두 칸으로 늘린다. 그러면 스레드 수와 상관없이 멈추지 않는다",
        en: "Grow the buffer from one slot to two. Then it never stops, whatever the number of threads",
      },
      {
        ko: "공정한 ReentrantLock 으로 바꾼다. 공정한 잠금은 기다린 순서대로 깨운다",
        en: "Switch to a fair ReentrantLock, which wakes threads in the order they waited",
      },
    ],
    answer: 1,
    explanation: {
      ko: "모니터에는 대기 집합이 하나뿐이라 소비자가 부른 notify 가 다른 소비자를 깨울 수 있다. Condition 을 둘 두면 생산자와 소비자가 다른 대기열에서 자므로 signal 하나로 맞는 쪽만 깨운다. ArrayBlockingQueue 가 이 구조이고, 실험에서도 이 판은 5번 모두 끝났다. 두 칸으로 늘리면 생산자 1 소비자 2 는 괜찮았지만 생산자 3 소비자 3 은 10번 모두 멈췄다. notifyAll 도 고치는 방법이지만 연산마다 모두 깨운다.",
      en: "A monitor has one wait set, so the notify() a consumer calls can wake another consumer. With two Conditions, producers and consumers sleep in different queues and one signal() wakes only the right side. ArrayBlockingQueue is built this way, and in the lab this version finished all 5 runs. Two slots helped with 1 producer and 2 consumers, but with 3 and 3 all 10 runs stopped. notifyAll() also fixes it, but wakes everyone every time.",
    },
  },
  {
    prompt: {
      ko: "스레드 W 가 lock 으로 synchronized 한 블록 안에서 lock.wait 를 부르고 잠들어 있다. 다른 스레드가 같은 lock 의 synchronized 블록 안에서 lock.notifyAll 을 부르고 아직 블록을 나가지 않았다. 이때 W 의 Thread.State 는?",
      en: "Thread W is in lock.wait() inside synchronized (lock). Another thread calls lock.notifyAll() inside synchronized (lock) and has not left the block yet. What is W's Thread.State at this point?",
    },
    choices: [
      {
        ko: "RUNNABLE. 깨어났으므로 바로 다음 줄을 실행한다",
        en: "RUNNABLE: it is awake, so it runs the next line right away",
      },
      {
        ko: "WAITING. 알린 스레드가 블록을 나갈 때까지 대기 집합에 남는다",
        en: "WAITING: it stays in the wait set until the notifier leaves the block",
      },
      {
        ko: "BLOCKED. 대기 집합에서는 나왔지만 모니터를 다시 얻으려고 기다린다",
        en: "BLOCKED: it has left the wait set but waits to get the monitor back",
      },
      {
        ko: "TIMED_WAITING. notifyAll 은 깨운 스레드에 시간 제한을 건다",
        en: "TIMED_WAITING: notifyAll() puts a time limit on the threads it wakes",
      },
    ],
    answer: 2,
    explanation: {
      ko: "notifyAll 은 대기 집합의 스레드를 모두 꺼내지만, 깨어난 스레드는 알린 스레드가 잠금을 놓을 때까지 나아갈 수 없다. Thread.State 문서의 BLOCKED 에도 wait 를 부른 뒤 synchronized 에 다시 들어가려고 기다리는 경우가 들어 있다. 실험에서도 wait 안에서는 WAITING, notifyAll 직후에는 BLOCKED 였다. ReentrantLock 의 Condition 은 다르다. signal 을 받고 잠금을 기다리는 동안에도 WAITING 이었다.",
      en: "notifyAll() takes every thread out of the wait set, but a woken thread cannot proceed until the notifier releases the lock. The Thread.State documentation for BLOCKED includes waiting to reenter synchronized after calling wait(). In the lab the thread was WAITING inside wait() and BLOCKED right after notifyAll(). A ReentrantLock Condition differs: after signal(), while waiting for the lock, the thread was still WAITING.",
    },
  },
  {
    prompt: {
      ko: "요청 스레드가 ArrayBlockingQueue 에 작업을 넣는다. 큐가 가득 차면 200ms 까지만 기다리고, 그래도 자리가 없으면 요청을 거절하려 한다. 맞는 메서드는?",
      en: "Request threads put jobs into an ArrayBlockingQueue. When the queue is full they should wait at most 200 ms and reject the request if there is still no room. Which method fits?",
    },
    choices: [
      {
        ko: "offer(job, 200, MILLISECONDS). 그 안에 자리가 나지 않으면 false 를 돌려준다",
        en: "offer(job, 200, MILLISECONDS), which returns false if no room appears in time",
      },
      {
        ko: "put(job). 200ms 가 지나면 InterruptedException 을 던진다",
        en: "put(job), which throws InterruptedException after 200 ms",
      },
      {
        ko: "add(job). 가득 차면 200ms 기다린 뒤 IllegalStateException 을 던진다",
        en: "add(job), which waits 200 ms and then throws IllegalStateException when full",
      },
      {
        ko: "offer(job). 가득 차면 200ms 동안 다시 시도한 뒤 false 를 돌려준다",
        en: "offer(job), which retries for 200 ms and then returns false when full",
      },
    ],
    answer: 0,
    explanation: {
      ko: "BlockingQueue 의 메서드는 네 꼴이다. add 는 바로 예외, offer 는 바로 false, put 은 자리가 날 때까지 기다리고, 시간을 준 offer 가 그 시간까지만 기다린 뒤 false 를 돌려준다. 실험에서 가득 찬 큐에 1000ms 를 준 offer 는 TIMED_WAITING 으로 기다리다 1001ms 에 false 를 돌려주었다. put 은 시간 제한이 없고, InterruptedException 은 인터럽트될 때만 난다.",
      en: "BlockingQueue methods come in four forms: add() throws at once, offer() returns false at once, put() waits until there is room, and offer() with a timeout waits only that long and then returns false. In the lab a timed offer() given 1000 ms on a full queue waited in TIMED_WAITING and returned false at 1001 ms. put() has no time limit; it throws InterruptedException only when interrupted.",
    },
  },
];

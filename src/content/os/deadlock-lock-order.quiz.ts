// 교착 상태와 잠금 순서 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DEADLOCK_LOCK_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 은 A 다음 B, T2 는 B 다음 A 를 잠가 교착 상태에 빠졌다. 두 스레드 모두 A 다음 B 순서로 잠그게 고쳤다. 교착 상태의 네 조건 가운데 무엇을 깨뜨린 것인가?",
      en: "T1 locks A then B, T2 locks B then A, and they deadlock. You change both threads to lock A first and then B. Which of the four deadlock conditions does this break?",
    },
    choices: [
      {
        ko: "상호 배제: 이제 두 스레드가 한 잠금을 함께 쥘 수 있다",
        en: "Mutual exclusion: both threads can now hold one lock together",
      },
      {
        ko: "점유와 대기: 이제 잠금을 쥔 채 다른 잠금을 기다리는 일이 없다",
        en: "Hold and wait: no thread now waits for a lock while holding another",
      },
      {
        ko: "비선점: 이제 JVM 이 잠금을 빼앗아 다른 스레드에 줄 수 있다",
        en: "No preemption: the JVM can now take a lock away and give it to another thread",
      },
      {
        ko: "순환 대기: 기다림의 화살표가 한 방향으로만 나 고리를 이룰 수 없다",
        en: "Circular wait: the wait arrows only point one way, so they cannot form a cycle",
      },
    ],
    answer: 3,
    explanation: {
      ko: "같은 순서로 잠가도 잠금은 여전히 한 주인만 갖고, T1 은 A 를 쥔 채 B 를 기다릴 수 있으며, 아무도 잠금을 빼앗지 않는다. 바뀐 것은 고리다. 누구든 B 를 쥐었다면 이미 A 도 쥐고 있으므로, B 를 쥔 스레드가 A 를 기다리는 일이 생기지 않는다. OSTEP 은 순환 대기를 만들지 않는 것을 아마 가장 실용적인 예방법이라 하고, 그 가장 쉬운 방법으로 잠금을 얻는 전체 순서를 든다.",
      en: "With one order a lock still has a single owner, T1 can still wait for B while holding A, and nobody takes locks away. What changes is the cycle. Any thread that holds B already holds A, so no thread holding B ever waits for A. OSTEP calls never inducing a circular wait probably the most practical prevention technique, and a total ordering on lock acquisition the most straightforward way to do it.",
    },
  },
  {
    prompt: {
      ko: "ReentrantLock 두 개를 반대 순서로 잡아 멈춘 프로그램에서 ThreadMXBean 의 findMonitorDeadlockedThreads 와 findDeadlockedThreads 를 불렀다. 결과는?",
      en: "A program is stuck after two threads took two ReentrantLocks in opposite order. You call ThreadMXBean's findMonitorDeadlockedThreads() and findDeadlockedThreads(). What do they return?",
    },
    choices: [
      { ko: "둘 다 두 스레드의 ID 를 돌려준다", en: "Both return the IDs of the two threads" },
      {
        ko: "findMonitorDeadlockedThreads 는 null, findDeadlockedThreads 는 두 스레드의 ID",
        en: "findMonitorDeadlockedThreads() returns null and findDeadlockedThreads() returns the two thread IDs",
      },
      {
        ko: "둘 다 null 이다. ReentrantLock 은 어떤 검사에도 잡히지 않는다",
        en: "Both return null, because no check can see a ReentrantLock",
      },
      {
        ko: "findDeadlockedThreads 가 한 스레드를 끝내고 그 ID 를 돌려준다",
        en: "findDeadlockedThreads() ends one thread and returns its ID",
      },
    ],
    answer: 1,
    explanation: {
      ko: "findMonitorDeadlockedThreads 는 synchronized 의 모니터만 보고, findDeadlockedThreads 는 모니터와 ReentrantLock 같은 ownable synchronizer 를 함께 본다. 실험에서도 앞의 것은 null, 뒤의 것은 두 스레드를 돌려주었다. 둘 다 찾기만 하고 아무것도 풀지 않으며, 문서는 문제 해결용이지 동기화 제어용이 아니라고 적는다.",
      en: "findMonitorDeadlockedThreads() only looks at synchronized monitors, while findDeadlockedThreads() looks at monitors and ownable synchronizers such as ReentrantLock. In the lab the first returned null and the second returned the two threads. Both only find; they release nothing, and the documentation says they are for troubleshooting, not for synchronization control.",
    },
  },
  {
    prompt: {
      ko: "운영 중인 서버의 jstack 출력 끝에 Found one Java-level deadlock 이 보인다. JVM 은 이 교착 상태를 어떻게 하나?",
      en: "The end of a jstack dump of a production server says Found one Java-level deadlock. What does the JVM do about this deadlock?",
    },
    choices: [
      {
        ko: "데이터베이스처럼 한 스레드를 골라 예외를 던져 잠금을 풀게 한다",
        en: "Like a database, it picks one thread and throws an exception so its locks are released",
      },
      {
        ko: "두 스레드에 인터럽트를 걸어 깨운다",
        en: "It sends interrupt() to both threads to wake them",
      },
      {
        ko: "아무것도 하지 않는다. 두 스레드는 프로세스가 끝날 때까지 멈춰 있다",
        en: "Nothing. The two threads stay stuck until the process ends",
      },
      {
        ko: "우선순위가 낮은 스레드의 잠금을 빼앗아 다른 스레드에 준다",
        en: "It takes the locks of the lower-priority thread and gives them to the other thread",
      },
    ],
    answer: 2,
    explanation: {
      ko: "JLS 17.1 은 자바가 교착 상태를 막지도 않고 찾아내라고 요구하지도 않는다고 적는다. jstack 과 jcmd Thread.print 는 스레드 덤프를 찍으며 고리를 찾아 알려 줄 뿐이고, 덤프를 찍어도 프로그램은 그대로 계속된다. PostgreSQL 은 deadlock_timeout 뒤에 고리를 찾아 한 트랜잭션을 40P01 로 중단하지만, JVM 에는 그런 피해자 고르기가 없다.",
      en: "JLS 17.1 says the Java programming language neither prevents nor requires detection of deadlock conditions. jstack and jcmd Thread.print take a thread dump and report the cycle, and the program keeps running after the dump. PostgreSQL finds the cycle after deadlock_timeout and aborts one transaction with 40P01, but the JVM has no such victim selection.",
    },
  },
  {
    prompt: {
      ko: "synchronized 블록에 들어가려다 BLOCKED 로 멈춘 스레드 t 에 다른 스레드가 인터럽트를 걸었다(t.interrupt). 어떻게 되나?",
      en: "Thread t is stopped in BLOCKED while trying to enter a synchronized block. Another thread calls t.interrupt(). What happens?",
    },
    choices: [
      {
        ko: "t 는 그대로 BLOCKED 이다. 인터럽트 표시만 켜진다",
        en: "t stays BLOCKED; only its interrupt status is set",
      },
      {
        ko: "t 에서 InterruptedException 이 나고 블록을 건너뛴다",
        en: "InterruptedException is thrown in t and the block is skipped",
      },
      {
        ko: "t 가 기다리던 모니터의 주인이 잠금을 놓는다",
        en: "The owner of the monitor t waits for releases it",
      },
      { ko: "t 가 곧바로 TERMINATED 가 된다", en: "t becomes TERMINATED at once" },
    ],
    answer: 0,
    explanation: {
      ko: "모니터에 들어가려는 기다림은 인터럽트로 깨지 않는다. 실험에서 t 는 인터럽트 뒤에도 BLOCKED 였고 인터럽트 표시만 켜졌다. ReentrantLock 의 lock 메서드도 마찬가지였다. 인터럽트로 빠져나올 수 있게 하려면 lockInterruptibly 나 시간을 준 tryLock 으로 잠그고, InterruptedException 을 받으면 쥔 잠금을 finally 에서 놓는다.",
      en: "Waiting to enter a monitor is not broken by an interrupt. In the lab t was still BLOCKED after interrupt() and only isInterrupted() was true. ReentrantLock's lock() behaved the same. To be able to back out on an interrupt, acquire with lockInterruptibly() or a timed tryLock, and release the locks you hold in finally when InterruptedException arrives.",
    },
  },
  {
    prompt: {
      ko: "두 스레드가 첫 잠금을 쥔 뒤 둘째 잠금을 20ms 를 준 tryLock 으로 기다리고, 실패하면 첫 잠금을 놓고 정확히 10ms 쉰 뒤 다시 한다. 둘이 반대 순서로 잠근다면 남는 위험은?",
      en: "Two threads take a first lock, wait for a second with tryLock(20, MILLISECONDS), and on failure release the first lock, sleep exactly 10 ms, and try again. If they lock in opposite order, what risk remains?",
    },
    choices: [
      {
        ko: "교착 상태: 둘 다 영원히 tryLock 안에서 멈춘다",
        en: "Deadlock: both stop forever inside tryLock",
      },
      {
        ko: "잃어버린 갱신: tryLock 은 메모리를 동기화하지 않는다",
        en: "A lost update: tryLock does not synchronize memory",
      },
      {
        ko: "라이브락: 둘 다 계속 움직이지만 같은 박자로 물러서고 다시 부딪쳐 일이 늦게 끝나거나 끝나지 않는다",
        en: "Livelock: both keep running but back off and collide in step, so the work finishes late or never",
      },
      {
        ko: "IllegalMonitorStateException: 시간이 다 된 잠금을 놓으려 한다",
        en: "IllegalMonitorStateException: it tries to release a lock that timed out",
      },
    ],
    answer: 2,
    explanation: {
      ko: "tryLock 은 기다림에 끝을 두고 쥔 잠금을 스스로 내려놓게 해 고리를 끊는다. 대신 두 스레드가 같은 간격으로 물러섰다 다시 부딪칠 수 있다. 실험에서 20번씩 성공하는 동안 고정 10ms 는 시간 초과가 28 ~ 36번, 1 ~ 49ms 의 무작위 쉼은 11 ~ 14번이었다. OSTEP 도 다시 하기 전에 무작위로 기다리라고 권한다.",
      en: "tryLock puts an end on the wait and makes a thread give up the lock it holds, which breaks the cycle. Instead, the two threads can back off and collide again in step. In the lab, while each thread succeeded 20 times, a fixed 10 ms sleep caused 28 to 36 timeouts and a random 1 to 49 ms sleep caused 11 to 14. OSTEP also suggests a random delay before trying again.",
    },
  },
  {
    prompt: {
      ko: "이체 메서드 transfer 는 출금 계좌 from 을 synchronized 로 잠근 안에서 입금 계좌 to 를 잠근다. 한 스레드는 a1 에서 a2 로, 다른 스레드는 a2 에서 a1 으로 이체를 반복하다 멈췄다. 가장 알맞은 고침은?",
      en: "transfer(from, to) takes synchronized (to) inside synchronized (from). One thread repeats transfer(a1, a2) and another repeats transfer(a2, a1), and they get stuck. What is the best fix?",
    },
    choices: [
      { ko: "balance 필드를 volatile 로 바꾼다", en: "Make the balance field volatile" },
      {
        ko: "인자 순서와 상관없이 계좌 id 가 작은 쪽부터 잠근다",
        en: "Lock the account with the smaller id first, whatever the argument order",
      },
      {
        ko: "두 synchronized 블록 사이에 1ms 의 Thread.sleep 을 넣는다",
        en: "Put Thread.sleep(1) between the two synchronized blocks",
      },
      { ko: "from 만 잠그고 to 는 잠그지 않는다", en: "Lock only from and not to" },
    ],
    answer: 1,
    explanation: {
      ko: "출금 계좌부터 잠그면 두 방향 이체가 반대 순서로 잠근다. 계좌 id 처럼 모든 스레드가 같게 보는 값으로 순서를 정하면 고리가 생기지 않는다. 실험에서 출금 계좌부터 잠근 판은 세 번 모두 5초 안에 멈췄고, id 순서 판은 백만 번씩의 이체를 90 ~ 114ms 에 끝냈다. sleep 은 고리가 생길 확률만 바꾸고, to 를 잠그지 않으면 경쟁 상태가 된다.",
      en: "Locking the source account first makes transfers in the two directions lock in opposite order. Ordering by a value every thread sees the same way, such as the account id, means no cycle can form. In the lab the source-first version got stuck within 5 seconds all three times, and the id-ordered version finished a million transfers each way in 90 to 114 ms. sleep only changes how likely the cycle is, and not locking to creates a race condition.",
    },
  },
];

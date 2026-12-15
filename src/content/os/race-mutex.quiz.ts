// 경쟁 상태와 뮤텍스 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const RACE_MUTEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "int 필드 count 는 0 이다. 동기화 없이 두 스레드가 각각 count++ 를 1,000,000 번 실행한다. 끝난 뒤 count 에 대해 맞는 것은?",
      en: "An int field count starts at 0. Without synchronization, two threads each run count++ 1,000,000 times. What is true about count afterwards?",
    },
    choices: [
      {
        ko: "언제나 2,000,000 이다. int 의 읽기와 쓰기는 원자적이기 때문",
        en: "Always 2,000,000, because reads and writes of an int are atomic",
      },
      {
        ko: "2,000,000 보다 작은 값이 나올 수 있다. count++ 는 읽기, 더하기, 쓰기로 나뉘어 한 스레드의 쓰기가 다른 스레드의 쓰기를 덮어쓸 수 있기 때문",
        en: "It can be less than 2,000,000, because count++ splits into a read, an add and a write, so one thread's write can overwrite the other's",
      },
      {
        ko: "언제나 1,000,000 이다. 두 스레드가 같은 필드를 쓰면 한쪽 결과만 남기 때문",
        en: "Always 1,000,000, because only one thread's result survives when both write the same field",
      },
      {
        ko: "컴파일 오류가 난다. 두 스레드가 같은 필드를 고치는 코드를 javac 가 막기 때문",
        en: "It does not compile, because javac rejects code where two threads modify the same field",
      },
    ],
    answer: 1,
    explanation: {
      ko: "자바 튜토리얼은 c++ 같은 증가식이 원자적 동작이 아니라고 적는다. javap 로 보면 count++ 는 getfield, iconst_1, iadd, putfield 네 명령이고, 한 스레드가 읽은 뒤 쓰기 전에 다른 스레드가 읽으면 두 증가가 같은 값을 써서 하나가 사라진다. 이 글을 쓸 때 컨테이너에서 다섯 번 돌린 결과는 1,042,782 에서 1,937,776 사이로 매번 달랐다. int 하나의 읽기와 쓰기가 각각 원자적이어도 셋을 묶은 것은 원자적이지 않다.",
      en: "The Java Tutorials say an increment expression such as c++ is not an atomic action. javap shows count++ as four instructions, getfield, iconst_1, iadd and putfield; if another thread reads after one thread has read but before it writes, both increments write the same value and one is lost. Five runs in a container while writing this lesson gave values between 1,042,782 and 1,937,776, different every time. Each read and each write of an int is atomic, but the three together are not.",
    },
  },
  {
    prompt: {
      ko: "위 문제의 count 를 volatile int 로 바꾸었다. 결과는?",
      en: "The count in the previous question is changed to volatile int. What happens?",
    },
    choices: [
      {
        ko: "증가를 잃지 않는다. volatile 은 읽기와 쓰기를 한 동작으로 묶기 때문",
        en: "No increments are lost, because volatile turns the read and the write into one action",
      },
      {
        ko: "컴파일 오류가 난다. volatile 필드에는 ++ 를 쓸 수 없기 때문",
        en: "It does not compile, because ++ cannot be used on a volatile field",
      },
      {
        ko: "언제나 정확히 절반인 1,000,000 이 된다",
        en: "It is always exactly half, 1,000,000",
      },
      {
        ko: "여전히 증가를 잃을 수 있다. volatile 은 쓰기가 다른 스레드에 보이게 할 뿐, 읽기와 쓰기 사이에 다른 스레드가 끼어드는 것은 막지 않기 때문",
        en: "Increments can still be lost, because volatile only makes writes visible to other threads; it does not stop another thread from running between the read and the write",
      },
    ],
    answer: 3,
    explanation: {
      ko: "java.util.concurrent 패키지 문서는 volatile 의 읽기와 쓰기가 모니터에 들고 나는 것과 비슷한 메모리 일관성 효과를 주지만 상호 배제 잠금을 뜻하지는 않는다고 적는다. JLS 17.4.3 도 데이터 경쟁이 없어도 원자적으로 보여야 하는 동작 묶음이 그렇지 않으면 오류가 생긴다고 적는다. 컨테이너 실험에서 volatile 로 바꾼 count 는 1,380,924 에서 1,636,929 사이였다.",
      en: "The java.util.concurrent package documentation says reads and writes of volatile fields have memory consistency effects similar to entering and exiting monitors, but do not entail mutual exclusion locking. JLS 17.4.3 likewise notes that freedom from data races still allows errors from groups of operations that need to be perceived atomically and are not. In the container experiment the volatile count ended between 1,380,924 and 1,636,929.",
    },
  },
  {
    prompt: {
      ko: "T1 이 ReentrantLock 을 잡고 있다. T2 가 같은 잠금에 lock() 을 부르면?",
      en: "T1 holds a ReentrantLock. What happens when T2 calls lock() on the same lock?",
    },
    choices: [
      {
        ko: "T2 는 스레드 스케줄링에서 빠져 잠금을 얻을 때까지 멈추고, T1 이 unlock 해야 이어 갈 수 있다",
        en: "T2 is disabled for thread scheduling and lies dormant until it acquires the lock, so it can only continue after T1 unlocks",
      },
      {
        ko: "lock() 이 곧바로 false 를 돌려주고 T2 는 다음 줄로 간다",
        en: "lock() immediately returns false and T2 moves on to the next line",
      },
      {
        ko: "IllegalMonitorStateException 이 난다",
        en: "An IllegalMonitorStateException is thrown",
      },
      {
        ko: "T2 도 잠금을 얻어 두 스레드가 함께 임계 구역에 들어간다",
        en: "T2 also gets the lock and both threads enter the critical section together",
      },
    ],
    answer: 0,
    explanation: {
      ko: "ReentrantLock 의 lock() 문서는 다른 스레드가 잠금을 잡고 있으면 현재 스레드가 스레드 스케줄링에서 빠져 잠금을 얻을 때까지 잠들어 있다고 적는다. lock() 은 값을 돌려주지 않는다. 곧바로 돌아오며 boolean 을 주는 것은 tryLock() 이다. IllegalMonitorStateException 은 잡지 않은 잠금을 unlock 할 때 난다.",
      en: "The lock() documentation of ReentrantLock says that if another thread holds the lock, the current thread becomes disabled for thread scheduling purposes and lies dormant until the lock has been acquired. lock() returns nothing; tryLock() is the one that returns a boolean immediately. IllegalMonitorStateException is thrown when unlocking a lock the thread does not hold.",
    },
  },
  {
    prompt: {
      ko: "lock.lock(); work(); lock.unlock(); 순서로 적은 코드에서 work() 가 예외를 던지면?",
      en: "Code is written as lock.lock(); work(); lock.unlock();. What happens if work() throws an exception?",
    },
    choices: [
      {
        ko: "예외가 메서드 밖으로 나갈 때 JVM 이 잠금을 저절로 놓는다",
        en: "The JVM releases the lock automatically when the exception leaves the method",
      },
      {
        ko: "다음 lock() 호출이 예외를 던져 잠금이 남았음을 알려 준다",
        en: "The next lock() call throws an exception to report that the lock is still held",
      },
      {
        ko: "unlock 에 닿지 못해 잠금이 잡힌 채 남고, 같은 잠금을 기다리는 다른 스레드는 계속 멈춘다. lock() 바로 뒤에 try 를 두고 finally 에서 unlock 해야 한다",
        en: "unlock is never reached, the lock stays held, and other threads waiting for it stay blocked. Put a try right after lock() and unlock in finally",
      },
      {
        ko: "synchronized 블록과 같으므로 아무 문제가 없다",
        en: "Nothing goes wrong, because it is the same as a synchronized block",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Lock 인터페이스 문서는 블록 구조가 아닌 잠금에서는 synchronized 메서드와 문이 해 주던 자동 해제가 없다고 적고, lock() 뒤에 try 를 두고 finally 에서 unlock() 하는 관용구를 쓰라고 한다. synchronized 는 JLS 17.1 에 따라 본문이 정상으로든 예외로든 끝나면 같은 모니터를 저절로 푼다. 이 차이가 둘을 가른다.",
      en: "The Lock interface documentation says that without block-structured locking, the automatic release done by synchronized methods and statements is gone, and recommends the idiom of a try right after lock() with unlock() in finally. A synchronized body, per JLS 17.1, unlocks the same monitor automatically whether it completes normally or abruptly. That is the difference between them.",
    },
  },
  {
    prompt: {
      ko: "AtomicInteger count 의 값은 5 이다. T1 과 T2 가 모두 5 를 읽었고, T1 의 compareAndSet(5, 6) 이 먼저 성공했다. 이어서 T2 가 compareAndSet(5, 6) 을 부르면?",
      en: "An AtomicInteger count holds 5. T1 and T2 both read 5, and T1's compareAndSet(5, 6) succeeds first. What happens when T2 then calls compareAndSet(5, 6)?",
    },
    choices: [
      {
        ko: "성공해서 count 는 7 이 된다",
        en: "It succeeds and count becomes 7",
      },
      {
        ko: "false 를 돌려주고 count 는 6 그대로다. T2 는 다시 읽어 6 에서 다시 시도해야 한다",
        en: "It returns false and count stays 6. T2 has to read again and retry from 6",
      },
      {
        ko: "T1 이 끝날 때까지 멈춰 기다린 뒤 성공한다",
        en: "It blocks until T1 is done and then succeeds",
      },
      {
        ko: "성공해서 count 는 6 이 되고 T1 의 증가는 사라진다",
        en: "It succeeds, count becomes 6 and T1's increment is lost",
      },
    ],
    answer: 1,
    explanation: {
      ko: "AtomicInteger.compareAndSet 은 지금 값이 기대한 값과 같을 때만 원자적으로 새 값을 넣고, false 는 실제 값이 기대한 값과 달랐다는 뜻이라고 문서는 적는다. 지금 값은 6 이고 기대한 값은 5 이므로 아무것도 바꾸지 않는다. 그래서 CAS 로 증가할 때는 실패하면 다시 읽고 다시 시도하는 반복문을 쓴다. 잠금이 없으므로 T2 는 멈추지 않는다.",
      en: "The documentation says AtomicInteger.compareAndSet atomically sets the new value only if the current value equals the expected value, and that a false return means the actual value was not equal to the expected one. The current value is 6 and the expected one is 5, so nothing changes. That is why incrementing with CAS uses a loop that reads again and retries on failure. There is no lock, so T2 does not block.",
    },
  },
  {
    prompt: {
      ko: "두 스레드가 각자 new Object() 로 만든 자기 객체에 synchronized 를 걸고 그 안에서 같은 count 를 ++ 한다. 결과는?",
      en: "Two threads each synchronize on their own object made with new Object() and increment the same count inside. What happens?",
    },
    choices: [
      {
        ko: "증가를 잃지 않는다. synchronized 블록 안에서 실행했기 때문",
        en: "No increments are lost, because the code runs inside a synchronized block",
      },
      {
        ko: "서로를 기다리는 교착 상태에 빠진다",
        en: "They deadlock, each waiting for the other",
      },
      {
        ko: "IllegalMonitorStateException 이 난다",
        en: "An IllegalMonitorStateException is thrown",
      },
      {
        ko: "여전히 증가를 잃을 수 있다. 서로를 막는 것은 같은 모니터를 잠그려는 스레드끼리인데, 두 스레드가 서로 다른 객체를 잠갔기 때문",
        en: "Increments can still be lost, because threads only exclude each other when they lock the same monitor, and these two lock different objects",
      },
    ],
    answer: 3,
    explanation: {
      ko: "JLS 17.1 은 객체마다 모니터가 하나씩 있고, 한 모니터는 한 번에 한 스레드만 잡을 수 있으며, 그 모니터를 잠그려는 다른 스레드가 막힌다고 적는다. 객체가 다르면 모니터도 다르므로 두 스레드는 서로를 막지 않는다. 이 글을 쓸 때 컨테이너에서 돌린 결과도 1,831,418 에서 1,928,139 사이로 증가를 잃었다. 같은 데이터를 지키는 코드는 모두 같은 잠금 객체를 써야 한다.",
      en: "JLS 17.1 says each object is associated with a monitor, only one thread at a time may hold a lock on a monitor, and other threads attempting to lock that monitor are blocked. Different objects have different monitors, so the two threads never block each other. Runs in a container while writing this lesson lost increments too, ending between 1,831,418 and 1,928,139. All code guarding the same data must use the same lock object.",
    },
  },
];

import type { QuizQuestion } from "@/lib/quiz";

export const DEADLOCK_DETECTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "데이터베이스는 기다림 그래프에서 고리를 찾으면 한 트랜잭션을 중단해 복구하지만, 일반 OS 스레드 뮤텍스에서는 자동 복구를 거의 하지 않는 가장 큰 까닭은?",
      en: "A database recovers from a detected cycle by aborting one transaction, whereas OS mutexes rarely auto-recover. What is the main reason?",
    },
    choices: [
      {
        ko: "OS 스레드는 DFS 알고리즘을 실행할 수 없기 때문이다",
        en: "OS threads cannot run DFS cycle detection",
      },
      {
        ko: "트랜잭션 로그와 롤백이 없는 일반 스레드를 강제로 끝내면 반쯤 바뀐 공유 메모리가 깨진 채 남기 때문이다",
        en: "Without transaction rollback, killing a raw thread leaves half-modified shared memory corrupted",
      },
      {
        ko: "POSIX 뮤텍스는 스레드가 두 개 이상일 때 교착 상태가 생기지 않기 때문이다",
        en: "POSIX mutexes never deadlock with two or more threads",
      },
      {
        ko: "데이터베이스는 상호 배제 조건이 없기 때문이다",
        en: "Databases do not have mutual exclusion",
      },
    ],
    answer: 1,
    explanation: {
      ko: "데이터베이스는 WAL 과 롤백 기능 덕분에 피해자 트랜잭션을 40P01 로 취소하고 원상 복구할 수 있다. 반면 일반 스레드는 임계 구역 중간에 메모리를 직접 수정하므로 강제 중단이 데이터 훼손으로 이어진다.",
      en: "Databases use WAL and rollback to abort a victim with 40P01 cleanly. Raw threads mutate shared memory directly without rollback, so killing one mid-update corrupts program state.",
    },
  },
  {
    prompt: {
      ko: "두 프로세스가 같은 파일의 byte 0 과 byte 1 을 fcntl(F_SETLKW) 로 반대 순서로 쓰기 잠금하려 했다. 리눅스 커널의 동작으로 옳은 것은?",
      en: "Two processes lock byte 0 and byte 1 of the same file in opposite order using fcntl(F_SETLKW). How does the Linux kernel respond?",
    },
    choices: [
      {
        ko: "두 프로세스를 모두 강제 종료(SIGKILL)한다",
        en: "It terminates both processes with SIGKILL",
      },
      {
        ko: "고리를 닫는 fcntl 호출에 -1 을 돌려주고 errno 를 EDEADLK 로 설정한다",
        en: "It returns -1 with errno set to EDEADLK to the call that would close the cycle",
      },
      {
        ko: "두 프로세스 모두 영원히 잠들며 어떤 오류도 돌려주지 않는다",
        en: "Both processes sleep forever with no error returned",
      },
      {
        ko: "파일 내용을 자동으로 복사해 잠금 충돌을 없앤다",
        en: "It copies the file automatically to avoid contention",
      },
    ],
    answer: 1,
    explanation: {
      ko: "리눅스 커널은 파일 잠금 대기 그래프를 직접 관리하므로 fcntl(F_SETLKW) 에서 고리가 감지되면 -1 과 errno=EDEADLK(x86-64 리눅스 35) 를 돌려준다. 실험에서도 3회 모두 고리를 닫은 쪽이 EDEADLK 를 받았고, 쥔 잠금을 풀자 상대 프로세스가 성공했다.",
      en: "The Linux kernel maintains the file-lock wait graph and returns -1 with errno=EDEADLK (35 on x86-64 Linux) when F_SETLKW would create a cycle. In the lab, all three runs returned EDEADLK to the cycle-closing caller and let the peer proceed once unlocked.",
    },
  },
  {
    prompt: {
      ko: "리눅스 커널의 lockdep 이 실제 교착 상태(멈춤)가 한 번도 일어나지 않은 테스트 실행에서도 AB-BA 버그를 경고할 수 있는 까닭은?",
      en: "Why can Linux kernel lockdep warn about an AB-BA deadlock bug during a test run where no thread ever actually hung?",
    },
    choices: [
      {
        ko: "모든 스레드를 일부러 반대 순서로 다시 실행해 멈추게 만들기 때문이다",
        en: "It forces every thread to re-run in opposite order until it hangs",
      },
      {
        ko: "잠금을 쥔 채 다른 잠금을 잡는 순서를 잠금 클래스 방향 그래프로 누적 기록해 역순 간선을 곧바로 감지하기 때문이다",
        en: "It records lock-class acquisition edges in a directed graph across runs and immediately flags any reverse edge forming a cycle",
      },
      {
        ko: "소스 코드를 컴파일하기 전에 정적 분석만 수행하기 때문이다",
        en: "It only performs compile-time static analysis",
      },
      {
        ko: "모든 뮤텍스를 전역 잠금 하나로 바꿔 버리기 때문이다",
        en: "It replaces all mutexes with a single global lock",
      },
    ],
    answer: 1,
    explanation: {
      ko: "lockdep 은 서로 다른 시점에 혼자 실행된 경로 1(A -> B)과 경로 2(B -> A)의 잠금 순서를 하나의 그래프로 합쳐 고리를 찾는다. 두 경로가 실제로 겹치지 않아도 잠재적 순환 의존성을 조기에 경고한다.",
      en: "lockdep merges the lock-order edges observed in Path 1 (A -> B) and Path 2 (B -> A) into one graph even if the paths never overlapped, flagging the latent cycle immediately.",
    },
  },
  {
    prompt: {
      ko: "스레드 1 이 프로세스 안 뮤텍스 M 을 쥔 채 DB 행 R 을 기다리고, 행 R 을 쥔 트랜잭션의 스레드 2 가 뮤텍스 M 을 기다린다. 왜 DB 교착 탐지기가 이 교착을 못 찾나?",
      en: "Thread 1 holds in-process mutex M while waiting on DB row R, and Thread 2 (owning the transaction that holds R) waits on mutex M. Why does the DB deadlock detector miss it?",
    },
    choices: [
      {
        ko: "DB 탐지기는 프로세스 안 뮤텍스 대기 간선(스레드 2 -> M)을 볼 수 없어 자기 그래프에 고리가 없기 때문이다",
        en: "The DB cannot see the in-process mutex wait edge, so its own wait-for graph has no cycle",
      },
      {
        ko: "DB 는 행 잠금이 1개뿐이면 교착 탐지를 끄기 때문이다",
        en: "Databases disable deadlock detection when only one row lock is held",
      },
      {
        ko: "뮤텍스 M 이 1초 뒤 자동으로 풀리기 때문이다",
        en: "Mutex M automatically unlocks after one second",
      },
      {
        ko: "TCP 소켓이 교착 상태를 대신 풀어 주기 때문이다",
        en: "The TCP socket breaks the deadlock automatically",
      },
    ],
    answer: 0,
    explanation: {
      ko: "DB 입장에서는 트랜잭션 2 가 다음 SQL 을 기다리며 쉬는 것으로만 보이고, 앱 입장에서는 스레드 1 이 소켓 응답을 기다리는 것으로만 보인다. 서로 다른 잠금 관리자에 걸친 고리를 막으려면 트랜잭션 안에서 앱 잠금을 피하고 DB lock_timeout 을 둔다.",
      en: "To the DB, transaction 2 looks idle; to the app, thread 1 looks blocked on socket I/O. Neither manager sees the full cycle, so avoid mixing app locks inside DB transactions and configure lock_timeout.",
    },
  },
];

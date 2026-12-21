// 확인하고 행동하기: 두 걸음 사이의 틈 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const CHECK_THEN_ACT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "두 프로세스가 access 로 자물쇠 파일이 없는 것을 확인한 뒤 open(O_CREAT) 로 만든다. 둘 다 확인을 먼저 마치면 어떻게 되나?",
      en: "Two processes check with access that the lock file is missing and then create it with open(O_CREAT). If both finish their checks first, what happens?",
    },
    choices: [
      {
        ko: "둘째 open 이 EEXIST 로 실패한다",
        en: "The second open fails with EEXIST",
      },
      {
        ko: "운영체제가 둘째 프로세스를 첫째가 끝날 때까지 막는다",
        en: "The operating system blocks the second process until the first finishes",
      },
      {
        ko: "둘 다 open 에 성공해 둘 다 자물쇠가 제 것이라고 믿는다",
        en: "Both opens succeed and both believe the lock is theirs",
      },
      {
        ko: "파일이 두 개 생긴다",
        en: "Two files are created",
      },
    ],
    answer: 2,
    explanation: {
      ko: "O_EXCL 이 없으면 O_CREAT 는 없을 때 만들고 있으면 그냥 연다. 둘 다 확인을 통과했으니 둘 다 성공하고, 늦게 쓴 쪽의 pid 만 남는다. 같은 이름의 파일은 하나뿐이고, 운영체제가 막아 주지도 않는다.",
      en: "Without O_EXCL, O_CREAT creates the file if it is missing and simply opens it otherwise. Both passed the check, so both succeed and only the pid written last remains. There is only one file with that name, and the operating system does not block anyone.",
    },
  },
  {
    prompt: {
      ko: "open 에 O_CREAT 와 O_EXCL 을 함께 주었을 때 POSIX 가 보장하는 것은?",
      en: "What does POSIX guarantee when open is given both O_CREAT and O_EXCL?",
    },
    choices: [
      {
        ko: "파일이 이미 있으면 실패하고, 있는지 확인하기와 만들기가 원자적으로 일어난다",
        en: "It fails if the file exists, and the existence check and the creation happen atomically",
      },
      {
        ko: "파일이 이미 있으면 비우고 다시 쓴다",
        en: "If the file exists it is emptied and rewritten",
      },
      {
        ko: "다른 프로세스가 파일을 지울 때까지 기다린다",
        en: "It waits until another process removes the file",
      },
      {
        ko: "모든 NFS 환경에서도 같은 보장이 성립한다",
        en: "The same guarantee holds in every NFS environment",
      },
    ],
    answer: 0,
    explanation: {
      ko: "확인과 만들기 사이의 틈이 호출 안으로 들어가 사라진다. 이미 있으면 EEXIST 로 바로 실패하고 기다리지 않는다. 비우는 것은 O_TRUNC 의 일이고, 리눅스 설명서는 오래된 NFS 에서는 O_EXCL 이 지원되지 않는다고 적는다.",
      en: "The gap between check and create moves inside the call and disappears. If the file exists, the call fails at once with EEXIST and does not wait. Emptying is what O_TRUNC does, and the Linux manual page notes that older NFS setups do not support O_EXCL.",
    },
  },
  {
    prompt: {
      ko: "POSIX 가 access 로 먼저 확인하는 방식을 권하지 않는 까닭은?",
      en: "Why does POSIX discourage checking first with access?",
    },
    choices: [
      { ko: "access 가 너무 느려서", en: "Because access is too slow" },
      {
        ko: "access 는 루트만 부를 수 있어서",
        en: "Because only root may call access",
      },
      {
        ko: "access 가 파일을 잠가 버려서",
        en: "Because access locks the file",
      },
      {
        ko: "돌려준 정보로 행동할 때쯤이면 이미 낡아, 확인 시각과 사용 시각 사이의 경쟁이 생겨서",
        en: "Because by the time the information is acted upon it is out of date, which gives a time-of-check-to-time-of-use race",
      },
    ],
    answer: 3,
    explanation: {
      ko: "확인과 행동 사이에 다른 프로세스가 상태를 바꿀 수 있다. POSIX 는 확인하는 대신 행동을 직접 시도하고 그 오류를 처리하라고 권한다. O_EXCL 을 준 open 이 바로 그런 방식이다.",
      en: "Another process can change the state between the check and the act. POSIX recommends attempting the action itself and handling its error instead of checking. open with O_EXCL is exactly that approach.",
    },
  },
  {
    prompt: {
      ko: "여러 스레드가 처음 쓸 때 한 번만 설정을 읽어 두어야 한다. 알맞은 방법은?",
      en: "Several threads need settings that must be read only once, the first time they are used. What is a suitable way?",
    },
    choices: [
      {
        ko: "설정이 비었는지 각 스레드가 확인하고 비었으면 읽는다",
        en: "Each thread checks whether the settings are empty and reads them if so",
      },
      {
        ko: "pthread_once 로 초기화 함수를 한 번만 부르게 한다",
        en: "Use pthread_once so the init routine is called only once",
      },
      {
        ko: "확인은 잠금 없이 하고, 읽기만 잠금으로 감싼다",
        en: "Check without a lock and wrap only the read in a lock",
      },
      {
        ko: "스레드마다 설정을 따로 읽게 한다",
        en: "Let every thread read its own copy of the settings",
      },
    ],
    answer: 1,
    explanation: {
      ko: "pthread_once 는 처음 부른 스레드만 초기화 함수를 부르고, 돌아올 때는 그 함수가 끝나 있다. 잠금 없이 확인하면 확인과 행동 사이의 틈이 그대로 남는다. 잠금을 쓰려면 확인과 행동을 함께 감싸야 한다.",
      en: "pthread_once calls the init routine only for the first caller, and the routine has completed when it returns. Checking without a lock leaves the gap between check and act in place; a lock must wrap the check and the act together.",
    },
  },
];

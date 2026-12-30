// "umask: 빼기가 아니라 비트를 끄는 마스크" 확인 퀴즈 (OS-004)
import type { QuizQuestion } from "@/lib/quiz";

export const UMASK_BIT_MASKING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "umask 를 0033 으로 설정한 뒤 touch newfile 과 mkdir newdir 을 실행하면 각각 어떤 권한으로 만들어지나요?",
      en: "After setting umask 0033 and running touch newfile and mkdir newdir, what permissions do the new file and directory receive?",
    },
    choices: [
      { ko: "파일 633, 디렉터리 744", en: "File 633, directory 744" },
      { ko: "파일 644, 디렉터리 744", en: "File 644, directory 744" },
      { ko: "파일 644, 디렉터리 755", en: "File 644, directory 755" },
      { ko: "파일 600, 디렉터리 700", en: "File 600, directory 700" },
    ],
    answer: 1,
    explanation: {
      ko: "umask 는 빼기가 아니라 mode & ~umask 비트 연산입니다. ~0033 은 0744 이므로 파일은 0666 & 0744 = 644, 디렉터리는 0777 & 0744 = 744 가 됩니다.",
      en: "umask computes mode & ~umask rather than subtracting. ~0033 is 0744, so file is 0666 & 0744 = 644 and directory is 0777 & 0744 = 744.",
    },
  },
  {
    prompt: {
      ko: "팀 공유 서버에서 새 파일은 640(-rw-r-----), 새 디렉터리는 750(drwxr-x---)으로 만들어져 그 밖(others) 접근을 모두 막고 싶습니다. 알맞은 umask 값은?",
      en: "On a team server, you want new files to be 640 (-rw-r-----) and new directories to be 750 (drwxr-x---), blocking all others access. Which umask achieves this?",
    },
    choices: [
      { ko: "0002", en: "0002" },
      { ko: "0022", en: "0022" },
      { ko: "0027", en: "0027" },
      { ko: "0077", en: "0077" },
    ],
    answer: 2,
    explanation: {
      ko: "0027 은 그룹의 w(2)와 그 밖의 rwx(7)를 끕니다. 0666 & ~0027 = 640, 0777 & ~0027 = 750 이 됩니다.",
      en: "0027 clears group w (2) and all others rwx (7): 0666 & ~0027 = 640 and 0777 & ~0027 = 750.",
    },
  },
  {
    prompt: {
      ko: "현재 셸의 umask 가 0022 일 때 (umask 027; bash -c 'umask') 를 실행하고, 바로 이어서 현재 셸에서 umask 를 다시 쳤습니다. 두 출력은 차례로 무엇인가요?",
      en: "With the current shell at umask 0022, you run (umask 027; bash -c 'umask') and then run umask again in the current shell. What are the two outputs?",
    },
    choices: [
      { ko: "0027 과 0027", en: "0027 and 0027" },
      { ko: "0022 와 0022", en: "0022 and 0022" },
      { ko: "0027 과 0022", en: "0027 and 0022" },
      { ko: "0022 와 0027", en: "0022 and 0027" },
    ],
    answer: 2,
    explanation: {
      ko: "괄호 안 서브셸에서 바꾼 umask 027 은 fork/execve 로 자식 bash 에 상속되어 0027 이 출력되지만, 바깥 부모 셸의 umask 는 0022 그대로 유지됩니다.",
      en: "The subshell's umask 027 is inherited by the child bash via fork/execve (printing 0027), while the outer parent shell keeps 0022.",
    },
  },
  {
    prompt: {
      ko: "프로세스의 umask 를 0077 로 설정했는데도 특정 디렉터리 안에 만든 새 파일에 그룹 읽기 권한이 붙었습니다. 가장 타당한 원인은?",
      en: "Even after setting process umask to 0077, new files created inside one specific directory still get group read permission. What is the most likely reason?",
    },
    choices: [
      {
        ko: "umask 0077 은 일반 파일에는 적용되지 않는다.",
        en: "umask 0077 does not apply to regular files.",
      },
      {
        ko: "그 부모 디렉터리에 기본 ACL(default ACL)이 설정되어 umask 대신 적용되었다.",
        en: "The parent directory has a default ACL, which overrides umask.",
      },
      {
        ko: "open(2) 은 항상 최소 644 를 보장한다.",
        en: "open(2) always guarantees at least 644.",
      },
      {
        ko: "디렉터리에 sticky 비트가 켜져 있기 때문이다.",
        en: "The directory has the sticky bit enabled.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "umask(2) 규칙에 따라 부모 디렉터리에 기본 ACL 이 설정되어 있으면 프로세스의 umask 는 무시되고, 권한은 기본 ACL 과 프로그램이 요청한 모드로 정해집니다.",
      en: "Per umask(2), when a parent directory has a default ACL, the process umask is ignored, and the permissions come from the default ACL and the mode the program asked for.",
    },
  },
];

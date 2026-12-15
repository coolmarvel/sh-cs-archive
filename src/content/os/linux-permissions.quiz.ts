// 리눅스 권한 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_PERMISSIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "chmod 754 를 한 파일의 ls -l 권한 아홉 글자는?",
      en: "After chmod 754, what are the nine permission characters in ls -l?",
    },
    choices: [
      { ko: "rwxr--r-x", en: "rwxr--r-x" },
      { ko: "rw-r-xr--", en: "rw-r-xr--" },
      { ko: "rwxr-xr--", en: "rwxr-xr--" },
      { ko: "rwxrw-r--", en: "rwxrw-r--" },
    ],
    answer: 2,
    explanation: {
      ko: "한 자리가 한 부류이고 r=4, w=2, x=1 을 더한 값이다. 7 = 4+2+1 = rwx, 5 = 4+1 = r-x, 4 = r--.",
      en: "Each digit is one class, the sum of r=4, w=2, x=1. 7 = 4+2+1 = rwx, 5 = 4+1 = r-x, 4 = r--.",
    },
  },
  {
    prompt: {
      ko: "사용자 sh 가 소유한 파일의 권한이 ----rw---- (060) 이고 그룹은 dev 다. sh 는 dev 그룹에도 속한다. sh 가 이 파일을 읽으면?",
      en: "A file owned by sh has permissions ----rw---- (060) and group dev. sh is also in the dev group. What happens when sh reads it?",
    },
    choices: [
      {
        ko: "거부된다. 소유자라서 첫 묶음(---)만 본다",
        en: "Refused. sh is the owner, so only the first set (---) is checked",
      },
      {
        ko: "읽힌다. 그룹 묶음(rw-)이 허락한다",
        en: "Allowed. The group set (rw-) permits it",
      },
      {
        ko: "읽힌다. 세 묶음 중 가장 너그러운 것을 쓴다",
        en: "Allowed. The most generous of the three sets is used",
      },
      {
        ko: "거부된다. 그 밖 묶음(---)으로 검사한다",
        en: "Refused. It is checked against the others set (---)",
      },
    ],
    answer: 0,
    explanation: {
      ko: "커널은 소유자, 그룹, 그 밖 중 하나만 고른다(path_resolution(7)). 실효 사용자 ID 가 소유자와 같으면 첫 묶음으로 정해지고 그룹 묶음으로 내려가지 않는다.",
      en: "The kernel picks exactly one of owner, group and others (path_resolution(7)). When the effective user ID equals the owner, the first set decides, and the check never falls through to the group set.",
    },
  },
  {
    prompt: {
      ko: "디렉터리 d 의 권한이 d--x------ 이고 안에 파일 f 가 있다. 소유자가 할 수 있는 것은?",
      en: "Directory d has permissions d--x------ and contains a file f. What can the owner do?",
    },
    choices: [
      {
        ko: "ls d 는 되지만 cat d/f 는 거부된다",
        en: "ls d works but cat d/f is refused",
      },
      {
        ko: "ls d 는 거부되지만, f 의 권한이 허락하면 cat d/f 는 된다",
        en: "ls d is refused, but cat d/f works if f's own permissions allow it",
      },
      { ko: "둘 다 된다", en: "Both work" },
      { ko: "둘 다 거부된다", en: "Both are refused" },
    ],
    answer: 1,
    explanation: {
      ko: "디렉터리의 r 은 이름 목록 읽기, x 는 안으로 지나가기(검색)다. x 만 있으면 목록은 못 보지만 이름을 아는 파일에는 닿는다. 레슨의 시험에서도 ls 는 Permission denied, cat 은 내용을 보였다.",
      en: "On a directory, r reads the list of names and x passes through it (search). With only x the list is hidden, but a file you can name is reachable. In the lesson's test, ls said Permission denied and cat printed the contents.",
    },
  },
  {
    prompt: {
      ko: "umask 가 033 일 때, 0666 을 요청해 만든 새 파일의 권한은?",
      en: "With a umask of 033, what are the permissions of a new file created with a requested mode of 0666?",
    },
    choices: [
      { ko: "633 (rw--wx-wx)", en: "633 (rw--wx-wx)" },
      { ko: "744 (rwxr--r--)", en: "744 (rwxr--r--)" },
      { ko: "640 (rw-r-----)", en: "640 (rw-r-----)" },
      { ko: "644 (rw-r--r--)", en: "644 (rw-r--r--)" },
    ],
    answer: 3,
    explanation: {
      ko: "새 파일의 모드는 mode & ~umask 다(open(2)). 0666 & ~0033 = 0644. 빼기로 계산하면 633 이 나오지만 umask 는 빼기가 아니라 비트 끄기다.",
      en: "The new file's mode is mode & ~umask (open(2)). 0666 & ~0033 = 0644. Subtraction would give 633, but the umask turns bits off rather than subtracting.",
    },
  },
  {
    prompt: {
      ko: "/tmp 가 drwxrwxrwt (1777) 인 덕분에 일어나는 일은?",
      en: "What does /tmp being drwxrwxrwt (1777) achieve?",
    },
    choices: [
      {
        ko: "안에 만든 파일이 /tmp 의 그룹을 물려받는다",
        en: "Files created inside inherit the group of /tmp",
      },
      {
        ko: "누구나 파일을 만들 수 있지만, 남의 파일은 지우거나 이름을 바꿀 수 없다",
        en: "Anyone can create files, but no one can remove or rename other people's files",
      },
      {
        ko: "안의 프로그램이 root 권한으로 실행된다",
        en: "Programs inside run with root privileges",
      },
      {
        ko: "누구나 다른 사람의 파일 내용을 읽을 수 있다",
        en: "Anyone can read other people's files",
      },
    ],
    answer: 1,
    explanation: {
      ko: "t 는 sticky 비트(1000)다. 디렉터리에 켜면 그 안의 파일은 파일 소유자, 디렉터리 소유자, 특권 프로세스만 지우거나 이름을 바꿀 수 있다(inode(7)). 그룹을 물려받는 것은 디렉터리의 setgid 다.",
      en: "t is the sticky bit (1000). On a directory, a file inside can be removed or renamed only by the file's owner, the directory's owner or a privileged process (inode(7)). Inheriting the group is what setgid on a directory does.",
    },
  },
  {
    prompt: {
      ko: "자바에서 chmod 640 report.txt 와 같은 일을 하려면 Files.setPosixFilePermissions(path, PosixFilePermissions.fromString(?)) 의 ? 자리에 무엇을 넣나?",
      en: "To do the same as chmod 640 report.txt in Java, what goes in place of ? in Files.setPosixFilePermissions(path, PosixFilePermissions.fromString(?))?",
    },
    choices: [
      { ko: '"640"', en: '"640"' },
      { ko: '"rwxr-----"', en: '"rwxr-----"' },
      { ko: '"rw-r-----"', en: '"rw-r-----"' },
      { ko: '"r--rw----"', en: '"r--rw----"' },
    ],
    answer: 2,
    explanation: {
      ko: 'fromString 은 ls -l 과 같은 아홉 글자(소유자, 그룹, 그 밖 순서)를 받는다. 640 은 rw- r-- --- 이다. 아홉 글자로 바꿀 수 없는 문자열("640" 같은 숫자)에는 IllegalArgumentException 을 던진다.',
      en: 'fromString takes the same nine characters as ls -l (owner, group, others). 640 is rw- r-- ---. A string that cannot be converted, such as the number "640", throws IllegalArgumentException.',
    },
  },
];

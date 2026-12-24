// "이름 바꾸기와 바꿔치기: rename, current 배포, 로그 교체" 확인 퀴즈 (OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const RENAME_ATOMIC_REPLACE_AND_LOGROTATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버가 app.log 를 열어 쓰는 동안 mv app.log app.log.1 과 touch app.log 를 실행했습니다. 서버가 파일을 다시 열지 않았다면 다음 로그 줄은 어디에 쌓이나요?",
      en: "While a server writes to app.log, you run mv app.log app.log.1 and touch app.log without making the server reopen the file. Where does the next log line go?",
    },
    choices: [
      { ko: "새로 만든 app.log", en: "The newly created app.log" },
      { ko: "두 파일 모두에 동시에 기록된다.", en: "Both files at once" },
      { ko: "이름이 바뀐 app.log.1", en: "The renamed app.log.1" },
      { ko: "이름이 바뀌어 쓰기 오류가 난다.", en: "Nowhere; the write fails with an error." },
    ],
    answer: 2,
    explanation: {
      ko: "열린 파일 서술자는 이름이 아니라 inode 를 가리킵니다. mv 는 이름표만 고치므로 서버가 파일을 다시 열기 전까지 줄은 app.log.1 에 계속 쌓입니다.",
      en: "An open file descriptor points to the inode, not the name. mv edits only the directory entry, so writes continue going to app.log.1 until the server reopens app.log.",
    },
  },
  {
    prompt: {
      ko: "ln app.conf backup.conf 로 하드 링크를 만든 뒤 sed -i s/80/90/ app.conf 를 실행했습니다. backup.conf 의 내용은?",
      en: "After running ln app.conf backup.conf, you edit with sed -i s/80/90/ app.conf. What does backup.conf contain?",
    },
    choices: [
      {
        ko: "옛 내용 80. sed -i 가 임시 파일에 쓰고 rename 으로 바꿔치기했다.",
        en: "The old 80, because sed -i wrote a temp file and atomically renamed it over app.conf.",
      },
      {
        ko: "새 내용 90. 하드 링크는 언제나 같은 내용을 보인다.",
        en: "The new 90, because hard links always stay identical.",
      },
      {
        ko: "0바이트 빈 파일이 된다.",
        en: "An empty 0-byte file.",
      },
      {
        ko: "링크가 끊어져 열 수 없다.",
        en: "It cannot be opened because the link broke.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "sed -i 는 새 임시 파일에 쓰고 rename 으로 app.conf 이름만 새 inode 로 바꿔치기합니다. 그래서 backup.conf 는 옛 inode 에 그대로 남아 80 을 유지합니다.",
      en: "sed -i writes to a new temporary file and calls rename() to point app.conf at the new inode, leaving backup.conf attached to the old inode with 80.",
    },
  },
  {
    prompt: {
      ko: "원자적 바꿔치기용 임시 파일을 /tmp 가 아니라 대상 파일과 같은 디렉터리에 만들어야 하는 까닭은?",
      en: "Why should the temporary file for an atomic replace be created in the same directory as the target instead of /tmp?",
    },
    choices: [
      {
        ko: "/tmp 디렉터리에는 임시 파일을 만들 권한이 없기 때문이다.",
        en: "Because processes lack permission to create files in /tmp.",
      },
      {
        ko: "rename(2) 은 같은 마운트 안에서만 동작하고 다른 파일 시스템이면 EXDEV 로 실패하기 때문이다.",
        en: "Because rename(2) works only within the same mount and fails with EXDEV across file systems.",
      },
      {
        ko: "/tmp 파일은 쓰기가 끝나기 전에 자동으로 지워지기 때문이다.",
        en: "Because files in /tmp are deleted before writing finishes.",
      },
      {
        ko: "다른 디렉터리의 파일은 심볼릭 링크로만 옮길 수 있기 때문이다.",
        en: "Because files in another directory can only be moved as symlinks.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "원자적 이름 교체인 rename(2) 은 같은 마운트(같은 파일 시스템) 안에서만 성공합니다. /tmp 와 대상이 다른 마운트이면 EXDEV 로 실패해 복사로 넘어가 원자성이 깨집니다.",
      en: "Atomic rename(2) succeeds only within the same mount. If /tmp is on a different mount, rename fails with EXDEV and falling back to copy loses atomicity.",
    },
  },
  {
    prompt: {
      ko: "배포용 디렉터리 링크 current -> rel/1 을 rel/2 로 빈틈없이 바꾸려는 명령으로 가장 안전한 것은?",
      en: "Which command sequence most safely switches deploy symlink current -> rel/1 to rel/2 atomically?",
    },
    choices: [
      { ko: "ln -s rel/2 current", en: "ln -s rel/2 current" },
      { ko: "rm current && ln -s rel/2 current", en: "rm current && ln -s rel/2 current" },
      {
        ko: "ln -s rel/2 current.tmp && mv -T current.tmp current",
        en: "ln -s rel/2 current.tmp && mv -T current.tmp current",
      },
      { ko: "mv rel/2 current", en: "mv rel/2 current" },
    ],
    answer: 2,
    explanation: {
      ko: "ln -s rel/2 current 는 rel/1 안에 링크 2 를 만들고, rm 뒤 생성은 current 가 없는 틈이 생깁니다. 임시 링크를 만들고 mv -T 로 rename 해야 구현과 무관하게 원자 전환됩니다.",
      en: "ln -s rel/2 current creates rel/1/2, and rm then ln leaves a window with no current. Creating current.tmp and swapping with mv -T guarantees an atomic rename.",
    },
  },
];

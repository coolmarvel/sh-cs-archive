// "inode 와 하드 링크, 심볼릭 링크" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_INODE_LINKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "echo hi > a; ln a b; rm a 를 차례로 쳤습니다. 지금 맞는 것은?",
      en: "You ran echo hi > a; ln a b; rm a in this order. What is true now?",
    },
    choices: [
      {
        ko: "b 도 열리지 않는다. 원본인 a 가 사라졌기 때문이다.",
        en: "b cannot be opened either, because the original a is gone.",
      },
      {
        ko: "b 는 열리지만 링크 수는 2 로 남아 있다.",
        en: "b can be opened, but the link count is still 2.",
      },
      {
        ko: "b 로 hi 를 읽을 수 있고 링크 수는 1 이다.",
        en: "b still reads hi, and the link count is 1.",
      },
      {
        ko: "b 는 처음부터 복사본이라 inode 번호가 a 와 달랐다.",
        en: "b was a copy from the start, with a different inode number from a.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "하드 링크는 같은 inode 에 이름을 하나 더 적은 것이고 원본의 구분이 없습니다. rm 은 이름 하나를 지우고 링크 수를 2 에서 1 로 줄입니다.",
      en: "A hard link is one more name for the same inode, and neither name is the original. rm removes one name and lowers the link count from 2 to 1.",
    },
  },
  {
    prompt: {
      ko: "서버가 쓰던 20GB 로그를 rm 으로 지웠는데 df 의 사용량이 그대로입니다. du 로도 큰 파일이 보이지 않습니다. 무엇을 해야 할까요?",
      en: "You removed a 20 GB log that a server was writing, but df shows the same usage, and du finds no large file. What should you do?",
    },
    choices: [
      {
        ko: "lsof +L1 로 파일을 열고 있는 프로세스를 찾아 다시 열게 하거나 다시 띄운다.",
        en: "Find the process that has it open with lsof +L1, then make it reopen the file or restart it.",
      },
      {
        ko: "rm -f 로 한 번 더 지운다.",
        en: "Remove it once more with rm -f.",
      },
      {
        ko: "df 의 값이 늦게 바뀌는 것이니 기다린다.",
        en: "Wait, because df updates late.",
      },
      {
        ko: "같은 이름의 빈 파일을 만들어 덮어쓴다.",
        en: "Create an empty file with the same name to overwrite it.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이름이 없어져도 연 프로세스가 있으면 inode 와 블록은 남습니다. du 는 이름을 따라가므로 못 보고, df 는 블록을 세므로 그대로입니다. 같은 이름으로 만든 파일은 다른 inode 라 소용이 없습니다.",
      en: "The inode and its blocks stay while a process has the file open, even with no name left. du follows names and misses it; df counts blocks and does not change. A new file with the same name is a different inode and does not help.",
    },
  },
  {
    prompt: {
      ko: "/srv 에서 ln -s app/conf/app.conf app/current.conf 를 치고, 그 자리에서 cat app/current.conf 를 쳤습니다. 어느 파일을 찾을까요?",
      en: "In /srv you ran ln -s app/conf/app.conf app/current.conf, then cat app/current.conf in the same place. Which file does it look for?",
    },
    choices: [
      { ko: "/srv/app/conf/app.conf", en: "/srv/app/conf/app.conf" },
      { ko: "/app/conf/app.conf", en: "/app/conf/app.conf" },
      {
        ko: "cat 을 친 디렉터리에 따라 달라진다.",
        en: "It depends on the directory where you run cat.",
      },
      { ko: "/srv/app/app/conf/app.conf", en: "/srv/app/app/conf/app.conf" },
    ],
    answer: 3,
    explanation: {
      ko: "링크에 적힌 상대 경로는 링크가 놓인 디렉터리 /srv/app 에서 셉니다. conf/app.conf 라고 적거나 ln -sr 을 써야 합니다.",
      en: "A relative path in a link starts in the directory that holds the link, /srv/app. Write conf/app.conf, or use ln -sr.",
    },
  },
  {
    prompt: {
      ko: "ext4 에서 디렉터리 d 안에 디렉터리 3개와 일반 파일 2개가 있습니다. d 의 링크 수는?",
      en: "On ext4, directory d contains 3 directories and 2 regular files. What is the link count of d?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
      { ko: "7", en: "7" },
    ],
    answer: 1,
    explanation: {
      ko: "부모에 적힌 이름 d, 자기 안의 점 하나, 하위 디렉터리 셋 안의 점 둘을 더해 1 + 1 + 3 = 5 입니다. 일반 파일은 d 를 가리키지 않으므로 세지 않습니다.",
      en: "The name d in the parent, the single dot inside d, and the double dots inside the three subdirectories: 1 + 1 + 3 = 5. Regular files do not point back at d, so they are not counted.",
    },
  },
  {
    prompt: {
      ko: "서버가 app.log 를 열어 쓰는 동안 mv app.log app.log.1 을 하고 touch app.log 를 했습니다. 서버의 다음 줄은 어디에 쌓일까요? 서버는 파일을 다시 열지 않았습니다.",
      en: "While a server writes to app.log, you run mv app.log app.log.1 and then touch app.log. Where does the server's next line go? The server has not reopened the file.",
    },
    choices: [
      { ko: "새 app.log", en: "The new app.log" },
      {
        ko: "두 파일 모두",
        en: "Both files",
      },
      { ko: "app.log.1", en: "app.log.1" },
      {
        ko: "아무 데도 아니다. 쓰기가 오류로 끝난다.",
        en: "Nowhere. The write fails with an error.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "열린 서술자는 이름이 아니라 inode 를 가리킵니다. mv 는 이름만 바꾸므로 줄은 이름이 바뀐 파일로 갑니다. 새 app.log 로 보내려면 서버가 파일을 다시 열어야 합니다.",
      en: "An open descriptor refers to the inode, not the name. mv changes only the name, so the line goes to the renamed file. To send lines to the new app.log, the server has to reopen it.",
    },
  },
  {
    prompt: {
      ko: "ln app.conf backup.conf 로 백업해 두고 sed -i s/80/90/ app.conf 로 고쳤습니다. backup.conf 의 내용은?",
      en: "You made a backup with ln app.conf backup.conf, then edited with sed -i s/80/90/ app.conf. What does backup.conf contain?",
    },
    choices: [
      {
        ko: "옛 내용 80. sed -i 가 새 파일을 만들어 이름을 바꿔치기했다.",
        en: "The old 80. sed -i wrote a new file and put it under the name.",
      },
      {
        ko: "새 내용 90. 하드 링크는 늘 같은 내용을 보인다.",
        en: "The new 90. Hard links always show the same contents.",
      },
      {
        ko: "빈 파일. 옛 inode 가 지워졌다.",
        en: "Nothing. The old inode was removed.",
      },
      {
        ko: "열 수 없다. 링크가 끊어졌다.",
        en: "It cannot be opened. The link is broken.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "sed -i 는 임시 파일에 쓰고 rename 으로 이름을 옮깁니다. app.conf 는 새 inode 가 되고, backup.conf 는 옛 inode 를 계속 가리킵니다. echo 로 덮어썼다면 같은 inode 라 백업도 함께 바뀌었을 것입니다.",
      en: "sed -i writes a temporary file and renames it. app.conf becomes a new inode, and backup.conf keeps pointing at the old one. Had you overwritten the file with echo, the inode would be the same and the backup would have changed too.",
    },
  },
  {
    prompt: {
      ko: '/tmp 와 /srv 는 서로 다른 파일 시스템입니다. /tmp 에 만든 임시 파일을 Files.move(tmp, Path.of("/srv/app.conf"), ATOMIC_MOVE) 로 옮기면?',
      en: '/tmp and /srv are different file systems. What happens when you move a temporary file from /tmp with Files.move(tmp, Path.of("/srv/app.conf"), ATOMIC_MOVE)?',
    },
    choices: [
      {
        ko: "복사한 뒤 원본을 지우므로 잘 된다.",
        en: "It works, by copying and then deleting the original.",
      },
      {
        ko: "/srv/app.conf 가 /tmp 의 파일을 가리키는 심볼릭 링크가 된다.",
        en: "/srv/app.conf becomes a symbolic link to the file in /tmp.",
      },
      {
        ko: "두 이름이 같은 inode 를 가리키게 된다.",
        en: "Both names end up pointing at the same inode.",
      },
      {
        ko: "AtomicMoveNotSupportedException 이 난다.",
        en: "It throws AtomicMoveNotSupportedException.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "rename 은 한 파일 시스템 안에서만 되고, 밖으로 나가면 EXDEV 로 실패합니다. 복사는 원자적일 수 없으니 자바는 예외를 던집니다. 임시 파일을 대상과 같은 디렉터리에 만들면 됩니다.",
      en: "rename works only inside one file system and fails with EXDEV across two. A copy cannot be atomic, so Java throws an exception. Create the temporary file in the same directory as the target.",
    },
  },
];

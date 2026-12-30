// "함께 쓰는 폴더: 새 파일의 그룹은 어디서 오나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SHARED_FOLDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "`drwxrwx--- root dev /srv/team` 안에 lee 가 파일을 만들었다. lee 의 기본 그룹은 lee 이고 dev 에도 들어 있다. 새 파일의 그룹은?",
      en: "lee makes a file inside `drwxrwx--- root dev /srv/team`. lee's primary group is lee, and lee is also in dev. What is the group of the new file?",
    },
    choices: [
      { ko: "dev", en: "dev" },
      { ko: "lee", en: "lee" },
      { ko: "root", en: "root" },
      { ko: "없음", en: "None" },
    ],
    answer: 1,
    explanation: {
      ko: "폴더에 s 가 없으니 만든 사람의 기본 그룹을 따릅니다. `drwxrws---` 였다면 dev 가 되었을 것입니다.",
      en: "The folder has no s, so the file follows the maker's primary group. With `drwxrws---` it would have been dev.",
    },
  },
  {
    prompt: {
      ko: "쓰던 폴더에 뒤늦게 `chmod g+s` 를 켰다. 전부터 그 안에 있던 파일의 그룹은?",
      en: "`chmod g+s` is turned on for a folder already in use. What about the group of files that were there before?",
    },
    choices: [
      { ko: "모두 폴더의 그룹으로 바뀐다", en: "All change to the folder's group" },
      { ko: "다음에 고칠 때 바뀐다", en: "It changes the next time they are edited" },
      { ko: "임자가 다시 로그인하면 바뀐다", en: "It changes once the owner logs in again" },
      { ko: "그대로다. 따로 바꿔야 한다", en: "It stays, and has to be changed separately" },
    ],
    answer: 3,
    explanation: {
      ko: "물려받는 것은 새로 만드는 순간뿐입니다. 있던 것은 `sudo chgrp -R dev /srv/team` 으로 한 번 고쳐 둡니다.",
      en: "Inheriting happens only at the moment something is made. Fix what was already there once with `sudo chgrp -R dev /srv/team`.",
    },
  },
  {
    prompt: {
      ko: "s 가 켜진 폴더에 lee 가 홈의 보고서를 `mv` 로 넣었다. 그룹은 여전히 lee 다. 까닭은?",
      en: "lee moves a report from the home folder into a folder with s on, using `mv`. Its group is still lee. Why?",
    },
    choices: [
      {
        ko: "`mv` 는 파일의 임자와 그룹을 그대로 지킨다",
        en: "`mv` keeps the file's owner and group",
      },
      { ko: "s 는 root 가 만든 파일에만 듣는다", en: "s only works for files made by root" },
      { ko: "보고서가 너무 크다", en: "The report is too large" },
      { ko: "umask 가 022 다", en: "The umask is 022" },
    ],
    answer: 0,
    explanation: {
      ko: "`cp` 로 넣으면 새 파일이 생기니 폴더의 그룹을 받습니다. 이미 옮겼다면 `chgrp dev` 로 바꿉니다.",
      en: "With `cp` a new file is made, and it receives the folder's group. If it has been moved already, change it with `chgrp dev`.",
    },
  },
  {
    prompt: {
      ko: "s 가 켜진 폴더에 서비스가 만드는 파일이 서비스의 umask 022 때문에 `-rw-r--r-- shop dev` 가 된다. dev 의 사람들도 고칠 수 있게 폴더 쪽에서 손보려면?",
      en: "In a folder with s on, a service's umask of 022 makes its files come out as `-rw-r--r-- shop dev`. How can the folder make them editable for the people in dev?",
    },
    choices: [
      { ko: "폴더의 임자를 dev 로 바꾼다", en: "Change the folder's owner to dev" },
      { ko: "폴더에 s 를 한 번 더 켠다", en: "Turn the s on once more" },
      {
        ko: "기본 ACL 을 두어 새 파일의 그룹 칸에 w 를 준다",
        en: "Set a default ACL that gives new files a w in the group cell",
      },
      { ko: "사람들의 umask 를 002 로 바꾼다", en: "Change the umask of those people to 002" },
    ],
    answer: 2,
    explanation: {
      ko: "그룹은 맞고 w 만 빠진 것입니다. `setfacl -d -m g::rwx` 를 걸면 그 폴더에서는 umask 를 쓰지 않습니다.",
      en: "The group is right, only the w is missing. After `setfacl -d -m g::rwx`, the umask is not used in that folder.",
    },
  },
];

// "이름은 파일 밖에: 디렉터리 표와 inode" 확인 퀴즈 (OS-020)
import type { QuizQuestion } from "@/lib/quiz";

export const INODE_AND_DIRECTORY_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스 파일의 inode 안에 들어 있지 않은 정보는 무엇인가요?",
      en: "Which piece of information is NOT stored inside a Linux file's inode?",
    },
    choices: [
      { ko: "파일 권한과 소유자", en: "File permissions and owner" },
      { ko: "파일 이름", en: "The file name" },
      { ko: "파일 크기와 링크 수", en: "File size and link count" },
      {
        ko: "데이터 블록 위치와 시각(mtime, ctime)",
        en: "Data block locations and timestamps (mtime, ctime)",
      },
    ],
    answer: 1,
    explanation: {
      ko: "파일 이름은 inode 가 아니라 디렉터리 표에 이름과 inode 번호의 짝으로 저장됩니다. 그래서 inode 번호만 알면 디렉터리를 훑어야 이름을 찾을 수 있습니다.",
      en: "File names live in directory tables paired with inode numbers, not inside the inode. Knowing only an inode number requires scanning directories to find its name.",
    },
  },
  {
    prompt: {
      ko: "df -h 로 보면 디스크 공간이 40% 남아 있는데 새 파일을 만들면 No space left on device 오류가 납니다. 가장 먼저 확인할 명령은?",
      en: "df -h shows 40% free disk space, yet creating a new file fails with No space left on device. Which command should you check first?",
    },
    choices: [
      { ko: "df -i 로 남은 inode 수를 확인한다.", en: "Run df -i to check remaining free inodes." },
      {
        ko: "chmod 로 디렉터리 실행 권한을 추가한다.",
        en: "Add execute permission to the directory with chmod.",
      },
      { ko: "ls -la 로 숨김 파일 크기를 합산한다.", en: "Sum hidden file sizes with ls -la." },
      {
        ko: "inode 번호가 65,535 를 넘었는지 확인한다.",
        en: "Check whether inode numbers exceeded 65,535.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "작은 파일이 아주 많아 ext4 에 미리 정해진 inode 가 다 떨어지면 데이터 블록이 남아 있어도 ENOSPC 오류가 납니다. df -i 와 du --inodes 로 원인을 찾습니다.",
      en: "When many small files exhaust the fixed inode table on ext4, file creation fails with ENOSPC despite free blocks. Check df -i and du --inodes.",
    },
  },
  {
    prompt: {
      ko: "두 경로 /mnt/a/file1 과 /mnt/b/file2 를 ls -i 로 보니 둘 다 번호가 2112958 입니다. 두 경로가 같은 파일인지 확정하려면 무엇을 함께 봐야 하나요?",
      en: "ls -i shows inode number 2112958 for both /mnt/a/file1 and /mnt/b/file2. What else must you compare to be sure they are the same file?",
    },
    choices: [
      { ko: "파일 이름의 길이", en: "The length of each file name" },
      {
        ko: "파일 시스템의 장치 번호(stat -c %d)",
        en: "The file system device number (stat -c %d)",
      },
      { ko: "파일의 확장자", en: "The file extension" },
      { ko: "상위 디렉터리의 생성 시각", en: "The parent directory creation time" },
    ],
    answer: 1,
    explanation: {
      ko: "inode 번호는 한 파일 시스템 안에서만 유일합니다. 서로 다른 파일 시스템에도 같은 번호가 있을 수 있으므로 장치 번호와 inode 번호 쌍을 함께 비교해야 합니다.",
      en: "Inode numbers are unique only within one file system. Different file systems can share the same number, so you must compare both device number and inode number.",
    },
  },
  {
    prompt: {
      ko: "파일 f1 을 지운 뒤 f2 를 만들었더니 둘의 inode 번호가 같았습니다. 이 현상에 대한 옳은 설명은?",
      en: "After removing f1 and creating f2, both had the same inode number. What does this mean?",
    },
    choices: [
      {
        ko: "f2 가 f1 의 옛 내용을 자동으로 물려받았다.",
        en: "f2 automatically inherited f1's old contents.",
      },
      { ko: "f1 이 아직 지워지지 않고 남아 있다.", en: "f1 was never deleted and still exists." },
      {
        ko: "지워진 파일의 번호가 빈 자리로 돌아가 새 파일에 재사용되었다.",
        en: "The freed inode number returned to the pool and was reused for the new file.",
      },
      {
        ko: "ext4 의 버그이므로 fsck 를 돌려야 한다.",
        en: "It is an ext4 bug that requires running fsck.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "링크 수와 열린 수가 모두 0 이 되어 해제된 inode 번호는 다시 할당될 수 있습니다. 번호 일치로 같은 파일임을 판별하려면 두 이름이 동시에 존재해야 합니다.",
      en: "Once links and opens both reach 0, the freed inode number can be assigned to a new file. Equal inode numbers identify the same file only when both names exist simultaneously.",
    },
  },
];

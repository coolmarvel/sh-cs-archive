// 윈도우 드라이브와 경로 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_PATHS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "프로세스의 현재 디렉터리는 C:\\Users\\sh, D: 의 마지막 현재 디렉터리는 D:\\data 다. D:report.txt 는 어느 파일인가?",
      en: "The process's current directory is C:\\Users\\sh, and D:'s last current directory is D:\\data. Which file is D:report.txt?",
    },
    choices: [
      { ko: "D:\\report.txt", en: "D:\\report.txt" },
      { ko: "C:\\Users\\sh\\report.txt", en: "C:\\Users\\sh\\report.txt" },
      { ko: "D:\\data\\report.txt", en: "D:\\data\\report.txt" },
      { ko: "C:\\Users\\sh\\D\\report.txt", en: "C:\\Users\\sh\\D\\report.txt" },
    ],
    answer: 2,
    explanation: {
      ko: "드라이브 문자와 콜론 뒤에 \\ 가 없으면 그 드라이브의 현재 디렉터리 기준 상대 경로다. 윈도우는 명령 셸에서 드라이브마다 마지막으로 정한 현재 디렉터리를 따로 기억하므로 D:\\data 가 붙는다.",
      en: "A drive letter and colon with no \\ after them make a path relative to that drive's current directory. Windows separately remembers the last current directory set for each drive from the command shell, so D:\\data is applied.",
    },
  },
  {
    prompt: {
      ko: "C:\\Users\\sh\\..\\Public//notes.txt. 를 정규화하면?",
      en: "What does C:\\Users\\sh\\..\\Public//notes.txt. normalize to?",
    },
    choices: [
      { ko: "C:\\Users\\sh\\Public\\notes.txt", en: "C:\\Users\\sh\\Public\\notes.txt" },
      { ko: "C:\\Users\\Public\\notes.txt.", en: "C:\\Users\\Public\\notes.txt." },
      { ko: "C:\\Users\\Public\\notes.txt", en: "C:\\Users\\Public\\notes.txt" },
      { ko: "C:\\Public\\notes.txt", en: "C:\\Public\\notes.txt" },
    ],
    answer: 2,
    explanation: {
      ko: "구분자 정리에서 / 는 \\ 로 바뀌고 겹친 \\ 는 하나가 된다. .. 은 바로 앞 조각 sh 와 함께 지워지고, 경로가 \\ 로 끝나지 않으므로 끝의 마침표도 잘린다.",
      en: "Canonicalizing separators turns / into \\ and collapses the repeated \\. The .. is removed together with the segment before it, sh, and because the path does not end in \\, the trailing period is trimmed.",
    },
  },
  {
    prompt: {
      ko: "끝에 마침표가 있는 이름 hidden. 을 열 수 있는 경로는?",
      en: "Which path can open a file whose name, hidden., ends in a period?",
    },
    choices: [
      { ko: "C:\\temp\\hidden.", en: "C:\\temp\\hidden." },
      { ko: "C:/temp/hidden.", en: "C:/temp/hidden." },
      { ko: "\\\\.\\C:\\temp\\hidden.", en: "\\\\.\\C:\\temp\\hidden." },
      { ko: "\\\\?\\C:\\temp\\hidden.", en: "\\\\?\\C:\\temp\\hidden." },
    ],
    answer: 3,
    explanation: {
      ko: "정확히 \\\\?\\ 로 시작하는 경로만 정규화를 건너뛴다. 다른 경로는 정규화의 끝 글자 자르기에서 마침표가 사라진다. \\\\.\\ 경로도 정규화를 거친다.",
      en: "Only a path starting exactly with \\\\?\\ skips normalization. Any other path loses the period in the trim step. A \\\\.\\ path is normalized too.",
    },
  },
  {
    prompt: {
      ko: "D: 볼륨을 C:\\Mnt\\DDrive 에 탑재된 폴더로 연결하려 한다. C:\\Mnt\\DDrive 는 어때야 하나?",
      en: "You want to attach the D: volume as a mounted folder at C:\\Mnt\\DDrive. What must C:\\Mnt\\DDrive be?",
    },
    choices: [
      {
        ko: "NTFS 볼륨에 있는 빈 폴더 (볼륨의 루트는 안 된다)",
        en: "An empty folder on an NTFS volume (not the root of the volume)",
      },
      {
        ko: "내용이 있어도 된다. 연결하는 동안 가려진다",
        en: "It may have contents; they are hidden while attached",
      },
      { ko: "D: 와 같은 볼륨의 폴더", en: "A folder on the same volume as D:" },
      { ko: "FAT32 볼륨에 있는 폴더", en: "A folder on a FAT32 volume" },
    ],
    answer: 0,
    explanation: {
      ko: "윈도우는 NTFS 볼륨의 루트가 아닌 빈 폴더만 탑재된 폴더로 만들 수 있다. 내용이 있는 디렉터리에 붙여 원래 내용을 가리는 것은 리눅스 마운트의 성질이다.",
      en: "Windows can make a mounted folder only from an empty folder, other than the root, on an NTFS volume. Mounting over a directory with contents and hiding them is how Linux mounts behave.",
    },
  },
  {
    prompt: {
      ko: "64비트 윈도우에서 32비트 프로그램이 C:\\Windows\\System32 에 있는 DLL 을 열면 실제로 어느 폴더에 접근하나?",
      en: "On 64-bit Windows, a 32-bit program opens a DLL in C:\\Windows\\System32. Which folder is actually accessed?",
    },
    choices: [
      { ko: "C:\\Windows\\System32", en: "C:\\Windows\\System32" },
      { ko: "C:\\Windows\\SysWOW64", en: "C:\\Windows\\SysWOW64" },
      { ko: "C:\\Windows\\Sysnative", en: "C:\\Windows\\Sysnative" },
      { ko: "C:\\Program Files (x86)", en: "C:\\Program Files (x86)" },
    ],
    answer: 1,
    explanation: {
      ko: "64비트 윈도우의 System32 는 64비트 프로그램용이다. WOW64 파일 시스템 리디렉터가 32비트 프로그램의 접근을 SysWOW64 로 돌린다. 진짜 System32 가 필요하면 32비트 프로그램은 Sysnative 를 쓴다.",
      en: "On 64-bit Windows, System32 is for 64-bit programs. The WOW64 file system redirector sends a 32-bit program's access to SysWOW64. A 32-bit program that needs the real System32 uses Sysnative.",
    },
  },
  {
    prompt: {
      ko: '자바 코드 new File("C:\\temp\\new.txt") 의 문제는?',
      en: 'What is wrong with the Java code new File("C:\\temp\\new.txt")?',
    },
    choices: [
      { ko: "윈도우는 C: 뒤에 \\ 를 허용하지 않는다", en: "Windows does not allow \\ after C:" },
      {
        ko: "\\t 는 탭, \\n 은 줄바꿈으로 읽혀 다른 경로가 된다",
        en: "\\t is read as a tab and \\n as a newline, so it is a different path",
      },
      { ko: "컴파일 오류가 난다", en: "It does not compile" },
      { ko: "문제없다", en: "Nothing is wrong" },
    ],
    answer: 1,
    explanation: {
      ko: '자바 문자열에서 \\ 는 escape 를 시작한다. \\t, \\n 은 올바른 escape 라 컴파일은 되지만 경로에 탭과 줄바꿈이 들어간다. "C:\\\\temp\\\\new.txt" 처럼 두 번 쓰거나 "C:/temp/new.txt" 처럼 / 를 쓴다.',
      en: 'In a Java string \\ starts an escape. \\t and \\n are valid escapes, so the code compiles, but the path contains a tab and a newline. Write "C:\\\\temp\\\\new.txt" or use / as in "C:/temp/new.txt".',
    },
  },
];

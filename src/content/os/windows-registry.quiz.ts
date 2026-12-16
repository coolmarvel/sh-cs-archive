// 윈도우 레지스트리 구조 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_REGISTRY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "사용자 user 가 로그온해 있다. 이 사용자의 HKCU(HKEY_CURRENT_USER) 내용은 디스크의 어느 하이브 파일에 저장되나?",
      en: "User user is signed in. Which hive file on disk holds the contents of this user's HKCU (HKEY_CURRENT_USER)?",
    },
    choices: [
      {
        ko: "%SystemRoot%\\System32\\config\\SOFTWARE",
        en: "%SystemRoot%\\System32\\config\\SOFTWARE",
      },
      { ko: "사용자 프로필 폴더의 NTUSER.DAT", en: "NTUSER.DAT in the user's profile folder" },
      {
        ko: "프로필의 AppData\\Local\\Microsoft\\Windows\\UsrClass.dat",
        en: "AppData\\Local\\Microsoft\\Windows\\UsrClass.dat in the profile",
      },
      { ko: "%SystemRoot%\\System32\\config\\SAM", en: "%SystemRoot%\\System32\\config\\SAM" },
    ],
    answer: 1,
    explanation: {
      ko: "HKCU 는 HKEY_USERS\\<사용자 SID> 를 비추는 보기이고, 그 키는 로그온할 때 프로필 폴더의 NTUSER.DAT 파일에서 불러온 하이브다(hivelist 키에서 확인할 수 있다). UsrClass.dat 는 같은 사용자의 HKU\\<SID>_Classes, 곧 HKCU\\Software\\Classes 쪽만 담는다. SOFTWARE 와 SAM 은 HKLM 의 하이브로 컴퓨터 전체의 설치 정보와 로컬 계정 정보다.",
      en: "HKCU is a view onto HKEY_USERS\\<user SID>, and that key is a hive loaded at sign-in from the NTUSER.DAT file in the profile folder (the hivelist key shows it). UsrClass.dat holds only the same user's HKU\\<SID>_Classes, which appears as HKCU\\Software\\Classes. SOFTWARE and SAM are HKLM hives: the computer's installed software and its local accounts.",
    },
  },
  {
    prompt: {
      ko: "HKCU\\Software\\Classes\\.txt 의 기본값은 MyEditor.txt, HKLM\\Software\\Classes\\.txt 의 기본값은 txtfile 이다. 이 사용자로 실행한 프로그램이 HKCR\\.txt 의 기본값을 읽으면?",
      en: "The default value of HKCU\\Software\\Classes\\.txt is MyEditor.txt and that of HKLM\\Software\\Classes\\.txt is txtfile. What does a program run as this user get when it reads the default value of HKCR\\.txt?",
    },
    choices: [
      { ko: "MyEditor.txt", en: "MyEditor.txt" },
      { ko: "txtfile", en: "txtfile" },
      { ko: "두 값을 이은 MyEditor.txt;txtfile", en: "Both joined, MyEditor.txt;txtfile" },
      { ko: "같은 키가 두 곳에 있어 오류", en: "An error, because the key exists in two places" },
    ],
    answer: 0,
    explanation: {
      ko: "HKCR 는 HKLM\\Software\\Classes 와 HKCU\\Software\\Classes 를 합친 보기이고, 같은 키가 양쪽에 있으면 사용자 쪽이 이긴다(Merged View of HKEY_CLASSES_ROOT. CLSID 처럼 문서가 따로 꼽은 키만 바로 아래 하위 키를 합친다). 그래서 관리자 권한 없이도 자기 계정에서만 쓰는 파일 연결로 컴퓨터 기본값을 덮을 수 있다. HKCU 쪽에 키가 없는 .log 같은 확장자는 HKLM 쪽 값을 읽는다.",
      en: "HKCR is a view merging HKLM\\Software\\Classes and HKCU\\Software\\Classes, and when the same key exists on both sides the user side wins (Merged View of HKEY_CLASSES_ROOT; only keys the page lists, such as CLSID, have their immediate subkeys merged). That is how a user without administrator rights can override the computer's default with an association for their own account. An extension with no key on the HKCU side, such as .log, reads the HKLM value.",
    },
  },
  {
    prompt: {
      ko: "64비트 윈도우에서 32비트 프로그램이 접근 플래그 없이 HKLM\\SOFTWARE\\ExampleApp 을 열고 InstallDir 값을 읽는다. 실제로 읽히는 키는?",
      en: "On 64-bit Windows, a 32-bit program opens HKLM\\SOFTWARE\\ExampleApp with no extra flags and reads the InstallDir value. Which key is actually read?",
    },
    choices: [
      { ko: "HKLM\\SOFTWARE\\ExampleApp", en: "HKLM\\SOFTWARE\\ExampleApp" },
      {
        ko: "HKLM\\SOFTWARE\\WOW6432Node\\ExampleApp",
        en: "HKLM\\SOFTWARE\\WOW6432Node\\ExampleApp",
      },
      { ko: "HKCU\\Software\\ExampleApp", en: "HKCU\\Software\\ExampleApp" },
      {
        ko: "32비트 프로그램은 HKLM 을 읽을 수 없어 오류",
        en: "None: 32-bit programs cannot read HKLM, so it fails",
      },
    ],
    answer: 1,
    explanation: {
      ko: "WOW64 의 레지스트리 리디렉터가 32비트 프로그램의 HKLM\\SOFTWARE 접근을 32비트 보기의 실제 위치인 HKLM\\SOFTWARE\\WOW6432Node 로 바꿔 보낸다. 프로그램에게는 투명해서 키 이름은 원래 이름 그대로 보인다. 64비트 보기를 읽으려면 KEY_WOW64_64KEY 를 더해 열고, WOW6432Node 를 직접 여는 것은 문서가 권하지 않는다.",
      en: "WOW64's registry redirector sends a 32-bit program's access to HKLM\\SOFTWARE to HKLM\\SOFTWARE\\WOW6432Node, the physical location of the 32-bit view. It is transparent to the program, which still sees the original key name. To read the 64-bit view, open the key with KEY_WOW64_64KEY; the documentation advises against opening WOW6432Node directly.",
    },
  },
  {
    prompt: {
      ko: "PowerShell 에서 reg add HKCU\\Environment /v Path /d '%USERPROFILE%\\bin' /f 를 실행했다(/t 없음). 원래 Path 의 종류는 REG_EXPAND_SZ 였다. 실행 뒤 Path 값은?",
      en: "In PowerShell you run reg add HKCU\\Environment /v Path /d '%USERPROFILE%\\bin' /f (no /t). Path used to be REG_EXPAND_SZ. What is the Path value afterwards?",
    },
    choices: [
      {
        ko: "REG_EXPAND_SZ 그대로, 원래 값 뒤에 %USERPROFILE%\\bin 이 더해짐",
        en: "Still REG_EXPAND_SZ, with %USERPROFILE%\\bin appended to the old value",
      },
      {
        ko: "REG_EXPAND_SZ 그대로, 값은 %USERPROFILE%\\bin 하나",
        en: "Still REG_EXPAND_SZ, holding only %USERPROFILE%\\bin",
      },
      {
        ko: "REG_SZ 로 바뀌고 값은 %USERPROFILE%\\bin 하나라서, 새 프로세스에서 참조가 펼쳐지지 않음",
        en: "Changed to REG_SZ holding only %USERPROFILE%\\bin, so new processes do not expand the reference",
      },
      {
        ko: "같은 이름의 값이 있어 reg add 가 거부됨",
        en: "reg add refuses because a value with that name exists",
      },
    ],
    answer: 2,
    explanation: {
      ko: "reg add 는 /t 를 생략하면 REG_SZ 로 간주하고(reg add /? 도움말), /d 는 값 전체를 바꾸며, /f 는 덮어쓸지 묻지 않는다. PowerShell 은 작은따옴표 안의 %USERPROFILE% 을 펼치지 않으므로 참조 글자가 그대로 저장되지만, 종류가 REG_SZ 라서 펼쳐야 할 참조로 다뤄지지 않는다. 원래 Path 의 폴더들도 사라진다. 참조를 남기려면 /t REG_EXPAND_SZ 가 필요하고, 환경 변수는 환경 변수 창이나 setx 처럼 바꾼 뒤 알려 주는 도구로 바꾸는 편이 안전하다.",
      en: "Without /t, reg add assumes REG_SZ (the reg add /? help text), /d replaces the whole value and /f skips the overwrite prompt. PowerShell does not expand %USERPROFILE% inside single quotes, so the reference characters are stored as typed, but with type REG_SZ they are not treated as a reference to expand. The folders in the old Path are lost too. Keeping the reference needs /t REG_EXPAND_SZ, and environment variables are safer to change with tools that announce the change, such as the Environment Variables window or setx.",
    },
  },
  {
    prompt: {
      ko: "regedit 의 다섯 뿌리 키 가운데, 다른 키를 비추는 보기가 아니라 데이터를 직접 담는 진짜 뿌리 두 개는?",
      en: "Of the five root keys in regedit, which two are real roots that hold data directly rather than views onto other keys?",
    },
    choices: [
      {
        ko: "HKEY_CURRENT_USER 와 HKEY_CLASSES_ROOT",
        en: "HKEY_CURRENT_USER and HKEY_CLASSES_ROOT",
      },
      {
        ko: "HKEY_LOCAL_MACHINE 과 HKEY_CURRENT_CONFIG",
        en: "HKEY_LOCAL_MACHINE and HKEY_CURRENT_CONFIG",
      },
      { ko: "HKEY_LOCAL_MACHINE 과 HKEY_USERS", en: "HKEY_LOCAL_MACHINE and HKEY_USERS" },
      { ko: "HKEY_USERS 와 HKEY_CURRENT_USER", en: "HKEY_USERS and HKEY_CURRENT_USER" },
    ],
    answer: 2,
    explanation: {
      ko: "HKCU 는 HKEY_USERS\\<SID>, HKCC 는 HKLM\\SYSTEM\\CurrentControlSet\\Hardware Profiles\\Current 를 비추고, HKCR 는 HKLM 과 HKCU 의 Software\\Classes 를 합친 보기다. 커널의 레지스트리도 \\REGISTRY 아래 MACHINE 과 USER 두 가지뿐이다(hivelist 의 왼쪽 이름). 그래서 reg 명령으로 원격 컴퓨터에 접근할 때는 HKLM 과 HKU 만 쓸 수 있다.",
      en: "HKCU shows HKEY_USERS\\<SID>, HKCC shows HKLM\\SYSTEM\\CurrentControlSet\\Hardware Profiles\\Current, and HKCR merges Software\\Classes of HKLM and HKCU. The kernel's registry likewise has only two branches under \\REGISTRY, MACHINE and USER (the names on the left of hivelist). That is why the reg command can use only HKLM and HKU on a remote computer.",
    },
  },
  {
    prompt: {
      ko: "같은 HKCU\\Environment 의 Path 를 읽었는데 reg query 는 %USERPROFILE%\\bin, PowerShell 의 Get-ItemProperty 는 C:\\Users\\user\\bin 을 보여 준다. 이유는?",
      en: "Reading the same Path in HKCU\\Environment, reg query shows %USERPROFILE%\\bin while PowerShell's Get-ItemProperty shows C:\\Users\\user\\bin. Why?",
    },
    choices: [
      {
        ko: "두 도구가 서로 다른 하이브 파일을 읽기 때문",
        en: "The two tools read different hive files",
      },
      {
        ko: "값의 종류가 REG_EXPAND_SZ 이고, Get-ItemProperty 는 읽으면서 참조를 펼치지만 reg 는 저장된 글자를 그대로 보여 주기 때문",
        en: "The value is REG_EXPAND_SZ; Get-ItemProperty expands the reference as it reads, while reg shows the stored characters as they are",
      },
      {
        ko: "PowerShell 이 32비트 보기를 읽기 때문",
        en: "PowerShell reads the 32-bit view",
      },
      {
        ko: "레지스트리가 읽는 프로그램마다 다른 값을 저장해 두기 때문",
        en: "The registry stores a separate value for each program that reads it",
      },
    ],
    answer: 1,
    explanation: {
      ko: "REG_EXPAND_SZ 는 펼치지 않은 참조를 그대로 저장하고, 펼치는 것은 읽는 쪽의 몫이다(Registry Value Types). .NET 의 RegistryKey.GetValue 는 기본으로 펼치므로 그 위에서 도는 Get-ItemProperty 도 펼친 값을 보여 준다. 펼치지 않은 글자가 필요하면 DoNotExpandEnvironmentNames 옵션을 준다. HKCU\\Environment 는 WOW64 리디렉션 대상이 아니고, 두 도구 모두 같은 NTUSER.DAT 하이브를 읽는다.",
      en: "REG_EXPAND_SZ stores references unexpanded, and expanding them is the reader's job (Registry Value Types). .NET's RegistryKey.GetValue expands by default, so Get-ItemProperty, built on it, shows the expanded value. Pass DoNotExpandEnvironmentNames for the unexpanded characters. HKCU\\Environment is not redirected by WOW64, and both tools read the same NTUSER.DAT hive.",
    },
  },
];

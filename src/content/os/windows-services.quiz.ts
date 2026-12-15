// 윈도우 서비스와 프로세스 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOWS_SERVICES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "LanmanWorkstation 이 돌고 있다. 이 서비스에 의존하는 SessionEnv 는 돌고 있고 Netlogon 은 멈춰 있다. 관리자 명령 프롬프트에서 sc.exe stop LanmanWorkstation 을 보내면?",
      en: "LanmanWorkstation is running. Of the services that depend on it, SessionEnv is running and Netlogon is stopped. What happens when you send sc.exe stop LanmanWorkstation from an elevated command prompt?",
    },
    choices: [
      {
        ko: "LanmanWorkstation 과 SessionEnv 가 함께 멈춘다",
        en: "LanmanWorkstation and SessionEnv both stop",
      },
      {
        ko: "SCM 이 Netlogon 을 먼저 시작한 뒤 LanmanWorkstation 을 멈춘다",
        en: "The SCM starts Netlogon first and then stops LanmanWorkstation",
      },
      {
        ko: "SCM 이 멈춤 요청을 전하지 않고 1051 ERROR_DEPENDENT_SERVICES_RUNNING 을 돌려준다",
        en: "The SCM does not forward the stop request and returns 1051 ERROR_DEPENDENT_SERVICES_RUNNING",
      },
      {
        ko: "LanmanWorkstation 만 멈추고 SessionEnv 는 계속 돈다",
        en: "Only LanmanWorkstation stops and SessionEnv keeps running",
      },
    ],
    answer: 2,
    explanation: {
      ko: "Stopping a Service 문서에 따르면 멈출 서비스에 의존하는 서비스가 돌고 있으면 SCM 은 멈춤 요청을 서비스에 전하지 않고 1051 ERROR_DEPENDENT_SERVICES_RUNNING 을 돌려준다. 기준은 돌고 있는 의존 서비스뿐이라 멈춰 있는 Netlogon 은 상관없다. SessionEnv 를 먼저 멈추면 같은 명령이 받아들여진다. 의존 서비스까지 함께 멈추는 것은 PowerShell 의 Stop-Service -Force 쪽이다.",
      en: "According to the Stopping a Service page, if services that depend on the target are running, the SCM does not forward the stop request and returns 1051 ERROR_DEPENDENT_SERVICES_RUNNING. Only running dependents count, so the stopped Netlogon does not matter. Once SessionEnv is stopped first, the same command is accepted. Stopping the dependents along with it is what PowerShell's Stop-Service -Force does.",
    },
  },
  {
    prompt: {
      ko: "인쇄 스풀러의 복구 설정은 재설정 기간 3600초, 동작은 다시 시작 5000밀리초, 다시 시작 5000밀리초, 아무것도 하지 않음 순서다. 부팅 뒤 10분 사이에 스풀러 프로세스가 SERVICE_STOPPED 를 보고하지 않고 세 번 끝났다. 세 번째 뒤에 SCM 이 하는 일은?",
      en: "The Print Spooler's recovery settings are a reset period of 3600 seconds and the actions restart after 5000 ms, restart after 5000 ms, take no action, in that order. Within 10 minutes of boot, the spooler process ends three times without reporting SERVICE_STOPPED. What does the SCM do after the third time?",
    },
    choices: [
      {
        ko: "아무것도 하지 않는다. 서비스는 멈춘 채로 남는다",
        en: "Nothing. The service stays stopped",
      },
      { ko: "5초 뒤 서비스를 다시 시작한다", en: "It restarts the service after 5 seconds" },
      { ko: "컴퓨터를 다시 시작한다", en: "It restarts the computer" },
      {
        ko: "실패 횟수를 0 으로 되돌리고 첫째 동작부터 다시 한다",
        en: "It resets the failure count to 0 and starts again from the first action",
      },
    ],
    answer: 0,
    explanation: {
      ko: "N 번째 실패에는 동작 배열의 N 번째 동작을 하므로 세 번째 실패에는 셋째 동작, 곧 아무것도 하지 않는 동작을 한다. 넷째 실패부터는 마지막 동작을 되풀이하므로 역시 아무것도 하지 않는다. 실패 횟수가 0 으로 돌아가는 것은 3600초 동안 실패가 없을 때다. sc.exe qfailure 는 이 셋째 동작을 보여 주지 않아 둘째까지만 있는 것처럼 보이지만, 레지스트리의 FailureActions 에는 동작이 셋 적혀 있다.",
      en: "On the Nth failure the SCM performs the Nth action in the array, so the third failure gets the third action, which is to take no action. From the fourth failure on it repeats the last action, so again nothing happens. The count goes back to 0 only after 3600 seconds without a failure. sc.exe qfailure does not show this third action, so it looks as if there were only two, but the FailureActions value in the registry holds three.",
    },
  },
  {
    prompt: {
      ko: "C 로 만든 서비스 프로그램의 실행 파일을 탐색기에서 더블클릭해 바로 실행했다. main 이 부른 StartServiceCtrlDispatcher 는 어떻게 되나?",
      en: "You double-click the executable of a service program written in C and run it directly from Explorer. What happens to the StartServiceCtrlDispatcher call in main?",
    },
    choices: [
      {
        ko: "SCM 이 그 서비스를 저절로 등록하고 시작한다",
        en: "The SCM registers the service on its own and starts it",
      },
      {
        ko: "ServiceMain 이 새 스레드에서 불리고 서비스는 RUNNING 이 된다",
        en: "ServiceMain is called on a new thread and the service becomes RUNNING",
      },
      { ko: "30초 동안 기다린 뒤 성공한다", en: "It waits 30 seconds and then succeeds" },
      {
        ko: "1063 ERROR_FAILED_SERVICE_CONTROLLER_CONNECT 로 실패한다. 콘솔 프로그램으로 실행됐다는 뜻이다",
        en: "It fails with 1063 ERROR_FAILED_SERVICE_CONTROLLER_CONNECT, which means it was run as a console application",
      },
    ],
    answer: 3,
    explanation: {
      ko: "StartServiceCtrlDispatcher 는 SCM 이 띄운 서비스 프로세스를 SCM 에 연결하는 함수다. 문서에 따르면 프로그램이 서비스가 아니라 콘솔 프로그램으로 실행되면 이 오류로 실패한다. 서비스로 돌리려면 CreateService 나 sc.exe create 로 등록한 뒤 SCM 이 시작하게 해야 한다. 디버깅을 위해 이 오류를 받으면 서비스용 코드 대신 콘솔용 코드가 돌도록 짤 수 있다.",
      en: "StartServiceCtrlDispatcher connects a service process that the SCM launched to the SCM. Its documentation says it fails with this error when the program is run as a console application rather than as a service. To run it as a service, register it with CreateService or sc.exe create and let the SCM start it. For debugging, a program can run console code instead of service code when it gets this error.",
    },
  },
  {
    prompt: {
      ko: "새로 만드는 서비스가 같은 도메인의 파일 서버 공유에 이 컴퓨터의 자격으로 접근해야 한다. 이 컴퓨터 안에서는 특별한 권한이 필요 없다. 문서의 권고에 가장 맞는 계정은?",
      en: "A new service must reach a file share on a server in the same domain using this computer's credentials. It needs no special privileges on this computer. Which account fits the documentation's advice best?",
    },
    choices: [
      { ko: "LocalSystem", en: "LocalSystem" },
      { ko: "NT AUTHORITY\\NetworkService", en: "NT AUTHORITY\\NetworkService" },
      { ko: "NT AUTHORITY\\LocalService", en: "NT AUTHORITY\\LocalService" },
      {
        ko: "Administrators 그룹에 든 사용자 계정",
        en: "A user account in the Administrators group",
      },
    ],
    answer: 1,
    explanation: {
      ko: "NetworkService 는 이 컴퓨터에서 최소 권한이고, 네트워크에서는 컴퓨터의 자격을 내민다. LocalService 도 최소 권한이지만 네트워크에서는 익명이라 컴퓨터로서 공유에 접근할 수 없다. LocalSystem 도 네트워크에서 컴퓨터의 자격을 쓰지만 이 컴퓨터에서 권한이 아주 넓어서, 문서는 그런 권한이 필요 없으면 LocalService 나 NetworkService 를 고려하라고 한다. 사용자 계정은 비밀번호를 따로 관리해야 하고 권한도 지나치게 넓다.",
      en: "NetworkService has minimum privileges on this computer and presents the computer's credentials on the network. LocalService also has minimum privileges, but it is anonymous on the network, so it cannot reach the share as the computer. LocalSystem also uses the computer's credentials on the network, but its local privileges are extensive, and the documentation says to consider LocalService or NetworkService when those privileges are not needed. A user account needs its password managed and has far more rights than required.",
    },
  },
  {
    prompt: {
      ko: "윈도우 11 에서 LocalSystem 으로 도는 서비스가 MessageBox 로 확인 창을 띄웠다. 로그온한 사용자의 화면에는?",
      en: "On Windows 11, a service running as LocalSystem shows a confirmation box with MessageBox. What does the signed-in user see?",
    },
    choices: [
      {
        ko: "나타나지 않는다. 서비스는 세션 0 에서 돌고 사용자의 바탕 화면은 다른 세션에 있다",
        en: "Nothing. Services run in session 0 and the user's desktop is in another session",
      },
      {
        ko: "LocalSystem 이라서 모든 사용자의 화면에 나타난다",
        en: "It appears on every user's screen because the service is LocalSystem",
      },
      {
        ko: "서비스 종류에 SERVICE_INTERACTIVE_PROCESS 가 있으면 언제나 나타난다",
        en: "It always appears if the service type includes SERVICE_INTERACTIVE_PROCESS",
      },
      {
        ko: "처음 로그온한 사용자의 화면에만 나타난다",
        en: "It appears only on the screen of the first user who signed in",
      },
    ],
    answer: 0,
    explanation: {
      ko: "Interactive Services 문서에 따르면 윈도우 비스타부터 서비스는 사용자와 직접 상호 작용할 수 없고, 모든 서비스는 세션 0 에서 돈다. 상호 작용 표시가 있어도 NoInteractiveServices 의 기본값이 1 이라 어떤 서비스도 상호 작용하며 돌 수 없다. 사용자에게 알리려면 WTSSendMessage 로 사용자 세션에 대화 상자를 띄우거나, 사용자 세션에서 도는 별도 프로그램과 프로세스 간 통신으로 이야기한다.",
      en: "The Interactive Services page says that since Windows Vista services cannot interact with the user directly and all services run in session 0. Even with the interactive flag, NoInteractiveServices defaults to 1, so no service may run interactively. To tell the user something, use WTSSendMessage to show a dialog in the user's session, or talk to a separate program running in that session through interprocess communication.",
    },
  },
  {
    prompt: {
      ko: "Get-CimInstance Win32_Service 로 본 BITS 는 StartMode 가 Manual 이고 DelayedAutoStart 가 True 였다. 컴퓨터를 켜면 BITS 는?",
      en: "Get-CimInstance Win32_Service shows BITS with StartMode Manual and DelayedAutoStart True. What happens to BITS when the computer starts?",
    },
    choices: [
      {
        ko: "다른 자동 시작 서비스가 시작된 뒤 잠시 있다가 시작한다",
        en: "It starts a short while after the other auto-start services",
      },
      {
        ko: "부팅 때 다른 자동 시작 서비스와 함께 시작한다",
        en: "It starts during boot together with the other auto-start services",
      },
      {
        ko: "그것만으로는 부팅 때 시작하지 않는다. 지연 표시는 자동 시작 서비스에만 효과가 있다",
        en: "That alone does not start it at boot. The delayed flag only affects auto-start services",
      },
      {
        ko: "사용 안 함과 같아서 시작 요청이 1058 로 실패한다",
        en: "It behaves like Disabled, so a start request fails with 1058",
      },
    ],
    answer: 2,
    explanation: {
      ko: "SERVICE_DELAYED_AUTO_START_INFO 문서에 따르면 어떤 서비스에든 지연 표시를 붙일 수 있지만 자동 시작 서비스가 아니면 아무 효과가 없다. 수동 시작 서비스는 누가 시작을 요청할 때, 트리거 사건이 일어날 때, 또는 부팅 때 시작하는 자동 서비스가 그것에 의존할 때 시작된다. 1058 ERROR_SERVICE_DISABLED 는 시작 유형이 사용 안 함일 때의 오류다.",
      en: "The SERVICE_DELAYED_AUTO_START_INFO page says any service can carry the delayed flag, but it has no effect unless the service is an auto-start service. A manual (demand-start) service starts when someone requests it, when a trigger event occurs, or when an auto-start service that depends on it is started at boot. 1058 ERROR_SERVICE_DISABLED is the error for a service whose start type is Disabled.",
    },
  },
];

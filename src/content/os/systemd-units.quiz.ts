// systemd 와 유닛 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SYSTEMD_UNITS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "app.service 에 Wants=postgresql.service 만 적고 After= 는 적지 않았다. 두 유닛 모두 아직 멈춰 있을 때 systemctl start app.service 를 하면?",
      en: "app.service has Wants=postgresql.service and no After=. With both units stopped, what happens on systemctl start app.service?",
    },
    choices: [
      {
        ko: "postgresql.service 가 시작을 마친 뒤에 app.service 가 시작한다",
        en: "app.service starts after postgresql.service has finished starting",
      },
      {
        ko: "postgresql.service 는 시작하지 않는다. Wants= 는 이미 돌고 있을 때만 쓰인다",
        en: "postgresql.service is not started; Wants= only matters when it is already running",
      },
      {
        ko: "두 유닛이 순서 없이 동시에 시작한다",
        en: "Both units start at the same time, with no ordering",
      },
      {
        ko: "postgresql.service 가 실패하면 app.service 도 시작하지 않는다",
        en: "If postgresql.service fails, app.service is not started either",
      },
    ],
    answer: 2,
    explanation: {
      ko: "systemd.unit(5) 는 요구와 순서가 서로 독립이라고 적는다. Wants= 는 함께 띄울 뿐 기다리게 하지 않으므로, 순서를 정하는 After= 가 없으면 둘은 동시에 시작한다. 데이터베이스가 뜬 뒤에 시작하려면 같은 유닛을 After= 에도 적는다. Wants= 는 약한 요구라 postgresql.service 가 실패해도 app.service 는 뜬다.",
      en: "systemd.unit(5) says requirement and ordering are independent. Wants= pulls the unit in but does not make anyone wait, so without an ordering After= both start at the same time. To start after the database is up, list the same unit in After= as well. Wants= is a weak requirement, so app.service starts even if postgresql.service fails.",
    },
  },
  {
    prompt: {
      ko: "스프링 부트 jar 를 Type=exec 서비스로 돌린다. SuccessExitStatus= 는 적지 않았다. systemctl stop 을 하자 종료 훅이 끝까지 돌았고 명령도 0 을 돌려주었다. 그 뒤 서비스의 상태는?",
      en: "A Spring Boot jar runs as a Type=exec service without SuccessExitStatus=. On systemctl stop the shutdown hooks run to completion and the command returns 0. What is the service's state afterwards?",
    },
    choices: [
      {
        ko: "failed. JVM 이 종료 값 143 으로 끝났고 0 이 아닌 종료 값은 실패로 치기 때문",
        en: "failed, because the JVM exited with exit code 143 and a nonzero exit code counts as failure",
      },
      {
        ko: "inactive. SIGTERM 으로 끝난 것은 언제나 깨끗한 종료이기 때문",
        en: "inactive, because ending on SIGTERM is always a clean exit",
      },
      {
        ko: "activating. Restart= 가 없어도 실패하면 한 번은 다시 띄우기 때문",
        en: "activating, because a failure is restarted once even without Restart=",
      },
      {
        ko: "deactivating. TimeoutStopSec= 기본 90초가 지날 때까지 남아 있기 때문",
        en: "deactivating, because it stays there until the default 90-second TimeoutStopSec= passes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "JVM 은 SIGTERM 을 잡아 종료 훅을 돌린 뒤 128 + 15 = 143 을 종료 값으로 스스로 끝난다. systemd 는 SIGTERM 으로 죽은 것은 깨끗한 종료로 보지만(code=killed), 이것은 종료 값 143 으로 끝난 것이라(code=exited) Failed with result exit-code 가 되어 failed 로 남는다. 스프링 부트 문서의 예제가 SuccessExitStatus=143 을 적는 까닭이다.",
      en: "The JVM catches SIGTERM, runs its shutdown hooks and exits by itself with 128 + 15 = 143. systemd treats a death by SIGTERM (code=killed) as clean, but this is an exit with code 143 (code=exited), so it logs Failed with result exit-code and stays failed. That is why the Spring Boot example sets SuccessExitStatus=143.",
    },
  },
  {
    prompt: {
      ko: "Restart=on-failure, RestartSec=1 인 서비스가 시작할 때마다 0.3초 뒤 종료 값 1 로 끝난다. StartLimitIntervalSec= 와 StartLimitBurst= 는 기본값으로 10초, 5번이다. 처음 시작과 다시 시작 네 번 뒤 다섯 번째로 끝나면?",
      en: "A service with Restart=on-failure and RestartSec=1 exits with code 1 0.3 seconds after every start. StartLimitIntervalSec= and StartLimitBurst= are at their defaults (10 seconds, 5). After the first start and four restarts, it ends a fifth time. What happens?",
    },
    choices: [
      {
        ko: "다시 시작이 계속된다. Restart= 가 띄운 시작은 횟수 제한에 세지 않는다",
        en: "Restarts continue; starts triggered by Restart= do not count toward the limit",
      },
      {
        ko: "RestartSec= 이 2초, 4초로 늘며 계속 다시 시작한다",
        en: "RestartSec= grows to 2 and 4 seconds and restarts continue",
      },
      {
        ko: "inactive 로 끝나고 다음 부팅 때 다시 시작한다",
        en: "It ends inactive and starts again at the next boot",
      },
      {
        ko: "여섯 번째 시작이 Start request repeated too quickly 로 거절되어 failed 로 남는다. systemctl reset-failed 로 횟수를 지울 수 있다",
        en: "The sixth start is refused with Start request repeated too quickly and the unit stays failed; systemctl reset-failed clears the count",
      },
    ],
    answer: 3,
    explanation: {
      ko: "10초 안에 5번보다 많이 시작하려 하면 더는 시작하지 않는다. 이 레슨의 실험에서도 시작 다섯 번이 10초 안에 들어갔고 여섯 번째는 거절되었다. 제한은 손으로 한 시작에도 걸리며 reset-failed 가 횟수를 지운다. 기다리는 시간을 늘리는 것은 RestartSteps= 와 RestartMaxDelaySec= 를 따로 적었을 때뿐이다.",
      en: "A unit started more than 5 times within 10 seconds is not started any more. In this lesson's experiment, too, five starts fit within 10 seconds and the sixth was refused. The limit also applies to manual starts, and reset-failed clears the count. The wait only grows if RestartSteps= and RestartMaxDelaySec= are set.",
    },
  },
  {
    prompt: {
      ko: "[Install] 칸에 WantedBy=multi-user.target 이 있는 app.service 에 systemctl enable app.service 만 실행했다(--now 없음). 일어나는 일은?",
      en: "app.service has WantedBy=multi-user.target in its [Install] section. You run only systemctl enable app.service (no --now). What happens?",
    },
    choices: [
      {
        ko: "서비스가 지금 시작되고, 부팅 때 띄우는 설정은 다음 daemon-reload 뒤에 생긴다",
        en: "The service starts now, and the boot-time setting appears after the next daemon-reload",
      },
      {
        ko: "multi-user.target.wants/ 에 app.service 로 가는 심볼릭 링크가 생기고, 서비스는 지금 시작되지 않는다",
        en: "A symlink to app.service is created in multi-user.target.wants/, and the service is not started now",
      },
      {
        ko: "app.service 가 /dev/null 로 이어져 손으로는 시작할 수 없게 된다",
        en: "app.service is linked to /dev/null and can no longer be started by hand",
      },
      {
        ko: "multi-user.target 이 다시 시작되며 그 아래 모든 서비스가 다시 뜬다",
        en: "multi-user.target restarts and every service under it comes up again",
      },
    ],
    answer: 1,
    explanation: {
      ko: "systemctl(1) 은 enable 이 [Install] 칸에 적힌 대로 링크를 만들고 설정을 다시 읽을 뿐 유닛을 시작하지 않는다고 적는다. WantedBy=multi-user.target 의 링크는 multi-user.target 에 Wants=app.service 를 더한 것과 같아서 다음 부팅부터 함께 뜬다. 지금 띄우려면 start 를 따로 하거나 --now 를 붙인다. /dev/null 로 잇는 것은 mask 다.",
      en: "systemctl(1) says enable creates the links encoded in [Install] and reloads the configuration, but does not start the unit. The WantedBy=multi-user.target link has the same effect as adding Wants=app.service to multi-user.target, so it comes up from the next boot on. To start it now, run start separately or add --now. Linking to /dev/null is what mask does.",
    },
  },
  {
    prompt: {
      ko: "종료 훅이 10초 걸리는 자바 서비스에 TimeoutStopSec=3 과 SuccessExitStatus=143 을 적었다. systemctl stop 을 하면?",
      en: "A Java service whose shutdown hook takes 10 seconds has TimeoutStopSec=3 and SuccessExitStatus=143. What happens on systemctl stop?",
    },
    choices: [
      {
        ko: "systemd 가 10초를 기다려 종료 훅이 끝난 뒤 inactive 가 된다",
        en: "systemd waits the 10 seconds until the hook finishes, then the unit is inactive",
      },
      {
        ko: "SuccessExitStatus=143 이 있으므로 3초 뒤에도 SIGKILL 을 보내지 않는다",
        en: "Because of SuccessExitStatus=143, no SIGKILL is sent even after 3 seconds",
      },
      {
        ko: "3초 뒤 stop-sigterm 이 시간 초과되어 SIGKILL 을 받고 failed (Result: timeout) 이 된다. 종료 훅은 끝나지 못한다",
        en: "After 3 seconds stop-sigterm times out, the JVM gets SIGKILL and the unit ends failed (Result: timeout); the hook never finishes",
      },
      {
        ko: "3초 뒤 SIGTERM 을 한 번 더 보내고 다시 3초를 기다린다",
        en: "After 3 seconds it sends SIGTERM once more and waits another 3 seconds",
      },
    ],
    answer: 2,
    explanation: {
      ko: "TimeoutStopSec= 안에 끝나지 않으면 SIGKILL 로 강제로 끝낸다(systemd.service(5), systemd.kill(5)). 실험에서도 State stop-sigterm timed out. Killing. 다음 Killing process ... with signal SIGKILL, code=killed, status=9/KILL, Failed with result timeout 이 찍혔고 종료 훅의 done 줄은 나오지 않았다. SuccessExitStatus= 는 어떤 종료를 성공으로 칠지일 뿐 시간 초과를 막지 않는다.",
      en: "If the service does not end within TimeoutStopSec=, it is forcibly terminated with SIGKILL (systemd.service(5), systemd.kill(5)). The experiment logged State stop-sigterm timed out. Killing., then Killing process ... with signal SIGKILL, code=killed, status=9/KILL and Failed with result timeout, and the hook's done line never appeared. SuccessExitStatus= only decides which exits count as success; it does not prevent the timeout.",
    },
  },
  {
    prompt: {
      ko: "ExecStart= 에 없는 실행 파일을 적은 서비스가 둘 있다. 하나는 Type=simple, 하나는 Type=exec 다. 각각 systemctl start 의 종료 값은?",
      en: "Two services have a nonexistent binary in ExecStart=. One is Type=simple, the other Type=exec. What exit value does systemctl start return for each?",
    },
    choices: [
      {
        ko: "둘 다 실패라서 둘 다 0 이 아니다",
        en: "Both fail, so both are nonzero",
      },
      {
        ko: "simple 은 0, exec 는 0 이 아님. simple 은 fork 직후에 시작됐다고 보기 때문",
        en: "simple returns 0 and exec nonzero, because simple counts as started right after fork",
      },
      {
        ko: "simple 은 0 이 아님, exec 는 0. exec 는 프로세스를 띄우기만 하면 성공이기 때문",
        en: "simple returns nonzero and exec 0, because exec succeeds as soon as a process is spawned",
      },
      {
        ko: "둘 다 0 이고 서비스도 둘 다 active 로 남는다",
        en: "Both return 0 and both services stay active",
      },
    ],
    answer: 1,
    explanation: {
      ko: "simple 은 fork 한 바로 뒤, 실행 파일을 exec 하기도 전에 시작됐다고 보므로 실행 파일이 없어도 systemctl start 가 성공을 알린다. exec 는 fork 와 exec 가 모두 성공해야 시작으로 보므로 실패를 돌려준다. 실험에서도 simple 은 0, exec 는 1 이었고, 두 서비스 모두 결국 status=203/EXEC 로 failed 가 되었다.",
      en: "simple counts as started right after fork, before the binary is even executed, so systemctl start reports success even when the binary is missing. exec counts as started only once both fork and exec succeed, so it returns a failure. In the experiment simple returned 0 and exec 1, and both services ended up failed with status=203/EXEC.",
    },
  },
];

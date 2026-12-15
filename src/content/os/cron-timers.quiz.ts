// cron 과 systemd timer 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CRON_TIMERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "데비안 계열 cron 에 0 12 1,15 * 5 라는 줄을 넣었다. 이 작업은 언제 도나?",
      en: "You add the line 0 12 1,15 * 5 to cron on a Debian-family system. When does the job run?",
    },
    choices: [
      {
        ko: "매달 1일과 15일 가운데 금요일인 날의 12시에만",
        en: "At 12:00 only on the 1st or 15th of a month when that day is a Friday",
      },
      {
        ko: "매달 1일부터 15일까지 금요일마다 12시에",
        en: "At 12:00 on every Friday from the 1st to the 15th",
      },
      {
        ko: "매달 1일과 15일, 그리고 모든 금요일의 12시에",
        en: "At 12:00 on the 1st and 15th of every month, plus every Friday",
      },
      {
        ko: "일 칸과 요일 칸이 부딪쳐 crontab 이 줄을 거절한다",
        en: "crontab rejects the line because the day-of-month and day-of-week fields conflict",
      },
    ],
    answer: 2,
    explanation: {
      ko: "crontab(5) 는 일 칸과 요일 칸이 둘 다 제한돼 있으면(둘 다 * 가 아니면) 둘 중 하나만 맞아도 돌린다고 적는다. 실험에서도 금요일인 12월 4일과 화요일인 15일 정오에 돌았다. 다만 이 cron 은 첫 글자가 * 인지로만 가리므로 */2 처럼 * 로 시작하는 칸이 섞이면 두 칸을 모두 맞춰야 한다. systemd 의 OnCalendar 와 스프링의 cron 식은 늘 두 조건을 함께 맞춘다.",
      en: "crontab(5) says that when both the day-of-month and day-of-week fields are restricted (neither is *), the job runs when either one matches. In the lab it ran at noon on December 4 (a Friday) and December 15 (a Tuesday). This cron decides only by whether the first character is *, though, so a field starting with *, such as */2, makes both fields required. systemd's OnCalendar and Spring's cron expressions always require both.",
    },
  },
  {
    prompt: {
      ko: "터미널에서는 잘 되는 java -jar /opt/app/batch.jar 를 crontab 에 그대로 넣었더니 java: not found 로 끝났다. java 는 ~/.profile 에서 PATH 에 더한 디렉터리에 있다. 가장 알맞은 설명은?",
      en: "java -jar /opt/app/batch.jar works in your terminal, but the same line in crontab ends with java: not found. java lives in a directory you add to PATH in ~/.profile. What is the best explanation?",
    },
    choices: [
      {
        ko: "cron 은 로그인 셸을 거치지 않고 작은 환경으로 /bin/sh 를 띄우므로 ~/.profile 의 PATH 가 없다. 절대 경로를 쓰거나 crontab 에 PATH 를 적는다",
        en: "cron starts /bin/sh with a small environment without going through a login shell, so the PATH from ~/.profile is missing. Use an absolute path or set PATH in the crontab",
      },
      {
        ko: "cron 작업은 root 로 돌기 때문에 사용자의 java 를 쓸 수 없다",
        en: "cron jobs run as root, so they cannot use the user's java",
      },
      {
        ko: "crontab 에서는 java 같은 외부 명령을 쓸 수 없고 셸 내장 명령만 된다",
        en: "crontab cannot run external commands such as java, only shell builtins",
      },
      {
        ko: "cron 데몬이 java 를 찾아 두려면 crontab 을 고친 뒤 cron 을 다시 시작해야 한다",
        en: "The cron daemon only finds java after you restart cron following the crontab change",
      },
    ],
    answer: 0,
    explanation: {
      ko: "crontab(5) 에 따르면 cron 은 SHELL 을 sh 로, LOGNAME 과 HOME 을 /etc/passwd 에서 정해 줄 뿐이다. 실험한 우분투에서는 PAM 이 /etc/environment 의 PATH 를 더했지만 ~/.profile 은 읽히지 않았다. 사용자 crontab 의 작업은 그 사용자로 돌고, cron 은 crontab 이 바뀌면 매분 확인해 다시 읽으므로 재시작도 필요 없다.",
      en: "Per crontab(5), cron only sets SHELL to sh and LOGNAME and HOME from /etc/passwd. On the Ubuntu in the lab, PAM added the PATH from /etc/environment, but ~/.profile was not read. Jobs in a user's crontab run as that user, and cron checks every minute and reloads a changed crontab, so no restart is needed.",
    },
  },
  {
    prompt: {
      ko: 'crontab 에 * * * * * echo "$(date +%F)" > /tmp/today.txt 를 넣었는데 파일이 생기지 않는다. 왜인가?',
      en: 'You put * * * * * echo "$(date +%F)" > /tmp/today.txt in a crontab, but the file never appears. Why?',
    },
    choices: [
      {
        ko: "cron 에서는 $( ) 명령 치환을 쓸 수 없다",
        en: "Command substitution with $( ) is not allowed in cron",
      },
      {
        ko: "/tmp 에는 cron 작업이 쓸 수 없다",
        en: "cron jobs cannot write to /tmp",
      },
      {
        ko: "date 의 결과가 비어 있어 echo 가 아무것도 쓰지 않는다",
        en: "date prints nothing, so echo writes nothing",
      },
      {
        ko: '명령 칸의 % 는 줄바꿈으로 바뀌고 첫 % 뒤는 표준 입력으로 가므로 명령이 echo "$(date + 에서 잘린다. \\% 로 적는다',
        en: 'A % in the command field becomes a newline and everything after the first % goes to standard input, so the command is cut at echo "$(date +. Write \\% instead',
      },
    ],
    answer: 3,
    explanation: {
      ko: 'crontab(5) 는 명령 칸의 % 가 역슬래시로 막지 않으면 줄바꿈으로 바뀌고, 첫 % 뒤의 데이터는 명령의 표준 입력으로 간다고 적는다. 실험의 저널에도 CMD (echo "date is $(date +) 처럼 잘린 명령이 남았고, 셸 오류는 메일 프로그램이 없어 버려졌다(No MTA installed, discarding output).',
      en: 'crontab(5) says a % in the command field, unless escaped with a backslash, becomes a newline, and data after the first % is sent to the command as standard input. The journal in the lab showed the cut command as CMD (echo "date is $(date +), and the shell error was thrown away because there was no mailer (No MTA installed, discarding output).',
    },
  },
  {
    prompt: {
      ko: "매일 03:00 작업을 cron 줄, OnCalendar=*-*-* 03:00 timer, 같은 timer 에 Persistent=true 를 더한 것 세 가지로 걸었다. 기계가 01:30 에 꺼졌다가 08:20 에 켜지면, 켜진 직후 그날 몫을 돌리는 것은?",
      en: "A daily 03:00 job is set up three ways: a cron line, an OnCalendar=*-*-* 03:00 timer, and the same timer with Persistent=true. The machine powers off at 01:30 and boots at 08:20. Which one runs that day's job right after boot?",
    },
    choices: [
      { ko: "셋 모두", en: "All three" },
      { ko: "Persistent=true 인 timer 만", en: "Only the timer with Persistent=true" },
      { ko: "cron 과 Persistent=true 인 timer", en: "cron and the timer with Persistent=true" },
      { ko: "아무것도 돌지 않는다", en: "None of them" },
    ],
    answer: 1,
    explanation: {
      ko: "systemd.timer(5) 의 Persistent=true 는 마지막 실행 시각을 디스크에 적어 두고, timer 가 켜질 때 꺼져 있던 동안 한 번이라도 돌았어야 했다면 곧바로 돌린다. 이 설정은 OnCalendar= 에만 효과가 있다. cron 은 꺼져 있던 동안을 따라잡지 않는다. 실험에서도 컨테이너를 실행 시각 전후로 껐다 켜자 Persistent=true 쪽만 켜지자마자 돌았다.",
      en: "With Persistent=true, systemd.timer(5) stores the last trigger time on disk, and when the timer is activated it triggers right away if it would have run at least once while inactive. The setting only affects OnCalendar= timers. cron does not catch up on the time it was off. In the lab, after stopping the container across the scheduled time and starting it again, only the Persistent=true timer ran right after start.",
    },
  },
  {
    prompt: {
      ko: '스프링 애플리케이션에 @Scheduled(cron = "*/15 9-17 * * 1-5") 를 달았다. 어떻게 되나?',
      en: 'You annotate a Spring method with @Scheduled(cron = "*/15 9-17 * * 1-5"). What happens?',
    },
    choices: [
      {
        ko: "crontab 과 같은 뜻으로 평일 9시부터 17시까지 15분마다 돈다",
        en: "It runs every 15 minutes from 9 to 17 on weekdays, just as in crontab",
      },
      {
        ko: "첫 칸을 초로 읽어 평일 9시부터 17시까지 15초마다 돈다",
        en: "It reads the first field as seconds and runs every 15 seconds from 9 to 17 on weekdays",
      },
      {
        ko: "칸이 여섯 개여야 하므로 식을 읽을 때 IllegalArgumentException 이 난다. 초를 맨 앞에 더해 0 */15 9-17 * * MON-FRI 처럼 쓴다",
        en: "Six fields are required, so parsing throws IllegalArgumentException. Add seconds in front, as in 0 */15 9-17 * * MON-FRI",
      },
      {
        ko: "모자란 칸을 * 로 채워 매분 돈다",
        en: "It fills the missing field with * and runs every minute",
      },
    ],
    answer: 2,
    explanation: {
      ko: "스프링의 cron 식은 초, 분, 시, 일, 월, 요일 여섯 칸이다. 실험한 스프링 7.1.0 의 CronExpression.parse 는 다섯 칸 식에 Cron expression must consist of 6 fields (found 5 ...) 로 거절했다. 거꾸로 여섯 칸 식을 crontab 에 넣으면 crontab 은 앞 다섯 칸을 시각으로, MON-FRI 부터를 명령으로 읽어 오류 없이 받아 버린다.",
      en: "Spring cron expressions have six fields: second, minute, hour, day of month, month, day of week. In the lab, CronExpression.parse in Spring 7.1.0 rejected the five-field expression with Cron expression must consist of 6 fields (found 5 ...). The other way round, crontab accepts a six-field expression without error, reading the first five fields as the time and everything from MON-FRI on as the command.",
    },
  },
  {
    prompt: {
      ko: "OnCalendar=*:*:00/20 만 적은 timer 의 실행 시각을 저널에서 보니 20초 간격이 아니라 18초, 14초, 47초씩 늦었고 몇 번은 한 번으로 합쳐졌다. 무엇을 고치면 되나?",
      en: "A timer with only OnCalendar=*:*:00/20 shows in the journal not 20-second steps but runs 18, 14 and 47 seconds late, with some runs merged into one. What should you change?",
    },
    choices: [
      {
        ko: "AccuracySec= 의 기본값 1분 안에서 실행 시각이 밀린 것이다. 정확해야 하면 AccuracySec=1s 처럼 줄인다",
        en: "Runs were shifted within the default AccuracySec= of 1 minute. If precision matters, lower it, for example AccuracySec=1s",
      },
      {
        ko: "RandomizedDelaySec= 의 기본값이 1분이라서다. RandomizedDelaySec=0 을 적는다",
        en: "RandomizedDelaySec= defaults to 1 minute. Set RandomizedDelaySec=0",
      },
      {
        ko: "Persistent=true 를 더하면 늦은 실행을 바로잡는다",
        en: "Add Persistent=true to correct the late runs",
      },
      {
        ko: "OnCalendar= 는 분 단위까지만 받으므로 초를 쓸 수 없다",
        en: "OnCalendar= only goes down to minutes, so seconds cannot be used",
      },
    ],
    answer: 0,
    explanation: {
      ko: "systemd.timer(5) 는 AccuracySec= 의 기본값이 1분이고, 정한 시각부터 그만큼 뒤까지의 창 안 어딘가에서 실행되도록 맞춘다고 적는다. 전력을 아끼려고 깨어나는 때를 모으는 설정이다. RandomizedDelaySec= 는 기본값이 0 이고 반대로 실행을 흩는 설정이다. 실험에서 AccuracySec=1s 를 적은 timer 는 매번 0.98초 안팎에 돌았다.",
      en: "systemd.timer(5) says AccuracySec= defaults to 1 minute and the timer is scheduled to elapse somewhere within a window from the configured time to that much later. It coalesces wake-ups to save power. RandomizedDelaySec= defaults to 0 and does the opposite, spreading runs out. In the lab, the timer with AccuracySec=1s ran about 0.98 seconds after each scheduled time.",
    },
  },
];

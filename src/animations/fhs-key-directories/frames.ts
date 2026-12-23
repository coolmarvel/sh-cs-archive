// 주요 디렉터리: /, /etc, /usr, /var, /home, /run (레슨 fhs-key-directories).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export interface FhsDirsState {
  mode: "by-role" | "reboot-tmp";
  step: number;
  artifactLabel: string;
  artifactSub: string;
  targetIdx: -1 | 0 | 1 | 2 | 3;
  // reboot-tmp state
  runAlive: boolean;
  tmpAlive: boolean;
  varTmpAlive: boolean;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildByRole(ko: boolean): Frame<FhsDirsState>[] {
  return [
    {
      state: {
        mode: "by-role",
        step: 0,
        artifactLabel: "webd.conf",
        artifactSub: ko ? "호스트 설정" : "host config",
        targetIdx: 0,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko ? "컴퓨터별 설정 파일 -> /etc/webd/" : "Host-specific config -> /etc/webd/",
        verdictTone: "active",
      },
      caption: ko
        ? "호스트마다 다른 설정 파일은 /etc 아래에 둔다."
        : "Host-specific configuration files belong under /etc.",
    },
    {
      state: {
        mode: "by-role",
        step: 1,
        artifactLabel: "access.log",
        artifactSub: ko ? "늘어나는 로그" : "growing logs",
        targetIdx: 1,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko ? "계속 쌓이는 로그 -> /var/log/webd/" : "Growing log files -> /var/log/webd/",
        verdictTone: "focus",
      },
      caption: ko
        ? "크기가 계속 커지는 로그는 /var/log 아래에 기록한다."
        : "Logs that grow over time belong under /var/log.",
    },
    {
      state: {
        mode: "by-role",
        step: 2,
        artifactLabel: "state.db",
        artifactSub: ko ? "영구 상태 데이터" : "persistent state",
        targetIdx: 2,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko
          ? "프로그램이 오래 유지하는 상태 -> /var/lib/"
          : "Persistent service state -> /var/lib/",
        verdictTone: "violet",
      },
      caption: ko
        ? "재부팅 뒤에도 남겨야 하는 프로그램 상태는 /var/lib 에 둔다."
        : "Persistent application state such as embedded DBs belongs in /var/lib.",
    },
    {
      state: {
        mode: "by-role",
        step: 3,
        artifactLabel: "webd.pid",
        artifactSub: ko ? "실행 중 상태" : "runtime PID",
        targetIdx: 3,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko ? "부팅 뒤 비워도 되는 PID, 소켓 -> /run" : "Runtime PID & sockets -> /run",
        verdictTone: "done",
      },
      caption: ko
        ? "부팅 이후의 PID 파일과 유닉스 소켓은 /run 에 둔다."
        : "Runtime PID files and Unix sockets since boot go into /run.",
    },
    {
      state: {
        mode: "by-role",
        step: 4,
        artifactLabel: "/usr/bin/webd",
        artifactSub: ko ? "실행 파일 (읽기 전용)" : "read-only binary",
        targetIdx: -1,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko
          ? "FHS 는 프로그램별이 아니라 데이터 성질별로 나눔"
          : "FHS separates files by data role & lifecycle",
        verdictTone: "done",
      },
      caption: ko
        ? "FHS 는 실행 파일(/usr), 설정(/etc), 가변 데이터(/var)를 역할별로 나눈다."
        : "FHS separates read-only binaries (/usr), config (/etc), and variable data (/var).",
    },
  ];
}

function buildRebootTmp(ko: boolean): Frame<FhsDirsState>[] {
  return [
    {
      state: {
        mode: "reboot-tmp",
        step: 0,
        artifactLabel: "",
        artifactSub: "",
        targetIdx: -1,
        runAlive: true,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko
          ? "재부팅 전: 세 임시 디렉터리에 파일 존재"
          : "Before reboot: files sit in all three dirs",
        verdictTone: "idle",
      },
      caption: ko
        ? "/run, /tmp, /var/tmp 세 곳에 각각 임시 파일을 두었다."
        : "Temporary files are placed in /run, /tmp, and /var/tmp before a reboot.",
    },
    {
      state: {
        mode: "reboot-tmp",
        step: 1,
        artifactLabel: "",
        artifactSub: "",
        targetIdx: -1,
        runAlive: false,
        tmpAlive: true,
        varTmpAlive: true,
        verdict: ko
          ? "/run (tmpfs): 부팅 때 반드시 비워짐"
          : "/run (tmpfs): MUST be cleared at boot",
        verdictTone: "danger",
      },
      caption: ko
        ? "재부팅하면 /run 은 FHS 규칙대로 반드시 비워진다(보통 tmpfs)."
        : "On reboot, /run must be cleared per FHS (typically mounted on tmpfs).",
    },
    {
      state: {
        mode: "reboot-tmp",
        step: 2,
        artifactLabel: "",
        artifactSub: "",
        targetIdx: -1,
        runAlive: false,
        tmpAlive: false,
        varTmpAlive: true,
        verdict: ko
          ? "/tmp: 부팅 때 비우기 권장, 보존 가정 금지"
          : "/tmp: clear recommended; never assume kept",
        verdictTone: "focus",
      },
      caption: ko
        ? "/tmp 는 부팅 때 비우기를 권하며 다음 실행에 남는다고 믿으면 안 된다."
        : "Clearing /tmp at boot is recommended; programs must not assume files survive.",
    },
    {
      state: {
        mode: "reboot-tmp",
        step: 3,
        artifactLabel: "",
        artifactSub: "",
        targetIdx: -1,
        runAlive: false,
        tmpAlive: false,
        varTmpAlive: true,
        verdict: ko
          ? "/var/tmp: 부팅 때 지우면 안 됨 (재부팅 보존)"
          : "/var/tmp: MUST NOT be deleted at boot",
        verdictTone: "done",
      },
      caption: ko
        ? "/var/tmp 는 재부팅해도 남아야 하는 임시 파일 자리라 부팅 때 지우지 않는다."
        : "/var/tmp holds temporary files preserved across reboots and must not be cleared at boot.",
    },
  ];
}

export function scenarios(locale: Locale): Scenario<FhsDirsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "데이터 역할별 자리" : "Placement by role", frames: buildByRole(ko) },
    { label: ko ? "재부팅과 임시 폴더" : "Temp dirs on reboot", frames: buildRebootTmp(ko) },
  ];
}

export function describe(s: FhsDirsState): string {
  if (s.mode === "by-role") {
    return `by-role step=${s.step} artifact=${s.artifactLabel} target=${s.targetIdx}`;
  }
  return `reboot-tmp step=${s.step} run=${s.runAlive} tmp=${s.tmpAlive} vartmp=${s.varTmpAlive}`;
}

// 마운트: 파일 시스템을 붙이고 떼기 (레슨 mount-and-mount-points).
import type { Scenario } from "@/components/stage";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { VfsModel } from "./model";

export interface MountPointsState {
  mode: "mount-hide" | "fstab-ebusy";
  step: number;
  // mount-hide fields
  usbMounted: boolean;
  usbPlugged: boolean;
  oldHidden: boolean;
  lsOut: string;
  // fstab-ebusy fields
  fstabUsb: string;
  mountsUsb: string;
  cwdPath: string;
  umountRes: string;
  verdict: string;
  verdictTone: "idle" | "active" | "done" | "focus" | "danger" | "violet";
}

function buildMountHide(ko: boolean): Frame<MountPointsState>[] {
  const vfs = new VfsModel();
  const beforeLs = vfs.listDir("/mnt/usb").join(", ");

  const emptyFstab = { fstabUsb: "", mountsUsb: "", cwdPath: "", umountRes: "" };

  const frames: Frame<MountPointsState>[] = [
    {
      state: {
        mode: "mount-hide",
        step: 0,
        usbMounted: false,
        usbPlugged: false,
        oldHidden: false,
        lsOut: beforeLs,
        ...emptyFstab,
        verdict: ko
          ? "마운트 전: /mnt/usb 에 old.txt 존재 (ext4)"
          : "Before mount: /mnt/usb holds old.txt (ext4)",
        verdictTone: "idle",
      },
      caption: ko
        ? "마운트 전 /mnt/usb 는 루트(ext4) 디렉터리이고 old.txt 가 들어 있다."
        : "Before mounting, /mnt/usb sits on root ext4 and contains old.txt.",
    },
    {
      state: {
        mode: "mount-hide",
        step: 1,
        usbMounted: false,
        usbPlugged: true,
        oldHidden: false,
        lsOut: beforeLs,
        ...emptyFstab,
        verdict: ko
          ? "USB 연결(/dev/sdb1): 아직 마운트 전이라 old.txt 보임"
          : "USB plugged (/dev/sdb1): not mounted yet",
        verdictTone: "active",
      },
      caption: ko
        ? "USB(/dev/sdb1, vfat)를 꽂기만 하면 아직 나무에 붙지 않았다."
        : "Plugging in USB (/dev/sdb1, vfat) adds the block device but does not attach it yet.",
    },
  ];

  vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
  const afterLs = vfs.listDir("/mnt/usb").join(", ");
  frames.push({
    state: {
      mode: "mount-hide",
      step: 2,
      usbMounted: true,
      usbPlugged: true,
      oldHidden: true,
      lsOut: afterLs,
      ...emptyFstab,
      verdict: ko
        ? "mount 뒤: photos 보임, old.txt 는 가려짐(삭제 아님)"
        : "After mount: photos visible; old.txt hidden!",
      verdictTone: "focus",
    },
    caption: ko
      ? "mount /dev/sdb1 /mnt/usb 하면 old.txt 는 지워지지 않고 가려진다."
      : "mount /dev/sdb1 /mnt/usb hides old.txt without deleting it and exposes photos.",
  });

  frames.push({
    state: {
      mode: "mount-hide",
      step: 3,
      usbMounted: true,
      usbPlugged: true,
      oldHidden: true,
      lsOut: afterLs,
      ...emptyFstab,
      verdict: ko
        ? "ls /mnt/usb -> photos (마운트 표가 vfat 으로 연결)"
        : "ls /mnt/usb -> photos (via vfat mount)",
      verdictTone: "violet",
    },
    caption: ko
      ? "이제 /mnt/usb 는 붙은 vfat 뿌리를 가리켜 ls 에 photos 만 나온다."
      : "Lookups in /mnt/usb now cross into vfat's root, so ls shows only photos.",
  });

  vfs.umount("/mnt/usb");
  const restoredLs = vfs.listDir("/mnt/usb").join(", ");
  frames.push({
    state: {
      mode: "mount-hide",
      step: 4,
      usbMounted: false,
      usbPlugged: true,
      oldHidden: false,
      lsOut: restoredLs,
      ...emptyFstab,
      verdict: ko
        ? "umount 뒤: 마운트 표에서 빠지고 old.txt 복원!"
        : "After umount: old.txt reappears intact!",
      verdictTone: "done",
    },
    caption: ko
      ? "umount /mnt/usb 로 떼면 가려져 있던 old.txt 가 그대로 다시 보인다."
      : "Calling umount /mnt/usb detaches vfat and old.txt reappears untouched.",
  });

  return frames;
}

function buildFstabEbusy(ko: boolean): Frame<MountPointsState>[] {
  const vfs = new VfsModel();
  const base = {
    mode: "fstab-ebusy" as const,
    usbMounted: false,
    usbPlugged: true,
    oldHidden: false,
    lsOut: "",
  };

  const frames: Frame<MountPointsState>[] = [
    {
      state: {
        ...base,
        step: 0,
        fstabUsb: "noauto",
        mountsUsb: ko ? "없음 (건너뜀)" : "absent (skipped)",
        cwdPath: "/",
        umountRes: "-",
        verdict: ko
          ? "부팅: /etc/fstab 의 auto 만 붙고 noauto 는 건너뜀"
          : "Boot: mounts auto rows in fstab, skips noauto",
        verdictTone: "idle",
      },
      caption: ko
        ? "부팅 때 /etc/fstab 을 읽되 noauto 가 붙은 /mnt/usb 는 건너뛴다."
        : "At boot Linux reads /etc/fstab, mounting / and skipping noauto entries like /mnt/usb.",
    },
  ];

  vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
  frames.push({
    state: {
      ...base,
      step: 1,
      usbMounted: true,
      fstabUsb: "noauto",
      mountsUsb: "/dev/sdb1 vfat",
      cwdPath: "/",
      umountRes: "-",
      verdict: ko
        ? "수동 mount 뒤 /proc/mounts 와 findmnt 에 즉시 표시"
        : "Manual mount appears live in /proc/mounts",
      verdictTone: "active",
    },
    caption: ko
      ? "수동으로 mount 하면 현재 상태인 /proc/mounts(findmnt)에 나타난다."
      : "Once mounted manually, /proc/mounts and findmnt immediately show the live mount.",
  });

  vfs.busyTargets.add("/mnt/usb");
  const busyRes = vfs.umount("/mnt/usb");
  frames.push({
    state: {
      ...base,
      step: 2,
      usbMounted: true,
      fstabUsb: "noauto",
      mountsUsb: "/dev/sdb1 vfat",
      cwdPath: "/mnt/usb",
      umountRes: `${busyRes} (busy)`,
      verdict: ko
        ? "셸이 /mnt/usb 안에 있으면 umount 실패 (EBUSY)"
        : "Process inside /mnt/usb -> umount EBUSY!",
      verdictTone: "danger",
    },
    caption: ko
      ? "누군가 /mnt/usb 를 작업 디렉터리나 열린 파일로 쓰면 EBUSY 로 막힌다."
      : "If a process has cwd or an open file under /mnt/usb, umount fails with EBUSY.",
  });

  vfs.busyTargets.delete("/mnt/usb");
  const okRes = vfs.umount("/mnt/usb");
  frames.push({
    state: {
      ...base,
      step: 3,
      usbMounted: false,
      fstabUsb: "noauto",
      mountsUsb: ko ? "제거됨" : "removed",
      cwdPath: "/",
      umountRes: okRes,
      verdict: ko ? "cd / 로 빠져나온 뒤 umount 성공!" : "After cd /, umount succeeds cleanly!",
      verdictTone: "done",
    },
    caption: ko
      ? "cd / 로 빠져나와 사용 중인 참조를 없애면 umount 가 성공한다."
      : "Once the shell leaves with cd /, umount succeeds and /proc/mounts drops the entry.",
  });

  return frames;
}

export function scenarios(locale: Locale): Scenario<MountPointsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "붙이면 가려짐" : "Mount shadows", frames: buildMountHide(ko) },
    { label: ko ? "fstab 과 EBUSY" : "fstab & EBUSY", frames: buildFstabEbusy(ko) },
  ];
}

export function describe(s: MountPointsState): string {
  if (s.mode === "mount-hide") {
    return `mount-hide step=${s.step} mounted=${s.usbMounted} hidden=${s.oldHidden} ls=${s.lsOut}`;
  }
  return `fstab-ebusy step=${s.step} mounts=${s.mountsUsb} cwd=${s.cwdPath} umount=${s.umountRes}`;
}

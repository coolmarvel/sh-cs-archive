import { describe, expect, it } from "vitest";
import { VfsModel } from "./model";

describe("VfsModel 공용 모형", () => {
  it("마운트는 원래 파일을 가리고(지우지 않음), 사용 중이면 EBUSY, 떼면 원래 파일이 다시 보인다", () => {
    const vfs = new VfsModel();
    expect(vfs.listDir("/mnt/usb")).toEqual(["old.txt"]);
    vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
    expect(vfs.listDir("/mnt/usb")).toEqual(["photos"]);
    expect(vfs.resolvePath("/mnt/usb/old.txt").error).toBe("ENOENT");

    vfs.busyTargets.add("/mnt/usb");
    expect(vfs.umount("/mnt/usb")).toBe("EBUSY");
    vfs.busyTargets.delete("/mnt/usb");
    expect(vfs.umount("/mnt/usb")).toBe("OK");
    expect(vfs.listDir("/mnt/usb")).toEqual(["old.txt"]);
  });

  it("마운트 지점 건너기, /proc/self 링크 확장, 상대 경로 .., /.. == / 를 정확히 해석한다", () => {
    const vfs = new VfsModel();
    vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
    const usb = vfs.resolvePath("/mnt/usb/photos/cat.jpg");
    expect(usb.ok).toBe(true);
    expect(usb.fs).toBe("vfat");
    expect(usb.finalPath).toBe("/mnt/usb/photos/cat.jpg");

    const proc = vfs.resolvePath("/proc/self/status");
    expect(proc.ok).toBe(true);
    expect(proc.fs).toBe("proc");
    expect(proc.finalPath).toBe("/proc/4242/status");
    expect(proc.symlinksFollowed).toBe(1);

    const rel = vfs.resolvePath("../../etc/hostname", "/home/sh");
    expect(rel.ok).toBe(true);
    expect(rel.finalPath).toBe("/etc/hostname");

    expect(vfs.resolvePath("/..").finalPath).toBe("/");
  });

  it("심볼릭 링크 뒤 .. 는 링크 대상 기준으로 해석되어 /a/link/.. -> /x/y 가 된다", () => {
    const vfs = new VfsModel();
    const res = vfs.resolvePath("/a/link/..");
    expect(res.ok).toBe(true);
    expect(res.finalPath).toBe("/x/y");
    const noFollow = vfs.resolvePath("/a/link", "/", false);
    expect(noFollow.ok).toBe(true);
    expect(noFollow.finalPath).toBe("/a/link");
  });

  it("ENOENT, ENOTDIR, EACCES, 그리고 심볼릭 링크 40회 통과 대 41회 ELOOP 를 구분한다", () => {
    const vfs = new VfsModel();
    vfs.mount("/mnt/usb", "/dev/sdb1", "vfat");
    expect(vfs.resolvePath("/mnt/usb/dog.jpg").error).toBe("ENOENT");
    expect(vfs.resolvePath("/etc/hostname/x").error).toBe("ENOTDIR");
    expect(vfs.resolvePath("/secret/file").error).toBe("EACCES");
    expect(vfs.resolvePath("/loop1").error).toBe("ELOOP");

    vfs.addSymlinkChain("/sym", 41);
    expect(vfs.resolvePath("/sym/s40").ok).toBe(true);
    expect(vfs.resolvePath("/sym/s41").error).toBe("ELOOP");
  });
});

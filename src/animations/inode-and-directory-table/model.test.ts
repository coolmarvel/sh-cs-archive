import { describe, expect, it } from "vitest";
import {
  BLOCK_SIZE,
  EXT4_INLINE_SYMLINK_LIMIT,
  FIRST_INO,
  FsError,
  MAX_SYMLINKS,
  MiniFs,
  resolveRelativeSymlink,
} from "./model";

describe("MiniFs 공용 모형 (OS-020)", () => {
  it("이름표와 inode 를 분리해 관리하고 삭제 뒤 빈 번호를 재사용한다", () => {
    const fs = new MiniFs();
    const a = fs.echo("draft", "a.txt");
    expect(a).toBe(FIRST_INO);
    expect(fs.inode(a).links).toBe(1);
    expect(fs.inode(a).size).toBe(6);

    fs.unlink("a.txt");
    expect(fs.usedInodes()).toBe(0);
    expect(fs.usedBlocks()).toBe(0);

    const b = fs.echo("two", "b.txt");
    expect(b).toBe(FIRST_INO);
  });

  it("블록이 남아 있어도 inode 한도에 닿으면 ENOSPC 를 낸다", () => {
    const fs = new MiniFs({ maxInodes: 3, maxBlocks: 6 });
    fs.echo("a", "f1");
    fs.echo("b", "f2");
    fs.touch("f3"); // 0바이트 파일: 블록 추가 없이 inode 만 소비
    expect(fs.usedInodes()).toBe(3);
    expect(fs.usedBlocks()).toBe(2);
    expect(() => fs.touch("f4")).toThrowError(FsError);
    try {
      fs.touch("f4");
    } catch (e) {
      expect((e as FsError).errno).toBe("ENOSPC");
    }
  });

  it("하드 링크는 같은 inode 의 링크 수만 늘리고 디렉터리·다른 마운트·중복 이름은 거부한다", () => {
    const fs = new MiniFs();
    const ino = fs.echo("draft", "a.txt");
    fs.link("a.txt", "b.txt");
    expect(fs.lookup("b.txt")).toBe(ino);
    expect(fs.inode(ino).links).toBe(2);
    expect(fs.usedInodes()).toBe(1);
    expect(fs.namedBlocks()).toBe(1);

    fs.echo("final", "b.txt");
    expect(fs.read(fs.lookup("a.txt"))).toBe("draft final");

    fs.unlink("a.txt");
    expect(fs.inode(ino).links).toBe(1);
    expect(fs.read(fs.lookup("b.txt"))).toBe("draft final");

    // 디렉터리 링크 수: 부모 d + 안의 . = 2, 일반 파일 불변, 하위 디렉터리마다 +1
    const d = fs.mkdir("d");
    expect(fs.inode(d).links).toBe(2);
    fs.touch("d/f");
    expect(fs.inode(d).links).toBe(2);
    fs.mkdirChild("d", "d/s1");
    fs.mkdirChild("d", "d/s2");
    expect(fs.inode(d).links).toBe(4);

    expect(() => fs.link("d", "d2")).toThrowError("EPERM");
    expect(() => fs.link("b.txt", "b.txt")).toThrowError("EEXIST");
    expect(() => fs.link("b.txt", "other", true)).toThrowError("EXDEV");
  });

  it("열린 채 unlink 된 파일은 df 에 남고 du 에서 사라지며, truncate 또는 close 로 공간이 회수된다", () => {
    const fs = new MiniFs();
    const fd = fs.open("app.log", true);
    fs.append(fd, "blk1", BLOCK_SIZE);
    fs.append(fd, "blk2", BLOCK_SIZE);
    expect(fs.usedBlocks()).toBe(2);
    expect(fs.namedBlocks()).toBe(2);

    fs.unlink("app.log");
    expect(fs.inode(fd).links).toBe(0);
    expect(fs.inode(fd).opens).toBe(1);
    expect(fs.usedBlocks()).toBe(2);
    expect(fs.namedBlocks()).toBe(0);

    // 이름 없이도 계속 기록 가능
    fs.append(fd, "blk3", BLOCK_SIZE);
    expect(fs.usedBlocks()).toBe(3);

    // : > /proc/PID/fd/3 에 해당하는 truncate 로 즉시 블록 해제
    fs.truncate(fd);
    expect(fs.usedBlocks()).toBe(0);
    expect(fs.inode(fd).opens).toBe(1);

    // close 로 inode 자체 회수
    fs.close(fd);
    expect(fs.usedInodes()).toBe(0);
  });

  it("심볼릭 링크는 별도 inode 를 쓰고 매달린 링크 쓰기·상대 경로·40회 ELOOP 경계를 따른다", () => {
    const fs = new MiniFs();
    const orig = fs.echo("v1", "notes.txt");
    const sym = fs.symlink("notes.txt", "link");
    expect(sym).not.toBe(orig);
    expect(fs.inode(orig).links).toBe(1);
    expect(fs.inode(sym).size).toBe(9);
    expect(fs.inode(sym).size).toBeLessThan(EXT4_INLINE_SYMLINK_LIMIT);
    expect(fs.resolve("link")).toEqual({
      ino: orig,
      name: "notes.txt",
      trail: ["link", "notes.txt"],
    });

    // 원본 삭제 -> 매달린 링크 -> 같은 번호 재할당해도 이름으로 찾으므로 끊김
    fs.unlink("notes.txt");
    expect(fs.resolve("link").ino).toBeNull();
    const memo = fs.echo("other", "memo.txt");
    expect(memo).toBe(orig);
    expect(fs.resolve("link").ino).toBeNull();

    // 매달린 링크에 O_CREAT 쓰기 -> 적힌 이름으로 새 파일 생성
    const created = fs.echo("v2", "link");
    expect(fs.lookup("notes.txt")).toBe(created);
    expect(fs.resolve("link").ino).toBe(created);

    // 상대 경로는 링크가 놓인 디렉터리 기준
    expect(resolveRelativeSymlink("/srv/app", "app/conf/app.conf")).toBe(
      "/srv/app/app/conf/app.conf",
    );
    expect(resolveRelativeSymlink("/srv/app", "conf/app.conf")).toBe("/srv/app/conf/app.conf");

    // 40회 성공 대 41회 ELOOP
    const chain = new MiniFs();
    const leaf = chain.touch("c0");
    for (let i = 1; i <= MAX_SYMLINKS + 1; i++) chain.symlink(`c${i - 1}`, `c${i}`);
    expect(chain.resolve(`c${MAX_SYMLINKS}`).ino).toBe(leaf);
    expect(() => chain.resolve(`c${MAX_SYMLINKS + 1}`)).toThrowError("ELOOP");
  });

  it("rename 은 원자적으로 이름표를 바꾸고, 열린 fd 와 다른 하드 링크는 옛 inode 를 유지한다", () => {
    const fs = new MiniFs();
    const logIno = fs.open("app.log", true);
    fs.append(logIno, "req1");
    fs.rename("app.log", "app.log.1");
    const newIno = fs.touch("app.log");
    expect(newIno).not.toBe(logIno);
    fs.append(logIno, "req2");
    expect(fs.read(fs.lookup("app.log.1"))).toBe("req1 req2");
    expect(fs.read(fs.lookup("app.log"))).toBe("");
    fs.close(logIno);

    // 원자적 바꿔치기: backup.conf 는 옛 inode 유지
    const conf1 = fs.echo("port=80", "app.conf");
    fs.link("app.conf", "backup.conf");
    const conf2 = fs.echo("port=90", ".tmp");
    fs.rename(".tmp", "app.conf");
    expect(fs.lookup("app.conf")).toBe(conf2);
    expect(fs.lookup("backup.conf")).toBe(conf1);
    expect(fs.inode(conf1).links).toBe(1);

    // 같은 inode 의 두 이름 rename 은 무동작
    fs.link("app.conf", "app.same");
    fs.rename("app.conf", "app.same");
    expect(fs.inode(conf2).links).toBe(2);
    expect(() => fs.rename("app.conf", "remote", true)).toThrowError("EXDEV");
  });
});

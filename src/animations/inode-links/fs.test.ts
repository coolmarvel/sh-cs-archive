// 작은 파일 시스템 검사 (OS-020): 이름, 링크 수, 열린 수, 블록을 놓아주는 때
import { describe, expect, it } from "vitest";
import { BLOCK, FsError, MAX_SYMLINKS, MiniFs, namedBlocks, usedBlocks } from "./fs";

const errno = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    if (e instanceof FsError) return e.errno;
    throw e;
  }
  return "0";
};
/** 이름표를 "a.txt>13 b.txt>13" 꼴로 */
const names = (fs: MiniFs) =>
  fs
    .snapshot()
    .names.flatMap((n) => (n ? [`${n.name}>${n.ino}`] : []))
    .join(" ");

describe("하드 링크 (CASE-280, CASE-281)", () => {
  it("링크를 더하면 이름과 링크 수만 늘고 inode 와 블록은 그대로다", () => {
    const fs = new MiniFs();
    const ino = fs.echo("draft", "a.txt");
    const before = fs.snapshot();
    fs.link("a.txt", "b.txt");
    const after = fs.snapshot();
    expect(names(fs)).toBe("a.txt>13 b.txt>13");
    expect(fs.inode(ino)).toEqual({ ...before.inodes[0]!, links: 2 });
    expect(after.blocks).toEqual(before.blocks);
  });
  it("어느 이름으로 쓰든 같은 내용이고, 이름을 하나 지워도 남는다", () => {
    const fs = new MiniFs();
    fs.echo("draft", "a.txt");
    fs.link("a.txt", "b.txt");
    fs.echo("final", "b.txt");
    expect(fs.read(fs.lookup("a.txt"))).toBe("draft final");
    expect(fs.inode(13).size).toBe(12);
    fs.unlink("a.txt");
    expect(fs.read(fs.lookup("b.txt"))).toBe("draft final");
    expect(errno(() => fs.lookup("a.txt"))).toBe("ENOENT");
  });
  it("마지막 이름을 지우면 블록까지 놓이고, 다음 파일이 같은 번호를 받는다", () => {
    const fs = new MiniFs();
    fs.echo("draft", "a.txt");
    fs.unlink("a.txt");
    expect(usedBlocks(fs.snapshot())).toBe(0);
    expect(fs.echo("new", "c.txt")).toBe(13);
  });
  it("이미 있는 이름으로는 링크를 만들지 못한다", () => {
    const fs = new MiniFs();
    fs.echo("x", "a");
    fs.echo("y", "b");
    expect(errno(() => fs.link("a", "b"))).toBe("EEXIST");
    expect(errno(() => fs.symlink("a", "b"))).toBe("EEXIST");
  });
});

describe("심볼릭 링크 (CASE-282, CASE-283)", () => {
  it("따로 inode 를 쓰고 원본의 링크 수는 그대로, 크기는 적힌 경로의 길이, 블록 없음", () => {
    const fs = new MiniFs();
    fs.echo("v1", "notes.txt");
    fs.symlink("notes.txt", "link");
    expect(fs.inode(13).links).toBe(1);
    expect(fs.inode(14)).toMatchObject({ kind: "symlink", size: 9, blocks: [], links: 1 });
    expect(fs.resolve("link").trail).toEqual(["link", "notes.txt"]);
  });
  it("대상이 없으면 ENOENT, 같은 이름이 다시 생기면 다른 inode 로 이어진다", () => {
    const fs = new MiniFs();
    fs.echo("v1", "notes.txt");
    fs.symlink("notes.txt", "link");
    fs.unlink("notes.txt");
    expect(errno(() => fs.open("link"))).toBe("ENOENT");
    expect(fs.lookup("link")).toBe(14);
    fs.echo("memo", "memo.txt");
    fs.echo("v2", "notes.txt");
    expect(fs.resolve("link").ino).toBe(15);
  });
  it("매달린 링크에 쓰면 링크에 적힌 이름으로 새 파일이 생긴다", () => {
    const fs = new MiniFs();
    fs.symlink("notes.txt", "link");
    fs.echo("v2", "link");
    expect(names(fs)).toBe("link>13 notes.txt>14");
  });
  it("지우면 링크만 사라진다", () => {
    const fs = new MiniFs();
    fs.echo("v1", "notes.txt");
    fs.symlink("notes.txt", "link");
    fs.unlink("link");
    expect(names(fs)).toBe("notes.txt>13");
  });
  it(`링크 ${MAX_SYMLINKS}개까지 따라가고 하나 더 많으면 ELOOP, 고리도 ELOOP`, () => {
    const fs = new MiniFs();
    fs.echo("end", "t");
    for (let i = 1; i <= MAX_SYMLINKS + 1; i++) fs.symlink(i === 1 ? "t" : `l${i - 1}`, `l${i}`);
    expect(fs.resolve(`l${MAX_SYMLINKS}`).ino).toBe(13);
    expect(errno(() => fs.resolve(`l${MAX_SYMLINKS + 1}`))).toBe("ELOOP");
    fs.symlink("y", "x");
    fs.symlink("x", "y");
    expect(errno(() => fs.open("x"))).toBe("ELOOP");
  });
  it("심볼릭 링크에 하드 링크를 만들면 링크 자체의 이름이 는다 (link(2))", () => {
    const fs = new MiniFs();
    fs.symlink("nowhere", "s");
    fs.link("s", "h");
    expect(fs.inode(fs.lookup("h"))).toMatchObject({ kind: "symlink", links: 2 });
  });
});

describe("열린 파일과 rename (CASE-284, CASE-285)", () => {
  it("열린 동안에는 이름이 없어도 블록이 남고 닫으면 놓인다. df 와 du 가 갈린다", () => {
    const fs = new MiniFs();
    const ino = fs.open("app.log", true);
    fs.append(ino, "log1", BLOCK);
    fs.append(ino, "log2", BLOCK);
    fs.unlink("app.log");
    expect(fs.inode(ino)).toMatchObject({ links: 0, opens: 1, blocks: [500, 501] });
    expect([usedBlocks(fs.snapshot()), namedBlocks(fs.snapshot())]).toEqual([2, 0]);
    expect(fs.echo("n", "other")).toBe(14); // 열려 있는 번호는 다시 쓰지 않는다
    fs.close(ino);
    expect(usedBlocks(fs.snapshot())).toBe(1);
  });
  it("이름을 바꿔도 inode 번호와 열린 서술자는 그대로다", () => {
    const fs = new MiniFs();
    const fd = fs.open("app.log", true);
    fs.rename("app.log", "app.log.1");
    fs.append(fd, "req2");
    expect(fs.read(fs.lookup("app.log.1"))).toBe("req2");
    expect(errno(() => fs.lookup("app.log"))).toBe("ENOENT");
  });
  it("있는 이름 위로 옮기면 옛 inode 는 이름을 하나 잃고, 다른 이름이 있으면 남는다", () => {
    const fs = new MiniFs();
    fs.echo("old", "app.conf");
    fs.link("app.conf", "backup.conf");
    fs.echo("new", "tmp");
    fs.rename("tmp", "app.conf");
    expect(names(fs)).toBe("app.conf>14 backup.conf>13");
    expect(fs.read(13)).toBe("old");
    expect(fs.inode(13).links).toBe(1);
  });
  it("같은 파일의 두 이름 사이 rename 은 아무 일도 하지 않는다", () => {
    const fs = new MiniFs();
    fs.echo("x", "a");
    fs.link("a", "b");
    const before = fs.snapshot();
    fs.rename("a", "b");
    expect(fs.snapshot()).toEqual(before);
  });
});

describe("불변식 (CASE-286)", () => {
  it("무작위 3000번: 링크 수 = 이름 수, 참조가 없는 inode 는 없음, 블록 주인은 하나, du <= df", () => {
    let x = 20261216;
    const next = (n: number) => {
      x ^= x << 13;
      x >>>= 0;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      return x % n;
    };
    const fs = new MiniFs();
    const held: number[] = [];
    const pick = () => "abcdef"[next(6)];
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const ops: [string, () => void][] = [
        ["echo", () => fs.echo("t", pick())],
        ["link", () => fs.link(pick(), pick())],
        ["symlink", () => fs.symlink(pick(), pick())],
        ["unlink", () => fs.unlink(pick())],
        ["unlink", () => fs.unlink(pick())],
        ["rename", () => fs.rename(pick(), pick())],
        ["open", () => void held.push(fs.open(pick()))],
        ["write", () => held.length && fs.append(held[next(held.length)], "w", BLOCK)],
        ["close", () => held.length && fs.close(held.splice(next(held.length), 1)[0])],
      ];
      const [label, run] = ops[next(ops.length)];
      seen.add(`${label} ${errno(run)}`);
      const s = fs.snapshot();
      for (const n of s.inodes) {
        if (!n) continue;
        expect(n.links).toBe(s.names.filter((e) => e?.ino === n.ino).length);
        expect(n.opens).toBe(held.filter((h) => h === n.ino).length);
        expect(n.links + n.opens).toBeGreaterThan(0);
      }
      const owned = s.inodes.flatMap((n) => n?.blocks ?? []);
      expect(new Set(owned).size).toBe(owned.length);
      expect(owned.length).toBe(usedBlocks(s));
      expect(namedBlocks(s)).toBeLessThanOrEqual(usedBlocks(s));
      const live = s.names.flatMap((n) => (n ? [n.name] : []));
      expect(new Set(live).size).toBe(live.length);
    }
    // 성공과 오류가 골고루 나왔는지
    for (const k of ["echo ELOOP", "link EEXIST", "open ENOENT", "open ELOOP", "rename 0"])
      expect(seen).toContain(k);
  });
});

// 쓰기는 운영체제의 메모리까지, 내리기는 저장 장치까지 간다. 무엇이 꺼지느냐에 따라 남는 것이 다르다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Layer = "program" | "system" | "disk";
export type Act = "wants" | "writes" | "flushes" | "saved" | "off" | "died" | "later" | "reads";

export interface FlushState {
  /** 글이 있는 자리 */
  has: Readonly<Record<Layer, boolean>>;
  /** 켜져 있나. 저장 장치에 적은 것은 꺼져도 남는다 */
  on: { program: boolean; system: boolean };
  act: Act;
  /** 프로그램이 지금 아는 것 */
  answer: "none" | "written" | "waiting" | "flushed" | "found" | "missing";
  /** 읽을 때 저장 장치에서 올려 왔나. 운영체제의 메모리에 있었다면 거기서 바로 읽는다 */
  fetched: boolean;
}

class Machine {
  private has: Record<Layer, boolean> = { program: true, system: false, disk: false };
  private on = { program: true, system: true };
  private answer: FlushState["answer"] = "none";
  private fetched = false;
  view(act: Act): FlushState {
    return {
      has: { ...this.has },
      on: { ...this.on },
      act,
      answer: this.answer,
      fetched: this.fetched,
    };
  }
  /** 운영체제가 제 메모리에 받아 두고 곧바로 답한다 */
  write() {
    this.has.system = this.has.program;
    this.answer = "written";
    return this.view("writes");
  }
  askFlush() {
    this.answer = "waiting";
    return this.view("flushes");
  }
  /** 저장 장치가 다 적은 뒤에야 답한다 */
  flushed() {
    this.has.disk = this.has.system;
    this.answer = "flushed";
    return this.view("saved");
  }
  powerOff() {
    this.has.program = this.has.system = false;
    this.on = { program: false, system: false };
    this.answer = "none";
    return this.view("off");
  }
  kill() {
    this.has.program = false;
    this.on.program = false;
    this.answer = "none";
    return this.view("died");
  }
  /** 아무도 시키지 않아도 운영체제가 나중에 스스로 내린다 */
  later() {
    this.has.disk = this.has.system;
    return this.view("later");
  }
  /** 다시 켜서 파일을 읽는다. 운영체제의 메모리에 없으면 저장 장치에서 올린다 */
  reopen() {
    this.on = { program: true, system: true };
    this.fetched = !this.has.system && this.has.disk;
    this.has.system = this.has.system || this.has.disk;
    this.has.program = this.has.system;
    this.answer = this.has.program ? "found" : "missing";
    return this.view("reads");
  }
}

export function scenarios(locale: Locale): Scenario<FlushState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: FlushState[], captions: string[]): Scenario<FlushState> => ({
    label,
    frames: captions.map((caption, i): Frame<FlushState> => ({ state: states[i], caption })),
  });

  const a = new Machine();
  const only = [a.view("wants"), a.write(), a.powerOff(), a.reopen()];

  const b = new Machine();
  const flushed = [b.write(), b.askFlush(), b.flushed(), b.powerOff(), b.reopen()];

  const c = new Machine();
  const died = [c.write(), c.kill(), c.later(), c.reopen()];

  return [
    make(ko ? "쓰기만 하면" : "Write only", only, [
      ko
        ? "프로그램이 '주문 7' 을 파일에 남기려 합니다. 아직 프로그램의 메모리에만 있습니다."
        : "A program wants to keep 'order 7' in a file. So far it is only in the program's own memory.",
      ko
        ? "쓰기를 부릅니다. 운영체제가 제 메모리에 받아 두고 '썼다' 고 답합니다. 금방 끝납니다."
        : "It calls write. The system takes a copy into its own memory and says 'written' right away.",
      ko
        ? "전원이 나갑니다. 두 메모리에 있던 글이 함께 사라집니다."
        : "The power goes out. Both copies were in memory, so both are gone.",
      ko
        ? "다시 켜서 파일을 읽습니다. '주문 7' 이 없습니다. 썼다는 답은 받았는데도 그렇습니다."
        : "Power is back and the program reads the file. No 'order 7', although it was told 'written'.",
    ]),
    make(ko ? "내리면" : "Write, then flush", flushed, [
      ko
        ? "이번에도 쓰기까지 마쳤습니다. '주문 7' 은 운영체제의 메모리에 있습니다."
        : "Again the write is done, and 'order 7' is in the system's memory.",
      ko
        ? "내리기를 부릅니다. 이번에는 답이 바로 오지 않습니다. 프로그램은 기다립니다."
        : "The program calls flush. This time the answer does not come at once, and it has to wait.",
      ko
        ? "저장 장치가 다 적었습니다. 그제야 '내렸다' 는 답이 옵니다."
        : "The storage device has it. Only now does the answer 'flushed' arrive.",
      ko
        ? "전원이 나갑니다. 메모리는 또 비었지만, 저장 장치에 적은 것은 그대로입니다."
        : "The power goes out. Memory is empty again, but what storage holds stays there.",
      ko
        ? "다시 켜서 파일을 읽으니 '주문 7' 이 있습니다."
        : "Power is back. The program reads the file, and 'order 7' is there.",
    ]),
    make(ko ? "프로그램만 죽으면" : "Only the program dies", died, [
      ko
        ? "쓰기까지 마쳤고, 내리기는 부르지 않았습니다."
        : "The write is done. The program has not called flush.",
      ko
        ? "프로그램이 죽습니다. 전원도 운영체제도 멀쩡하니, 넘겨 둔 글은 그대로입니다."
        : "The program dies. Power and the system are fine, so the copy it handed over is still there.",
      ko
        ? "얼마 뒤 운영체제가 스스로 저장 장치에 내립니다."
        : "A while later the system writes it to storage on its own.",
      ko
        ? "프로그램을 다시 켜서 읽습니다. 운영체제의 메모리에 아직 있어 거기서 바로 옵니다."
        : "The program starts again and reads the file. 'Order 7' comes straight from the system's memory.",
    ]),
  ];
}

export function describe(s: FlushState): string {
  const where = (["program", "system", "disk"] as const).filter((l) => s.has[l]);
  const name = { program: "프로그램", system: "운영체제", disk: "저장 장치" };
  const answer = {
    none: "답 없음",
    written: "썼다는 답",
    waiting: "기다리는 중",
    flushed: "내렸다는 답",
    found: "파일에 있음",
    missing: "파일에 없음",
  }[s.answer];
  const off = [!s.on.program && "프로그램 꺼짐", !s.on.system && "운영체제 꺼짐"].filter(Boolean);
  return `주문 7: ${where.map((l) => name[l]).join(", ") || "아무 데도 없음"} / ${[answer, ...off].join(", ")}`;
}

// 주문을 적는 두 서버: 건너가기, 꺼지기, 승격, 따로 쌓이기 (DB-008).

export type Role = "primary" | "standby";
export interface Server {
  role: Role;
  on: boolean;
  orders: readonly number[];
}

export class Two {
  private readonly servers: Server[];

  constructor(first: readonly number[]) {
    this.servers = [
      { role: "primary", on: true, orders: [...first] },
      { role: "standby", on: true, orders: [...first] },
    ];
  }

  at(i: number): Server {
    return this.servers[i];
  }
  private set(i: number, next: Partial<Server>) {
    this.servers[i] = { ...this.servers[i], ...next };
    return this;
  }
  /** 쓰기는 켜져 있는 주 서버만 받는다. 스스로 주 서버라고 믿으면 그것으로 충분하다 */
  order(i: number, id: number) {
    const s = this.servers[i];
    if (!s.on || s.role !== "primary") throw new Error("이 서버는 쓰기를 받지 않는다");
    return this.set(i, { orders: [...s.orders, id] });
  }
  /** 남은 로그가 건너간다. 받는 쪽이 보내는 쪽의 앞부분일 때만 이어진다 */
  follow(from: number, to: number) {
    const [a, b] = [this.servers[from].orders, this.servers[to].orders];
    if (!b.every((id, k) => id === a[k])) throw new Error("로그가 갈라져 이을 수 없다");
    return this.set(to, { orders: [...a] });
  }
  power(i: number, on: boolean) {
    return this.set(i, { on });
  }
  promote(i: number) {
    return this.set(i, { role: "primary" });
  }
  demote(i: number) {
    return this.set(i, { role: "standby" });
  }
  /** 두 서버에 다 있는 주문인가 */
  shared(id: number) {
    return this.servers.every((s) => s.orders.includes(id));
  }
}

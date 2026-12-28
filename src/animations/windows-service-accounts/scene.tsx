"use client";

// 서비스의 계정 (OS-009). 첫 시나리오는 왼쪽이 내 로그온 세션, 오른쪽이 서비스의 로그온 세션이고 아래가 공유 폴더다.
// 구역마다 여는 이름과 드라이브 문자의 표가 따로 있다. 둘째 시나리오는 위가 서비스와 바깥의 서버, 아래가 계정의 표다.
import { Block, Board, Pill, ScenePlayer, Wire, Zone, type StageView } from "@/components/stage";
import { useLocale } from "@/lib/i18n/locale-context";
import {
  ACCOUNTS,
  ACCOUNT_NAMES,
  BY_LETTER,
  DRIVES,
  SHARE,
  WHO,
  describe,
  scenarios,
  type Account,
  type AccountState,
  type DriveState,
  type Who,
} from "./frames";

function Drive({ s, v, ko }: { s: DriveState; v: StageView; ko: boolean }) {
  const title: Record<Who, string> = ko
    ? { me: "내 로그온 세션", service: "서비스의 로그온 세션" }
    : { me: "my logon session", service: "logon session of the service" };
  const zone = { y: v.pick(204, 168), w: v.pick(396, 180), h: v.pick(320, 288) };
  const x = (who: Who) => v.cx + (who === "me" ? -1 : 1) * v.pick(218, 95);
  const box = v.pick(320, 154);
  const path = { y: v.pick(148, 114), h: v.pick(68, 52) };
  const table = { y: v.pick(280, 238), h: v.pick(84, 68) };
  const server = { x: v.cx, y: v.pick(464, 408), w: v.pick(320, 210), h: v.pick(76, 58) };
  // 이 단계에 그 세션이 하는 일: 드라이브 문자를 표에서 찾나, 찾지 못했나, 공유 폴더에 닿나
  const now = (who: Who) => s.who === who;
  const letter = (who: Who) => now(who) && s.path === BY_LETTER;
  const lost = (who: Who) => letter(who) && !s.to;
  const side = (who: Who) => (who === "me" ? -1 : 1);
  return (
    <>
      {WHO.map((who) => (
        <Zone
          key={`zone${who}`}
          x={x(who)}
          {...zone}
          label={title[who]}
          tone={who === "me" ? "active" : "violet"}
          on={now(who)}
          size={v.pick(20, 13)}
        />
      ))}
      {WHO.map((who) => (
        <Wire
          key={`look${who}`}
          from={{ x: x(who), y: path.y + path.h / 2 + v.pick(12, 10) }}
          to={{ x: x(who), y: table.y - table.h / 2 - v.pick(16, 13) }}
          tone={lost(who) ? "danger" : "focus"}
          active={letter(who)}
          dim={!letter(who)}
          arrow
        />
      ))}
      {WHO.map((who) => (
        <Wire
          key={`reach${who}`}
          from={{
            x: x(who) - side(who) * v.pick(30, 16),
            y: zone.y + zone.h / 2 + v.pick(8, 6),
          }}
          to={{
            x: server.x + side(who) * v.pick(96, 62),
            y: server.y - server.h / 2 - v.pick(14, 12),
          }}
          tone="done"
          active={now(who) && Boolean(s.to)}
          dim={!(now(who) && s.to)}
          arrow
        />
      ))}
      {WHO.map((who) => (
        <Block
          key={`path${who}`}
          x={x(who)}
          y={path.y}
          w={box}
          h={path.h}
          size={v.pick(24, 16)}
          label={now(who) && s.path ? s.path : ko ? "여는 파일 없음" : "opens nothing"}
          mono={now(who)}
          tone={lost(who) ? "danger" : now(who) ? "focus" : "dark"}
          lift={now(who)}
          dim={!now(who)}
        />
      ))}
      {WHO.map((who) => {
        const share = DRIVES[who]["Z:"];
        return (
          <Block
            key={`table${who}`}
            x={x(who)}
            y={table.y}
            w={box}
            h={table.h}
            size={v.pick(24, 16)}
            label={share ? `Z: = ${share}` : ko ? "Z: 없음" : "no Z:"}
            sub={ko ? "드라이브 문자의 표" : "drive letters"}
            mono={Boolean(share)}
            tone={lost(who) ? "danger" : letter(who) ? "done" : share ? "idle" : "ghost"}
            lift={letter(who)}
          />
        );
      })}
      <Block
        key="share"
        {...server}
        size={v.pick(26, 19)}
        label={SHARE}
        sub={ko ? "다른 컴퓨터의 공유 폴더" : "a share on another computer"}
        tone={s.to ? "done" : "dark"}
        lift={Boolean(s.to)}
      />
      {s.seen ? (
        <Pill
          key="seen"
          x={x("service") + v.pick(74, 42)}
          y={(zone.y + zone.h / 2 + server.y - server.h / 2) / 2}
          text={ko ? "온 사람: PC$" : "visitor: PC$"}
          size={v.pick(20, 13)}
          tone="focus"
        />
      ) : null}
    </>
  );
}

function Accounts({ s, v, ko }: { s: AccountState; v: StageView; ko: boolean }) {
  const name: Record<Account, string> = {
    LocalSystem: "LocalSystem",
    NetworkService: "NetworkService",
    LocalService: "LocalService",
    user: ko ? "사용자 계정" : "a user account",
  };
  const here = ko
    ? { wide: "거의 다 된다", small: "조금만 된다", own: "그 계정만큼" }
    : { wide: "nearly all", small: "little", own: "like the user" };
  const network = ko
    ? { computer: "컴퓨터 PC$", nobody: "이름 없음", own: "그 계정" }
    : { computer: "PC$", nobody: "no name", own: "the user" };
  const box = { y: v.pick(104, 72), w: v.pick(300, 150), h: v.pick(92, 72) };
  const left = v.cx - v.pick(250, 108);
  const right = v.cx + v.pick(250, 108);
  const seen = s.at ? network[ACCOUNTS[s.at].network] : "?";
  return (
    <>
      <Block
        key="service"
        x={left}
        {...box}
        size={v.pick(26, 18)}
        mono={false}
        label={ko ? "서비스" : "the service"}
        sub={s.at ? name[s.at] : ko ? "어떤 계정으로?" : "as which account?"}
        tone={s.at ? "active" : "idle"}
        lift={s.at !== null}
      />
      <Wire
        key="out"
        from={{ x: left + box.w / 2 + v.pick(22, 14), y: box.y }}
        to={{ x: right - box.w / 2 - v.pick(14, 9), y: box.y }}
        tone="focus"
        active={s.at !== null}
        dim={!s.at}
        arrow
      />
      <Block
        key="server"
        x={right}
        {...box}
        size={v.pick(26, 18)}
        mono={false}
        label={ko ? "다른 컴퓨터" : "another computer"}
        sub={ko ? `보이는 이름: ${seen}` : `sees: ${seen}`}
        tone={s.at ? "focus" : "dark"}
      />
      <Board
        key="accounts"
        x={v.cx}
        y={v.pick(348, 294)}
        size={v.pick(26, 20)}
        cols={[
          { label: ko ? "계정" : "account", w: v.pick(300, 142) },
          { label: ko ? "이 컴퓨터에서" : "on this PC", w: v.pick(270, 116) },
          { label: ko ? "네트워크에서" : "on the network", w: v.pick(270, 116) },
        ]}
        rows={ACCOUNT_NAMES.map((n) => ({
          key: n,
          cells: [name[n], here[ACCOUNTS[n].here], network[ACCOUNTS[n].network]],
          tone: s.at === n ? "focus" : "dark",
          lift: s.at === n,
        }))}
      />
    </>
  );
}

export function WindowsServiceAccountsScene() {
  const locale = useLocale();
  const ko = locale === "ko";
  return (
    <ScenePlayer
      title={ko ? "서비스는 누구로 도나" : "Who a service runs as"}
      scenarios={scenarios(locale)}
      describe={describe}
    >
      {(s, v) => (s.kind === "drive" ? Drive({ s, v, ko }) : Accounts({ s, v, ko }))}
    </ScenePlayer>
  );
}

// 자바와 JVM DNS 캐시 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_DNS_CACHE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "권한 서버가 www.example.com 의 A 레코드를 TTL 3600 으로 준다. 보안 관리자 없이 돌고 캐시 속성을 하나도 정하지 않은 OpenJDK 21 프로그램에서 InetAddress 가 이 이름을 찾은 결과를 캐시하는 시간은?",
      en: "An authoritative server gives the A record of www.example.com a TTL of 3600. In an OpenJDK 21 program running without a security manager and with no cache properties set, how long does InetAddress cache the result of looking up this name?",
    },
    choices: [
      { ko: "레코드의 TTL 인 3600초", en: "3600 seconds, the record's TTL" },
      { ko: "영원히", en: "Forever" },
      { ko: "30초", en: "30 seconds" },
      { ko: "10초", en: "10 seconds" },
    ],
    answer: 2,
    explanation: {
      ko: "JVM 의 이름 캐시는 레코드의 TTL 을 따르지 않고 networkaddress.cache.ttl 을 따른다. 정하지 않았을 때의 값은 보안 관리자가 있으면 영원히, 없으면 구현이 정하는데, OpenJDK 21 의 java.security 주석과 소스는 30초다. 10초는 못 찾은 결과를 캐시하는 networkaddress.cache.negative.ttl 의 기본값이다.",
      en: "The JVM's name cache does not follow the record's TTL; it follows networkaddress.cache.ttl. When unset, the value is forever with a security manager and implementation specific without one, which OpenJDK 21 sets to 30 seconds. 10 seconds is the default of networkaddress.cache.negative.ttl for failed lookups.",
    },
  },
  {
    prompt: {
      ko: "자바 애플리케이션에서 networkaddress.cache.ttl 값을 5초로 바꾸고 싶다. 올바른 방법은?",
      en: "You want to set networkaddress.cache.ttl to 5 seconds in a Java application. Which approach works?",
    },
    choices: [
      {
        ko: "java -Dnetworkaddress.cache.ttl=5 App 으로 실행한다",
        en: "Run java -Dnetworkaddress.cache.ttl=5 App",
      },
      {
        ko: "java.security 파일에 적거나 첫 이름 풀이보다 먼저 Security.setProperty 로 설정한다",
        en: "Set it in the java.security file or call Security.setProperty before the first lookup",
      },
      {
        ko: "InetAddress.getByName 을 한 번 호출한 뒤 System.setProperty 로 바꾼다",
        en: "Call InetAddress.getByName once and then change it with System.setProperty",
      },
      {
        ko: "/etc/resolv.conf 에 options ttl:5 를 적는다",
        en: "Add options ttl:5 to /etc/resolv.conf",
      },
    ],
    answer: 1,
    explanation: {
      ko: "networkaddress.cache.ttl 은 시스템 속성이 아니라 보안 속성이라 -D 나 System.setProperty 로는 바뀌지 않는다. java.security 파일에 적거나, 캐시 정책이 처음 한 번 읽히기 전(첫 이름 풀이 전)에 Security.setProperty 로 정해야 한다.",
      en: "networkaddress.cache.ttl is a security property, not a system property, so -D and System.setProperty do not set it. It must be set in java.security or via Security.setProperty before the first lookup, when the policy is read once.",
    },
  },
  {
    prompt: {
      ko: '자바 코드에서 InetAddress.getByName("203.0.113.80") 처럼 글자로 쓴 IPv4 주소를 넘기면 어떻게 동작하는가?',
      en: 'What happens when Java code passes a literal IPv4 address string such as InetAddress.getByName("203.0.113.80")?',
    },
    choices: [
      {
        ko: "항상 DNS 서버에 PTR 역조회를 보내 이름을 먼저 확인한다",
        en: "It always sends a PTR reverse lookup to DNS first",
      },
      {
        ko: "IP 주소 형식만 검사해 객체를 만들고 DNS 에는 묻지 않는다",
        en: "It only validates the IP address format and does not query DNS",
      },
      {
        ko: "도메인 이름이 아니므로 UnknownHostException 을 던진다",
        en: "It throws UnknownHostException because it is not a domain name",
      },
      {
        ko: "JVM 실패 캐시에 10초간 저장한다",
        en: "It stores an error in the JVM negative cache for 10 seconds",
      },
    ],
    answer: 1,
    explanation: {
      ko: "Java 21 InetAddress 문서에 따르면 글자로 쓴 IP 주소를 넘기면 주소 형식만 검사할 뿐 이름 서비스(DNS)에 질의하지 않는다.",
      en: "Per the Java 21 InetAddress specification, if a literal IP address is supplied, only the validity of the address format is checked and no DNS lookup is performed.",
    },
  },
];

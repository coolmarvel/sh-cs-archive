import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="page__title">페이지를 찾을 수 없습니다</h1>
      <p className="page__lead">
        주소가 바뀌었거나 아직 준비 중인 레슨입니다. 목차에서 다시 골라 주세요.
      </p>
      <Link href="/" className="sh-btn">
        홈으로
      </Link>
    </div>
  );
}

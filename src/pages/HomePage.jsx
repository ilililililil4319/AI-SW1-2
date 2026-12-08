// HomePage ( / ) — 소개 + 최근 TIL 3개
import { Link } from 'react-router-dom';
import { useTils } from '../hooks/useTils.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import StatusView from '../components/ui/StatusView.jsx';
import TilList from '../components/til/TilList.jsx';

export default function HomePage() {
  useDocumentTitle('');
  const { status, items, total, error, reload } = useTils({ limit: 3 });

  return (
    <>
      <section className="hero">
        <h1>오늘 배운 것을 한 줄이라도 남겨요</h1>
        <p>업무자동화와 창업을 꿈꾸는 Haha의 TIL(Today I Learned) 노트입니다.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/tils/new">새 TIL 쓰기</Link>
          <Link className="btn btn-secondary" to="/tils">전체 목록 보기</Link>
        </div>
      </section>

      <section aria-labelledby="recent-title">
        <div className="section-head">
          <h2 id="recent-title">최근 TIL</h2>
          {status === 'success' && <span className="muted">전체 {total}개</span>}
        </div>
        <StatusView status={status} error={error} onRetry={reload} isEmpty={items.length === 0}>
          <TilList items={items} />
        </StatusView>
      </section>
    </>
  );
}

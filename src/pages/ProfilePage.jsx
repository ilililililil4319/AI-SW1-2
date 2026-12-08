// ProfilePage ( /profile ) — 내 정보 + 내가 쓴 TIL 목록 (로그인 필요)
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTils } from '../hooks/useTils.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { formatDate } from '../lib/format.js';
import Card from '../components/ui/Card.jsx';
import StatusView from '../components/ui/StatusView.jsx';
import TilList from '../components/til/TilList.jsx';
import Button from '../components/ui/Button.jsx';

export default function ProfilePage() {
  useDocumentTitle('내 정보');
  const { user } = useAuth();
  const mine = useTils({ userId: user.id, limit: 100 });

  // 분류별 개수: items가 바뀔 때만 다시 계산 (useMemo)
  const stats = useMemo(() => {
    const counts = {};
    for (const til of mine.items) counts[til.category] = (counts[til.category] ?? 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [mine.items]);

  return (
    <>
      <h1>내 정보</h1>
      <Card as="section" className="profile">
        <p><strong>이메일</strong> {user.email}</p>
        <p><strong>가입일</strong> {formatDate(user.created_at)}</p>
        <p><strong>내 TIL</strong> {mine.status === 'success' ? `${mine.total}개` : '…'}</p>
        {stats.length > 0 && (
          <ul className="stats" aria-label="분류별 개수">
            {stats.map(([category, count]) => (
              <li key={category}>{category} {count}</li>
            ))}
          </ul>
        )}
      </Card>
      <h2>내가 쓴 TIL</h2>
      <StatusView
        status={mine.status}
        error={mine.error}
        onRetry={mine.reload}
        isEmpty={mine.items.length === 0}
        emptyAction={<Link className="btn btn-primary" to="/tils/new">첫 TIL 쓰기</Link>}
      >
        <TilList items={mine.items} />
        {mine.hasMore && <div className="more"><Button variant="secondary" loading={mine.loadingMore} onClick={mine.loadMore}>더 보기</Button></div>}
      </StatusView>
    </>
  );
}

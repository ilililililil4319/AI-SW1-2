// TilCard — 목록의 카드 한 장. props: til
// React.memo: 같은 til이면 다시 그리지 않는다 (검색어를 칠 때 카드 수십 장이 매번 다시 그려지는 것 방지)
import { memo } from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import { formatDate, summarize } from '../../lib/format.js';

function TilCard({ til }) {
  return (
    <Card className="til-card">
      <Link to={`/tils/${til.id}`} className="til-card-link">
        <div className="til-card-top">
          <CategoryBadge category={til.category} />
          <time dateTime={til.learned_on}>{formatDate(til.learned_on)}</time>
        </div>
        <h3 className="til-card-title">{til.title}</h3>
        <p className="til-card-summary">{summarize(til.content)}</p>
      </Link>
    </Card>
  );
}

export default memo(TilCard);

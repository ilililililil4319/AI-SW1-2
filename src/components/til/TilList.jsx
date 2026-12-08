// TilList — 카드 목록 (배열 → 카드 여러 장). props: items
import TilCard from './TilCard.jsx';

export default function TilList({ items }) {
  return (
    <ul className="til-list">
      {items.map((til) => (
        <li key={til.id}>
          <TilCard til={til} />
        </li>
      ))}
    </ul>
  );
}

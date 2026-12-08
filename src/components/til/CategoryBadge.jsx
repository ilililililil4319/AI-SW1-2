// CategoryBadge — 분류 이름표. props: category (분류마다 색이 다르다)
import { CATEGORIES } from '../../lib/constants.js';

export default function CategoryBadge({ category }) {
  const index = Math.max(0, CATEGORIES.indexOf(category));
  return <span className={`badge badge-${index}`}>{category}</span>;
}

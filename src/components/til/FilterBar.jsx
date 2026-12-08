// FilterBar — 검색어, 분류, 정렬 고르기. 값은 부모(TilListPage)가 들고 있고 여기는 보여 주고 알려 주기만 한다.
// props: search, category, sort, onChange(이름, 값)  → "상태 끌어올리기(lifting state up)"
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import { CATEGORIES, SORTS } from '../../lib/constants.js';

export default function FilterBar({ search, category, sort, onChange }) {
  const handle = (event) => onChange(event.target.name, event.target.value);
  return (
    <div className="filter-bar" role="search">
      <Input label="제목 검색" name="search" type="search" placeholder="예) useEffect" value={search} onChange={handle} />
      <Select label="분류" name="category" value={category} onChange={handle} options={CATEGORIES} placeholder="전체" />
      <Select label="정렬" name="sort" value={sort} onChange={handle} options={SORTS} />
    </div>
  );
}

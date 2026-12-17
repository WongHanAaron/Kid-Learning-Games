// CategoryNav: category tabs. Each tab links to /category/:id.
import { Link } from 'react-router-dom';
import { CATEGORIES } from '@/platform/data/registry';

export function CategoryNav({ active }: { active: string | null }) {
  return (
    <nav className="category-nav" role="navigation" aria-label="Game categories">
      {CATEGORIES.map((c) => (
        <Link
          key={c.id}
          to={`/category/${c.id}`}
          className={active === c.id ? 'category-tab active' : 'category-tab'}
          aria-current={active === c.id ? 'page' : undefined}
          data-testid={`category-tab-${c.id}`}
        >
          <span aria-hidden>{c.icon}</span> {c.label}
        </Link>
      ))}
    </nav>
  );
}

import type { SectionContext, Translate } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A bundle's items (how many of each, linked when sold on their own) under a small capital heading. Nothing for a
// product that isn't a bundle.
export const schema = { label: 'Bundle items', icon: 'package', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function BundleContents({ t, section }: Props) {
  const item = sectionProduct(section);
  if (!item?.bundle.length || !t('product.bundle')) return null;
  return (
    <div>
      <h2 style={{ margin: '0 0 var(--uk-space-2)', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', fontWeight: 500, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-heading)' }}>{t('product.bundle')}</h2>
      <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)' }}>
        {item.bundle.map((b, i) => (
          <li key={i}>
            {`${b.quantity} × `}
            {b.url ? <a href={b.url} style={{ color: 'inherit', textUnderlineOffset: 3 }}>{b.name}</a> : b.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

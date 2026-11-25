import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { Breadcrumbs, Heading, Icon, sectionProduct } from 'ui-kit';

// The product's trail (Home › its category › it, small), its name (the page's h1 on its own page, else an h2) and its
// rating from a reviews app. Nothing outside a product section.
export const schema = { label: 'Name', icon: 'text', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function ProductName({ t, site, section }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const rating = item.rating && t('product.rating') ? item.rating : null;
  return (
    <div>
      <div style={{ marginBottom: 'var(--uk-space-4)', fontSize: 'var(--uk-text-xs)' }}>
        <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
      </div>
      <Heading level={own ? 1 : 2} size="lg">{item.name}</Heading>
      {rating ? (
        <p style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
          <span aria-hidden="true" style={{ display: 'inline-flex', gap: 2, color: 'var(--uk-color-highlight)' }}>
            {Array.from({ length: Math.round(Math.min(5, Math.max(0, rating.average))) }, (_, i) => <Icon key={i} name="star" size={14} />)}
          </span>
          {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
        </p>
      ) : null}
    </div>
  );
}

import type { ProductData, SiteInfo, Translate } from 'ui-kit';
import { CardRating, Container, Eyebrow, Heading, Icon, Image, ProductForm, sectionColours } from 'ui-kit';

// One product, buyable where it stands: a large photo with up to three more as small links (the platform script shows
// the one picked in the large photo), its name, price, options and add to cart, its summary and a link to its page.
// For a home or story page; the product page itself uses the stacked gallery. Everything comes from the product the
// merchant picks; nothing without one.
export const schema = {
  label: 'Featured product',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'product', type: 'product', label: 'Product' },
    { id: 'layout', type: 'select', label: 'Photo side', options: ['left', 'right'], default: 'left' },
    { id: 'show_quantity', type: 'select', label: 'Quantity box', options: ['hide', 'show'], default: 'hide' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// the rating under the name: a size up from a card's
export const styles = `
& .uk-card-rating { margin: var(--uk-space-2) 0 0; font-size: var(--uk-text-sm); }
& a[data-site-photo][aria-current="true"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--uk-color-ink), inset 0 0 0 4px var(--uk-color-bg); }
`;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; product?: ProductData | null; layout?: string; show_quantity?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function FeaturedProduct(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const main = item.selected?.image ?? item.image;
  const photos = (Array.isArray(item.images) ? item.images : []).filter((x) => x && x.url).slice(0, 4);
  const right = p.layout === 'right';
  // the description's first paragraph (the summary runs list items together), else the summary
  const intro = item.description.find((b) => b && b.kind === 'p' && b.text)?.text || item.summary;
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: p.show_quantity === 'show' ? t('common.quantity') : '', purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'),
  };
  const photo = (
    <div style={{ display: 'grid', gap: 'var(--uk-space-3)' }}>
      <a href={item.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '4 / 5' }}>
        {main ? <Image image={main} alt="" sizes="(max-width: 900px) 100vw, 50vw" variantImage /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="bag" size={56} /></span>}
      </a>
      {photos.length > 1 ? (
        <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 'var(--uk-space-3)', margin: 0, padding: 0, listStyle: 'none' }}>
          {photos.map((ph, i) => (
            <li key={ph.url}>
              <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media" style={{ aspectRatio: '4 / 5' }}>
                <Image image={ph} alt={ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${item.name} ${i + 1}`} sizes="120px" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
  return (
    <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-md) 0', background: p.tone === 'page' ? undefined : 'var(--uk-color-muted-bg)', ...sectionColours(p) }}>
      <Container>
        {/* the photo first in the page's order (a phone shows it first); wider, it takes its side (dense placement) */}
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gridAutoFlow: 'dense', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>
          <div style={{ gridColumn: right ? '-2 / -1' : '1 / 2' }}>{photo}</div>
          <div style={{ gridColumn: right ? '1 / 2' : '-2 / -1', display: 'grid', gap: 'var(--uk-space-5)', maxWidth: 520 }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              <Heading size="lg"><a href={item.url} style={{ color: 'inherit', textDecoration: 'none' }}>{item.name}</a></Heading>
              <CardRating size="md" rating={item.rating} label={(average, count) => t('product.rated', { average, count })} />
              {intro ? <p style={{ margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{intro}</p> : null}
            </div>
            <ProductForm product={item} labels={labels} locale={p.site?.locale} />
            {t('featured_product.details') ? <p style={{ margin: 0 }}><a className="uk-link" href={item.url}>{t('featured_product.details')}</a></p> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}

import type { ReactElement } from 'react';
import type { ImageData, PageData, ProductData, SiteInfo, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Heading, Icon, Image, ProductForm, RichText } from 'ui-kit';

// The product page for a brand that sells on its photos: every photo of the product full width, one above the other,
// with the details held beside them while they scroll (name, price, options, purchase options, add to cart, the
// description, and accordions for the attributes and the merchant's own care and delivery notes). On a phone: the first
// photo, then the details, then the other photos. Everything about the product comes from the store; the notes are
// the merchant's, the same on every product, as are the size guide (a content page) and the service line under the
// button. The quantity box is the theme's own setting (site.theme_settings.quantity_box). Nothing without a product.
export const schema = {
  label: 'Stacked gallery',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'photo_shape', type: 'select', label: 'Photo shape', options: ['portrait', 'tall', 'natural'], default: 'portrait' },
    { id: 'size_guide', type: 'content_page', label: 'Size guide (a content page, shown under the options)' },
    {
      id: 'promises', type: 'list', label: 'Service line under the button (delivery, returns, gift wrap)', max: 3,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
      default: [],
    },
    { id: 'description', type: 'select', label: 'Description', options: ['open', 'accordion'], default: 'open' },
    { id: 'show_attributes', type: 'select', label: 'Product attributes', options: ['show', 'hide'], default: 'show' },
    {
      id: 'notes', type: 'list', label: 'Notes shown on every product (care, delivery, returns)', max: 5,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
      default: [],
    },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

export const styles = `
@media (max-width: 900px) {
  & .ed-rest { display: flex !important; gap: var(--uk-space-3); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0 calc(-1 * var(--uk-gutter)); padding: 0 var(--uk-gutter); }
  & .ed-rest::-webkit-scrollbar { display: none; }
  & .ed-rest > * { flex: 0 0 82%; scroll-snap-align: center; }
}
& .ed-guide summary { list-style: none; }
& .ed-guide summary::-webkit-details-marker { display: none; }
& .ed-guide summary:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
`;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate;
  product?: ProductData | null; site?: SiteInfo; photo_shape?: string; description?: string; show_attributes?: string;
  size_guide?: PageData | null; promises?: { text?: string }[];
  notes?: { title?: string; body?: string }[];
};

const shapeOf = (shape: string | undefined, img: ImageData) =>
  (shape === 'tall' ? '2 / 3' : shape === 'natural' && img.width && img.height ? `${img.width} / ${img.height}` : '4 / 5');

export default function StackedGallery(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const first = item.selected?.image ?? item.image;
  const rest = (Array.isArray(item.images) ? item.images : []).filter((x) => x && x.url && x.url !== first?.url);
  const attributes = p.show_attributes === 'hide' ? [] : item.attributes.filter((a) => a.values.length);
  const notes = (p.notes ?? []).filter((n) => n && (n.title || n.body));
  const promises = (p.promises ?? []).map((x) => String(x?.text ?? '').trim()).filter((x) => x !== '');
  // the size guide: a content page the merchant writes once (its title names the disclosure, its body is the chart)
  const guide = p.size_guide && typeof p.size_guide === 'object' && Array.isArray(p.size_guide.content) && p.size_guide.content.length ? p.size_guide : null;
  const rating = item.rating && t('product.rating') ? item.rating : null;
  const accordion = p.description === 'accordion';
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: p.site?.theme_settings?.quantity_box === false ? '' : t('common.quantity'), purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'),
  };
  const caption = (ph: ImageData, i: number) => (ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 2 }) || `${item.name} ${i + 2}`);
  return (
    <section style={{ padding: 'var(--uk-space-5) 0 var(--uk-section-sm)' }}>
      <Container>
        {/* Three cells, placed densely: the first photo, the details (the last column, both rows), the other photos. One
            column on a phone keeps that order; two columns put the photos one above the other on the left. */}
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gridAutoFlow: 'dense', columnGap: 'clamp(32px, 5vw, 88px)', rowGap: 'var(--uk-space-3)', alignItems: 'start' }}>
          <div className="uk-media" style={{ gridColumn: '1 / 2', aspectRatio: first ? shapeOf(p.photo_shape, first) : '4 / 5' }}>
            {first ? <Image image={first} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(64.5vw - 62px), 712px" priority variantImage /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="bag" size={72} /></span>}
          </div>
          {/* min-height 0: without it Chrome sizes the empty second row for this cell's automatic minimum (about 200 px
              of space under a single photo); the rows still grow to fit taller details */}
          <div style={{ gridColumn: '-2 / -1', gridRow: 'span 2', alignSelf: 'stretch', minHeight: 0 }}>
            <div style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + var(--uk-space-5))', display: 'grid', gap: 'var(--uk-space-5)', paddingTop: 'var(--uk-space-2)', paddingBottom: 'var(--uk-space-6)' }}>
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
              <ProductForm product={item} labels={labels} primary={own} locale={p.site?.locale} />
              {p.blocks}
              {guide || promises.length ? (
                <div style={{ display: 'grid', gap: 'var(--uk-space-3)', marginTop: 'calc(-1 * var(--uk-space-2))' }}>
                  {promises.length ? (
                    <p style={{ margin: 0, fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
                      {promises.map((x, i) => <span key={i}>{i ? <span aria-hidden="true">{'  ·  '}</span> : null}{x}</span>)}
                    </p>
                  ) : null}
                  {guide ? (
                    <details className="ed-guide">
                      <summary style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 'var(--uk-text-sm)', textDecoration: 'underline', textUnderlineOffset: 4 }}>{guide.title}</summary>
                      <div style={{ marginTop: 'var(--uk-space-3)', padding: 'var(--uk-space-4)', border: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', overflowX: 'auto' }}><RichText value={guide.content} /></div>
                    </details>
                  ) : null}
                </div>
              ) : null}
              {item.description.length && !accordion ? (
                <div style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}><RichText value={item.description} /></div>
              ) : null}
              {item.bundle.length && t('product.bundle') ? (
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
              ) : null}
              {(accordion && item.description.length) || attributes.length || notes.length ? (
                <div style={{ borderTop: '1px solid var(--uk-color-line)' }}>
                  {accordion && item.description.length && t('material_care.description') ? (
                    <details className="uk-disclosure" open>
                      <summary>{t('material_care.description')}<Icon name="chevron" size={16} /></summary>
                      <div style={{ fontSize: 'var(--uk-text-md)' }}><RichText value={item.description} /></div>
                    </details>
                  ) : null}
                  {attributes.length && t('material_care.details') ? (
                    <details className="uk-disclosure">
                      <summary>{t('material_care.details')}<Icon name="chevron" size={16} /></summary>
                      <dl style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: 'var(--uk-space-2) var(--uk-space-4)', margin: 0, fontSize: 'var(--uk-text-sm)' }}>
                        {attributes.map((a) => (
                          <div key={a.id} style={{ display: 'contents' }}>
                            <dt style={{ color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
                            <dd style={{ margin: 0, color: 'var(--uk-color-ink)' }}>{a.values.join(', ')}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ) : null}
                  {notes.map((n, i) => (
                    <details key={i} className="uk-disclosure">
                      <summary>{n.title}<Icon name="chevron" size={16} /></summary>
                      {String(n.body ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x !== '').map((x, j) => <p key={j} style={{ fontSize: 'var(--uk-text-sm)' }}>{x}</p>)}
                    </details>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          {rest.length ? (
            <div className="ed-rest" style={{ gridColumn: '1 / 2', display: 'grid', gap: 'var(--uk-space-3)' }}>
              {rest.map((ph, i) => (
                <div key={ph.url} className="uk-media" style={{ aspectRatio: shapeOf(p.photo_shape, ph) }}>
                  <Image image={ph} alt={caption(ph, i)} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(64.5vw - 62px), 712px" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

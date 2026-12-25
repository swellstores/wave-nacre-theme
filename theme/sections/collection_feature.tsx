import type { CollectionData, ProductList, SiteInfo, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Image, ProductCard, RichText, sectionColours } from 'ui-kit';

// One category given a page of its own: a large photo (the merchant's, else the category's), the category's name and
// description (or the merchant's words), a link to it, and two or three of its products. The category is the last
// one its list gives: the merchant's pick, else one of the store's top categories. Products show only once picked (a list can't tell which category
// its products are in, so nothing is guessed). Everything but the merchant's words comes from the store. Nothing
// without a category or products. The cards follow the theme's own settings (site.theme_settings).
export const schema = {
  label: 'Collection feature',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'collection', type: 'collection_list', label: 'Category', help: 'The last one listed is used.', max: 2, default: { from: 'top', limit: 1 } },
    { id: 'products', type: 'product_list', label: 'Products from this category', help: 'Choose up to 3.', max: 3 },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the category\'s name.' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'Leave empty to use the category\'s description.' },
    { id: 'image', type: 'image', label: 'Photo', help: 'Leave empty to use the category\'s image.' },
    { id: 'link_label', type: 'text', label: 'Link label', default: 'Explore the collection' },
    { id: 'layout', type: 'select', label: 'Photo side', options: ['left', 'right'], default: 'left' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; collection?: CollectionData[] | null; products?: ProductList | null; heading?: string; text?: string;
  image?: { url: string; alt?: string; width?: number; height?: number }; link_label?: string; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function CollectionFeature(p: Props) {
  const { t } = p;
  // the last category listed: one picked by hand, or (from the top categories) the second, so a home page that also
  // shows the first (the cover's photo) doesn't repeat it
  const c = Array.isArray(p.collection) ? p.collection.filter((x) => x && typeof x === 'object' && x.url).at(-1) ?? null : null;
  const items = (Array.isArray(p.products?.items) ? p.products.items : []).filter((x) => x && x.url).slice(0, 3);
  if (!c && !items.length) return null;
  const photo = p.image ? { url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height } : c?.image ?? null;
  const name = p.heading || c?.name || '';
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x !== '');
  const right = p.layout === 'right';
  const level = name ? 3 : 2;
  // without a photo or products, the words alone are centered (a lone heading on the left would leave half the page empty)
  const alone = !photo && !items.length;
  const ts = p.site?.theme_settings ?? {};
  const words = (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'center', gap: 'var(--uk-space-5)' }}>
      <div style={{ maxWidth: alone ? 640 : 520, margin: alone ? '0 auto' : undefined, textAlign: alone ? 'center' : undefined }}>
        {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
        {name ? <Heading size="xl">{name}</Heading> : null}
        {paragraphs.length
          ? paragraphs.map((x, i) => <p key={i} style={{ margin: 'var(--uk-space-3) 0 0', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}>{x}</p>)
          : c && c.description.length ? <div style={{ fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}><RichText value={c.description} /></div> : null}
        {c && p.link_label ? <p style={{ margin: 'var(--uk-space-5) 0 0' }}><a className="uk-link" href={c.url}>{p.link_label}</a></p> : null}
      </div>
      {items.length ? (
        <ul className={items.length >= 3 ? 'uk-grid uk-grid--3 uk-grid--products' : 'uk-grid uk-grid--2 uk-grid--products'} style={{ marginTop: 'var(--uk-space-5)', columnGap: 'var(--uk-space-5)' }}>
          {items.map((x) => (
            <li key={x.id}>
              <ProductCard product={x} level={level} sizes="(max-width: 900px) 50vw, 16vw" swap={ts.card_second_photo !== false} badges={ts.card_labels === true} swatches={ts.card_swatches === false ? 0 : 4} labels={{ was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out'), sale: t('product.sale'), rating: (average: number, count: number) => t('product.rated', { average, count }) }} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
  return (
    <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {photo ? (
          // the photo first in the page's order (a phone shows it first); wider, it takes its side (dense placement)
          <div className="uk-split" style={{ gridTemplateColumns: right ? 'minmax(0, 1fr) minmax(0, 1.1fr)' : 'minmax(0, 1.1fr) minmax(0, 1fr)', gridAutoFlow: 'dense', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'stretch' }}>
            <a href={c?.url ?? items[0]?.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ gridColumn: right ? '-2 / -1' : '1 / 2', aspectRatio: '4 / 5', maxHeight: '92vh' }}>
              <Image image={photo} alt="" sizes="(max-width: 900px) 100vw, 52vw" />
            </a>
            <div style={{ gridColumn: right ? '1 / 2' : '-2 / -1', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>{words}</div>
          </div>
        ) : words}
      </Container>
    </section>
  );
}

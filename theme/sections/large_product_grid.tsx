import { useId } from 'react';
import type { ProductList, SiteInfo, Translate } from 'ui-kit';
import { ActiveFilters, Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, ProductCard, sectionColours, SortSelect } from 'ui-kit';

// The store's products in two or three wide columns of large photos. On a collection page's own list it also shows the
// list's count and sort on a hairline bar, its filters behind a Filter disclosure under it (closed even while filters
// are chosen, so a filtered page opens at its products; their removal links show under it), and its pages: plain forms and links that work without scripts, opening at the
// list (its id, from useId, which the platform prefixes with the section's id). Another list shows nothing without
// products. The cards follow the theme's own settings (second photo, color dots, labels: site.theme_settings).
export const schema = {
  label: 'Large product grid',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 24, filters: true, default: { from: 'all', sort: 'newest', limit: 6 } },
    { id: 'layout', type: 'select', label: 'Layout', help: 'A row swipes sideways. A collection page\'s own list is always a grid.', options: ['grid', 'row'], default: 'grid' },
    { id: 'columns', type: 'select', label: 'Columns', options: ['2', '3'], default: '2' },
    { id: 'prices', type: 'select', label: 'Prices', help: 'On hover shows prices when a shopper points at or focuses a product, where there is a mouse.', options: ['show', 'on_hover'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', options: ['show', 'hide'], default: 'show' },
    { id: 'show_sort', type: 'select', label: 'Sort', options: ['show', 'hide'], default: 'show' },
    { id: 'show_filters', type: 'select', label: 'Filters', options: ['show', 'hide'], default: 'show' },
    { id: 'tile_image', type: 'image', label: 'Editorial tile: photo', help: 'Shown among the products, in the grid layout only.' },
    { id: 'tile_eyebrow', type: 'text', label: 'Editorial tile: eyebrow' },
    { id: 'tile_heading', type: 'text', label: 'Editorial tile: heading' },
    { id: 'tile_link_label', type: 'text', label: 'Editorial tile: link label' },
    { id: 'tile_href', type: 'url', label: 'Editorial tile: link' },
    { id: 'tile_position', type: 'select', label: 'Editorial tile: place in the grid', options: ['3', '2', '4', '6'], default: '3' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

export const styles = `
@media (max-width: 560px) { & .ed-gap { display: none; } }
& .ed-quiet > li > a .uk-price { transition: opacity .4s ease; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  & .ed-quiet > li > a .uk-price { opacity: 0; }
  & .ed-quiet > li > a:hover .uk-price, & .ed-quiet > li > a:focus-visible .uk-price { opacity: 1; }
}
`;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; products?: ProductList | null; layout?: string; columns?: string; prices?: string;
  show_count?: string; show_sort?: string; show_filters?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
  tile_image?: { url: string; alt?: string; width?: number; height?: number }; tile_eyebrow?: string; tile_heading?: string; tile_link_label?: string; tile_href?: string; tile_position?: string;
};

// The editorial tile's words over its photo (light, on a shade), or on the muted ground without one.
function TileWords({ eyebrow, heading, link, photo }: { eyebrow?: string; heading?: string; link?: string; photo: boolean }) {
  return (
    <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-2)', overflowWrap: 'anywhere', padding: 'clamp(16px, 3vw, 32px)', textAlign: 'start', ...sectionColours(photo ? { text_colour: '#fbf7f2' } : {}) }}>
      {eyebrow ? <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.16em', textTransform: 'uppercase' }}>{eyebrow}</span> : null}
      {heading ? <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(20px, 2.8vw, var(--uk-heading-md))', lineHeight: 1.1, color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{heading}</span> : null}
      {link ? <span style={{ justifySelf: 'start', marginTop: 'var(--uk-space-2)', fontSize: 'var(--uk-text-sm)', fontWeight: 600, borderBottom: '1.5px solid currentColor' }}>{link}</span> : null}
    </span>
  );
}

export default function LargeProductGrid(p: Props) {
  const { t } = p;
  const anchor = useId();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items : [];
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  const none = !items.length && !chosen;
  if (none && (!main || !t('collection.empty'))) return null;
  const three = p.columns === '3';
  // a row: cards side by side that snap as the shopper swipes, the next one showing at the edge (never the page's own list).
  // Each card is position: relative, so the price's visually hidden words (absolutely placed) stay inside the row's
  // scrolling box instead of widening the page.
  const row = p.layout === 'row' && !main;
  const countText = main && p.show_count !== 'hide' ? t('collection.count', { count: list.total }) : '';
  const filters = main && !none && p.show_filters !== 'hide' && (list.filters.length > 0 || chosen > 0);
  const fold = filters && !!t('filter.button');
  const form = filters ? (
    <FilterForm list={list} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} anchor={anchor} active={!fold} />
  ) : null;
  const head = p.eyebrow || p.heading || p.link_label;
  // the theme's card settings (settings_content.json; its defaults when the platform gives none)
  const ts = p.site?.theme_settings ?? {};
  const cards = items.map((x, i) => (
    <li key={x.id} style={{ position: row ? 'relative' : undefined, flex: row ? '0 0 clamp(240px, 28vw, 420px)' : undefined, scrollSnapAlign: row ? 'start' : undefined }}>
      <ProductCard
        product={x}
        labels={{ was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out'), sale: t('product.sale'), rating: (average: number, count: number) => t('product.rated', { average, count }) }}
        level={p.heading ? 3 : 2}
        priority={main && i < (three ? 3 : 2)}
        sizes={row ? '(max-width: 860px) 240px, 420px' : three ? '(max-width: 900px) calc(50vw - 30px), 440px' : '(max-width: 900px) calc(50vw - 30px), (max-width: 1360px) calc(50vw - 68px), 660px'}
        swap={ts.card_second_photo !== false}
        badges={ts.card_labels === true}
        swatches={ts.card_swatches === false ? 0 : 5}
      />
    </li>
  ));
  // the editorial tile (a link's tag without an address too: the theme's card shape is set on it): in a grid (not a row), on a list's first page, at the chosen place (its photo the cards' shape)
  const tilePhoto = p.tile_image ? { url: p.tile_image.url, alt: p.tile_image.alt ?? '', width: p.tile_image.width, height: p.tile_image.height } : null;
  const tileAt = Math.min(items.length, Math.max(1, Number.parseInt(p.tile_position ?? '3', 10) || 3) - 1);
  const tileMedia = (
    <div className="uk-media" style={{ aspectRatio: '4 / 5', background: tilePhoto ? undefined : 'var(--uk-color-muted-bg)' }}>
      {tilePhoto ? <Image image={tilePhoto} sizes={three ? '(max-width: 900px) calc(50vw - 30px), 440px' : '(max-width: 900px) calc(50vw - 30px), (max-width: 1360px) calc(50vw - 68px), 660px'} /> : null}
      {tilePhoto ? <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20, 18, 15, .55), rgba(20, 18, 15, 0) 60%)' }} /> : null}
      <TileWords eyebrow={p.tile_eyebrow} heading={p.tile_heading} link={p.tile_href ? p.tile_link_label : undefined} photo={!!tilePhoto} />
    </div>
  );
  const tile = !row && items.length && (tilePhoto || p.tile_heading) && (!main || list.page <= 1) ? (
    <li key="editorial-tile" style={{ position: 'relative' }}>
      {p.tile_href ? <a href={p.tile_href} style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>{tileMedia}</a> : <a style={{ display: 'block', color: 'inherit' }}>{tileMedia}</a>}
    </li>
  ) : null;
  const nodes = tile ? [...cards.slice(0, tileAt), tile, ...cards.slice(tileAt)] : cards;
  return (
    <section id={main ? anchor : undefined} style={{ overflowWrap: 'break-word', padding: `${head ? 'var(--uk-section-md)' : 'var(--uk-space-6)'} 0 var(--uk-section-md)`, background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px', marginBottom: 'var(--uk-space-7)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {none ? <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('collection.empty')}</p> : null}
        {main && !none && (countText || p.show_sort !== 'hide') ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: 'var(--uk-space-3) 0', borderTop: '1px solid var(--uk-color-line)', borderBottom: form ? undefined : '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)' }}>
            {countText ? <p style={{ margin: 0, fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>{countText}</p> : <span className="ed-gap" />}
            {p.show_sort !== 'hide' ? (
              <SortSelect
                list={list}
                anchor={anchor}
                labels={{
                  label: t('sort.label'), apply: t('common.apply'), featured: t('sort.featured'), best_selling: t('sort.best_selling'), newest: t('sort.newest'),
                  price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
                }}
              />
            ) : null}
          </div>
        ) : null}
        {form && fold ? (
          <>
            <details className="uk-disclosure">
              <summary style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', fontWeight: 500, letterSpacing: '.14em', textTransform: 'uppercase' }}>
                {chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}
                <Icon name="sliders" size={18} />
              </summary>
              {form}
            </details>
            <ActiveFilters list={list} labels={{ remove: t('filter.remove') }} anchor={anchor} />
          </>
        ) : form ? <div style={{ padding: 'var(--uk-space-4) 0' }}>{form}</div> : null}
        {items.length ? (
          <ul
            className={`${row ? 'uk-grid--products ed-row' : three ? 'uk-grid uk-grid--3 uk-grid--products' : 'uk-grid uk-grid--2 uk-grid--products'}${p.prices === 'on_hover' ? ' ed-quiet' : ''}`}
            style={{
              display: row ? 'flex' : undefined, margin: row ? 0 : undefined, padding: row ? '0 0 var(--uk-space-4)' : undefined, listStyle: row ? 'none' : undefined,
              overflowX: row ? 'auto' : undefined, scrollSnapType: row ? 'x mandatory' : undefined, scrollbarWidth: row ? 'thin' : undefined,
              marginTop: !row && main ? 'var(--uk-space-7)' : undefined, columnGap: row ? 'clamp(12px, 2.5vw, 32px)' : 'clamp(12px, 3vw, 40px)', rowGap: row ? undefined : 'clamp(40px, 6vw, 88px)',
            }}
          >
            {nodes}
          </ul>
        ) : !none && t('filter.empty') ? (
          <p style={{ margin: 'var(--uk-space-7) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('filter.empty')}</p>
        ) : null}
        {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
          <div style={{ marginTop: 'var(--uk-space-8)' }}>
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

import type { ReactElement } from 'react';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';

// The product page for a brand that sells on its photos: every photo of the product full width, one above the other,
// with a column of blocks held beside them while they scroll, which the merchant orders, hides and adds to (2026-11-25,
// ui-kit ProductInfo: the price, options, purchase options, quantity and buy buttons share one product form wherever
// they sit; the buy buttons can be hidden, never removed). By default: the name, price, options, purchase options,
// quantity (the theme's own setting, site.theme_settings.quantity_box) and add to cart, the service line and size guide
// (a content page), the description, a bundle's items and a fold for the attributes; folds for the description and the
// merchant's own care and delivery notes (collapsible rows) can join them. On a phone: the first photo, then the
// column, then the other photos. Everything about the product comes from the store; the notes, service line and size
// guide are the merchant's, the same on every product. The retired fields are what blocks hold now; templates that
// still hold them save and render, and they are not shown. Nothing but the blocks without a product.
export const schema = {
  label: 'Stacked gallery',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'photo_shape', type: 'select', label: 'Photo shape', options: ['portrait', 'tall', 'natural'], default: 'portrait' },
    { id: 'size_guide', type: 'content_page', label: 'Size guide', retired: true },
    {
      id: 'promises', type: 'list', label: 'Service line under the button', max: 3, retired: true,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
    },
    { id: 'description', type: 'select', label: 'Description', options: ['open', 'accordion'], retired: true },
    { id: 'show_attributes', type: 'select', label: 'Product attributes', options: ['show', 'hide'], retired: true },
    {
      id: 'notes', type: 'list', label: 'Notes shown on every product', max: 5, retired: true,
      item: [
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'body', type: 'textarea', label: 'Text' },
      ],
    },
  ],
  blocks: {
    types: [
      'product_name', 'product_price', 'variant_picker', 'purchase_choice', 'quantity_box', 'add_to_cart', 'product_stock', 'text', 'service_line', 'product_description',
      'bundle_contents', 'description_fold', 'details_fold', 'collapsible_row', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_name' }, { type: 'product_price' }, { type: 'variant_picker' }, { type: 'purchase_choice' }, { type: 'quantity_box' }, { type: 'add_to_cart' },
      { type: 'service_line', props: { promises: [] } }, { type: 'product_description' }, { type: 'bundle_contents' }, { type: 'details_fold' },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'service_line', props: { promises: 'promises', size_guide: 'size_guide' } },
      { block: 'product_description', when: { description: 'accordion' }, remove: true },
      { add: 'description_fold', when: { description: 'accordion' }, after: 'bundle_contents' },
      { block: 'details_fold', when: { show_attributes: 'hide' }, hide: true },
      { add: 'collapsible_row', items: 'notes', props: { title: 'title', text: 'body' }, set: { open: 'closed' }, after: 'details_fold' },
    ],
  },
} as const;

// The folds (the description's, the details' and collapsible rows) one after another are one ruled list (ProductInfo
// rows). Collapsible rows take the folds' small text and chevron. The Name block's stars are filled ones only.
export const styles = `
@media (max-width: 900px) {
  & .ed-rest { display: flex !important; gap: var(--uk-space-3); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; margin: 0 calc(-1 * var(--uk-gutter)); padding: 0 var(--uk-gutter); }
  & .ed-rest::-webkit-scrollbar { display: none; }
  & .ed-rest > * { flex: 0 0 82%; scroll-snap-align: center; }
}
& .ed-guide summary { list-style: none; }
& .ed-guide summary::-webkit-details-marker { display: none; }
& .ed-guide summary:hover { color: var(--uk-color-accent-text, var(--uk-color-accent)); }
& .uk-product-rows .uk-disclosure > p { font-size: var(--uk-text-sm); }
& .uk-product-rows .uk-disclosure > summary .uk-icon { width: 16px; height: 16px; }
& [data-block-type="product_name"] .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& [data-block-type="product_name"] .uk-stars > svg { stroke: none; }
& [data-block-type="product_name"] .uk-stars > svg[fill="none"] { display: none; }
`;

type Props = { blocks?: ReactElement[]; t: Translate; product?: ProductData | null; site?: SiteInfo; photo_shape?: string };

const shapeOf = (shape: string | undefined, img: ImageData) =>
  (shape === 'tall' ? '2 / 3' : shape === 'natural' && img.width && img.height ? `${img.width} / ${img.height}` : '4 / 5');

export default function StackedGallery(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // no product: the merchant's own blocks alone, in the page's column
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = p.site?.page.kind === 'product' && item.url === p.site.page.path;
  const first = item.selected?.image ?? item.image;
  const rest = (Array.isArray(item.images) ? item.images : []).filter((x) => x && x.url && x.url !== first?.url);
  const caption = (ph: ImageData, i: number) => (ph.alt && ph.alt !== item.name ? ph.alt : t('product.photo', { number: i + 2 }) || `${item.name} ${i + 2}`);
  return (
    <section style={{ padding: 'var(--uk-space-5) 0 var(--uk-section-sm)' }}>
      <Container>
        {/* Three cells, placed densely: the first photo, the details (the last column, both rows), the other photos. One
            column on a phone keeps that order; two columns put the photos one above the other at the start. */}
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gridAutoFlow: 'dense', columnGap: 'clamp(32px, 5vw, 88px)', rowGap: 'var(--uk-space-3)', alignItems: 'start' }}>
          <div className="uk-media" style={{ gridColumn: '1 / 2', aspectRatio: first ? shapeOf(p.photo_shape, first) : '4 / 5' }}>
            {first ? <Image image={first} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(64.5vw - 62px), 712px" priority variantImage /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="bag" size={72} /></span>}
          </div>
          {/* min-height 0: without it Chrome sizes the empty second row for this cell's automatic minimum (about 200 px
              of space under a single photo); the rows still grow to fit taller details */}
          <div style={{ gridColumn: '-2 / -1', gridRow: 'span 2', alignSelf: 'stretch', minHeight: 0 }}>
            <ProductInfo
              product={item} primary={own} locale={p.site?.locale} blocks={p.blocks} rows={['description_fold', 'details_fold']}
              pricesHidden={pricesHiddenFor(p.site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: p.site?.theme_settings?.apply_page })}
              style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + var(--uk-space-5))', gap: 'var(--uk-space-5)', paddingTop: 'var(--uk-space-2)', paddingBottom: 'var(--uk-space-6)' }}
            />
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

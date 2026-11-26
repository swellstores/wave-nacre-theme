import { useId } from 'react';
import type { ReactNode } from 'react';
import type { ProductData, ProductList, Translate } from 'ui-kit';
import { Container, Eyebrow, Heading, Image, Price, sectionColours, Stars } from 'ui-kit';

// A look: one large photo with numbered marks on it, and the products in it, numbered the same, beside it (under it on
// a phone). Each mark is a plain link to its product's entry in the list, so it works without scripts and with a
// keyboard; each entry links to its product. The products come from the store (picked by hand, in the marks' order);
// the marks' places are the merchant's. Without a photo the products show as a numbered row; until the merchant picks
// the look's products, nothing (no product is guessed into a look).
export const schema = {
  label: 'Lookbook',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'image', type: 'image', label: 'Photo of the look' },
    { id: 'products', type: 'product_list', label: 'Products in the look (the first is mark 1)', max: 6 },
    {
      id: 'spots', type: 'list', label: 'Marks on the photo (the first marks the first product)', max: 6,
      item: [
        { id: 'x', type: 'text', label: 'Across: % from the left (0 to 100)' },
        { id: 'y', type: 'text', label: 'Down: % from the top (0 to 100)' },
      ],
      default: [{ x: '34', y: '30' }, { x: '62', y: '52' }, { x: '44', y: '78' }],
    },
    { id: 'layout', type: 'select', label: 'Photo side', options: ['left', 'right'], default: 'left' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

export const styles = `
& .ed-mark { transition: transform .35s cubic-bezier(.2, .7, .2, 1), box-shadow .35s ease; }
& .ed-mark:hover, & .ed-mark:focus-visible { transform: scale(1.12); }
& .ed-entry { transition: background-color .4s ease; }
& .ed-entry:target, & .ed-entry:hover { background-color: var(--uk-color-surface); }
& .ed-entry .uk-media img { transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
& .ed-entry:hover .uk-media img { transform: scale(1.05); }
@media (prefers-reduced-motion: reduce) {
  & .ed-mark, & .ed-entry, & .ed-entry .uk-media img { transition: none; }
  & .ed-mark:hover, & .ed-mark:focus-visible, & .ed-entry:hover .uk-media img { transform: none; }
}
`;

type Props = {
  t: Translate;
  eyebrow?: string; heading?: string; text?: string; image?: { url: string; alt?: string; width?: number; height?: number };
  products?: ProductList | null; spots?: { x?: string; y?: string }[]; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// A mark's place as a percentage, kept off the photo's very edge; null when it isn't a number.
function place(v: unknown) {
  const n = Number.parseFloat(String(v ?? ''));
  return Number.isFinite(n) ? Math.min(96, Math.max(4, n)) : null;
}

// An entry's product name: an h3 under the section's heading (an h2), else an h2.
function EntryName({ level, children }: { level: 2 | 3; children?: ReactNode }) {
  return level === 2
    ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 500, lineHeight: 1.2, color: 'var(--uk-color-heading)' }}>{children}</h2>
    : <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 500, lineHeight: 1.2, color: 'var(--uk-color-heading)' }}>{children}</h3>;
}

// A reviews app's rating (product.rating): the stars and the count, read out in the Store text's words; nothing without one.
function CardStars({ p, t }: { p: ProductData; t: Translate }) {
  const r = p.rating;
  if (!r || !(r.count > 0)) return null;
  return (
    <p className="uk-card-rating">
      <Stars average={r.average} />
      <span aria-hidden="true">{`(${r.count})`}</span>
      <span className="uk-visually-hidden">{t('product.rated', { average: r.average, count: r.count })}</span>
    </p>
  );
}

function Entry({ product, n, id, level, t }: { product: ProductData; n: number; id: string; level: 2 | 3; t: Translate }) {
  return (
    <li id={id} className="ed-entry" style={{ display: 'grid', gridTemplateColumns: '28px 84px minmax(0, 1fr)', gap: 'var(--uk-space-4)', alignItems: 'center', padding: 'var(--uk-space-4) 0', borderTop: '1px solid var(--uk-color-line)', scrollMarginTop: 'var(--uk-space-5)' }}>
      <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-sm)', lineHeight: 1, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{n}</span>
      <a href={product.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: '4 / 5' }}>
        {product.image ? <Image image={product.image} alt="" sizes="84px" /> : null}
      </a>
      <div style={{ minWidth: 0 }}>
        <EntryName level={level}>
          <a href={product.url} style={{ color: 'inherit', textDecoration: 'none' }}>{product.name}</a>
        </EntryName>
        <p style={{ margin: 'var(--uk-space-1) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
          <Price price={product.price} compare={product.compare_at} />
        </p>
        <CardStars p={product} t={t} />
      </div>
    </li>
  );
}

export default function Lookbook(p: Props) {
  const { t } = p;
  const anchor = useId();
  const items = (Array.isArray(p.products?.items) ? p.products.items : []).filter((x) => x && x.url);
  if (!items.length) return null;
  const paragraphs = String(p.text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x !== '');
  const marks = (p.spots ?? []).slice(0, items.length).map((s, i) => ({ x: place(s?.x), y: place(s?.y), product: items[i], n: i + 1 })).filter((m) => m.x !== null && m.y !== null);
  const level = p.heading ? 3 : 2;
  const head = p.eyebrow || p.heading || paragraphs.length ? (
    <div style={{ marginBottom: 'var(--uk-space-6)' }}>
      {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
      {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
      {paragraphs.map((x, i) => <p key={i} style={{ margin: 'var(--uk-space-3) 0 0', color: 'var(--uk-color-text-muted)' }}>{x}</p>)}
    </div>
  ) : null;
  const list = (
    <ol style={{ margin: 0, padding: 0, listStyle: 'none', borderBottom: '1px solid var(--uk-color-line)' }}>
      {items.map((x, i) => <Entry key={x.id} product={x} n={i + 1} id={`${anchor}-${i + 1}`} level={level} t={t} />)}
    </ol>
  );
  const photo = p.image ? (
    <div className="uk-media" style={{ position: 'relative', aspectRatio: p.image.width && p.image.height ? `${p.image.width} / ${p.image.height}` : '4 / 5', maxHeight: '88vh' }}>
      <Image image={{ url: p.image.url, alt: p.image.alt ?? '', width: p.image.width, height: p.image.height }} sizes="(max-width: 900px) 100vw, 58vw" />
      {marks.map((m) => (
        <a
          key={m.n}
          className="ed-mark"
          href={`#${anchor}-${m.n}`}
          aria-label={t('lookbook.mark', { number: m.n, name: m.product.name }) || `${m.n}. ${m.product.name}`}
          style={{ position: 'absolute', left: `${m.x}%`, top: `${m.y}%`, zIndex: 1, display: 'grid', placeItems: 'center', width: 36, height: 36, marginLeft: -18, marginTop: -18, borderRadius: '50%', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', boxShadow: '0 0 0 6px rgba(251, 249, 244, .32), 0 2px 10px rgba(20, 18, 15, .18)', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 13, fontWeight: 500, lineHeight: 1, textDecoration: 'none' }}
        >
          {m.n}
        </a>
      ))}
    </div>
  ) : null;
  const muted = p.tone === 'muted';
  return (
    <section style={{ padding: 'var(--uk-section-md) 0', background: muted ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {photo ? (
          // the photo comes first in the page's order, so a phone (one column) shows it before the list; on wider screens it
          // takes the chosen side: the last column (right) or, placed densely, the first.
          <div className="uk-split" style={{ gridTemplateColumns: p.layout === 'right' ? 'minmax(0, 1fr) minmax(0, 1.35fr)' : 'minmax(0, 1.35fr) minmax(0, 1fr)', gridAutoFlow: 'dense', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>
            <div style={{ gridColumn: p.layout === 'right' ? '-2 / -1' : '1 / 2' }}>{photo}</div>
            <div style={{ gridColumn: p.layout === 'right' ? '1 / 2' : '-2 / -1' }}>{head}{list}</div>
          </div>
        ) : (
          <>
            {head}
            <ol className="uk-grid uk-grid--3" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {items.map((x, i) => (
                <li key={x.id} id={`${anchor}-${i + 1}`}>
                  <a href={x.url} style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
                    <div className="uk-media" style={{ aspectRatio: '2 / 3' }}>{x.image ? <Image image={x.image} alt="" sizes="(max-width: 560px) 100vw, 33vw" /> : null}</div>
                    <p style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--uk-space-3)', margin: 'var(--uk-space-3) 0 0' }}>
                      <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-sm)', lineHeight: 1, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{i + 1}</span>
                      <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', color: 'var(--uk-color-heading)' }}>{x.name}</span>
                    </p>
                    <p style={{ margin: 'var(--uk-space-1) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}><Price price={x.price} compare={x.compare_at} /></p>
                    <CardStars p={x} t={t} />
                  </a>
                </li>
              ))}
            </ol>
          </>
        )}
      </Container>
    </section>
  );
}

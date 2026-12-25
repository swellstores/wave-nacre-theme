import { Container, Eyebrow, Heading, sectionColours } from 'ui-kit';

// Press and praise: up to four short quotes side by side, each under its source, set as a publication's logo (an
// uploaded image) or its name in small capitals. The merchant's own words about real coverage; nothing without a quote.
export const schema = {
  label: 'Press',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    {
      id: 'items', type: 'list', label: 'Quotes', max: 4,
      item: [
        { id: 'quote', type: 'textarea', label: 'Quote' },
        { id: 'source', type: 'text', label: 'Source', help: 'A publication or a person.' },
        { id: 'logo', type: 'image', label: 'Source\'s logo', help: 'Optional. Shown in place of its name.' },
        { id: 'href', type: 'url', label: 'Link to the article', help: 'Optional.' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Side by side where they fit; four stand two by two where they don't, so none is left alone on a row.
export const styles = `
& .press { display: grid; overflow-wrap: anywhere; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); }
& .press--3, & .press--4 { grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
@media (max-width: 1100px) { & .press--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 780px) { & .press--3 { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { & .press--4 { grid-template-columns: minmax(0, 1fr); } }
`;

type Item = { quote?: string; source?: string; logo?: { url: string; alt?: string; width?: number; height?: number }; href?: string };
type Props = { eyebrow?: string; heading?: string; items?: Item[]; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string };

export default function PressRow(p: Props) {
  const items = (p.items ?? []).filter((x) => x && String(x.quote ?? '').trim());
  if (!items.length) return null;
  return (
    <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-sm) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, borderTop: p.tone === 'muted' ? undefined : '1px solid var(--uk-color-line)', borderBottom: p.tone === 'muted' ? undefined : '1px solid var(--uk-color-line)', ...sectionColours(p) }}>
      <Container align="center">
        {p.eyebrow || p.heading ? (
          <div style={{ marginBottom: 'var(--uk-space-7)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading size="md">{p.heading}</Heading> : null}
          </div>
        ) : null}
        <ul className={`press press--${items.length}`} style={{ gap: 'var(--uk-space-7) clamp(24px, 4vw, 64px)', margin: 0, padding: 0, listStyle: 'none' }}>
          {items.map((x, i) => (
            <li key={i}>
              <figure style={{ display: 'grid', justifyItems: 'center', gap: 'var(--uk-space-4)', margin: 0 }}>
                <figcaption style={{ order: -1, display: 'grid', placeItems: 'center', minHeight: 32 }}>
                  {x.logo ? (
                    <img src={x.logo.url} alt={x.logo.alt || x.source || ''} height={28} width={x.logo.width && x.logo.height ? Math.round((28 * x.logo.width) / x.logo.height) : undefined} loading="lazy" style={{ display: 'block', height: 28, width: 'auto', maxWidth: 180, objectFit: 'contain', opacity: 0.85 }} />
                  ) : x.source ? (
                    <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--uk-color-ink)' }}>{x.source}</span>
                  ) : null}
                </figcaption>
                <blockquote cite={x.href} style={{ margin: 0, maxWidth: '24em', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'clamp(24px, 2.4vw, var(--uk-heading-md))', lineHeight: 1.3, color: 'var(--uk-color-heading)', textWrap: 'balance' }}>
                  <p style={{ margin: 0 }}>{x.href ? <a href={x.href} style={{ color: 'inherit', textDecoration: 'none' }}>{`“${String(x.quote).trim()}”`}</a> : `“${String(x.quote).trim()}”`}</p>
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

import { Container, sectionColours } from 'ui-kit';

// One large quote, set in the heading face's italic, with who said it and where. The merchant's own words: a press
// line, a founder's note, a customer's letter. Nothing without the quote.
export const schema = {
  label: 'Quote',
  fields: [
    { id: 'quote', type: 'textarea', label: 'Quote' },
    { id: 'source', type: 'text', label: 'Who said it' },
    { id: 'source_detail', type: 'text', label: 'Where', help: 'For example, a publication, a place or a year.' },
    { id: 'size', type: 'select', label: 'Size', options: ['large', 'medium'], default: 'large' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted', 'accent'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  quote?: string; source?: string; source_detail?: string; size?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

export default function SingleQuote({ quote, source, source_detail, size = 'large', tone = 'page', ...colours }: Props) {
  const text = String(quote ?? '').trim();
  if (!text) return null;
  const accent = tone === 'accent';
  const background = accent ? 'var(--uk-color-accent-strong)' : tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined;
  return (
    <section className={accent ? 'uk-tone--accent' : undefined} style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-md) 0', background, ...sectionColours(colours, accent ? 'accent' : 'page') }}>
      <Container width="narrow" align="center">
        <figure style={{ margin: 0 }}>
          <span aria-hidden="true" style={{ display: 'block', height: '.5em', fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(64px, 9vw, 112px)', lineHeight: 1, color: accent ? 'var(--uk-color-on-accent-muted)' : 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>“</span>
          <blockquote style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontWeight: 400, fontSize: size === 'medium' ? 'clamp(24px, 3vw, var(--uk-heading-md))' : 'clamp(28px, 4.2vw, var(--uk-heading-lg))', lineHeight: 1.22, letterSpacing: '-.005em', color: accent ? 'var(--uk-color-on-accent)' : 'var(--uk-color-heading)', textWrap: 'balance' }}>
            <p style={{ margin: 0 }}>{text}</p>
          </blockquote>
          {source || source_detail ? (
            <figcaption style={{ marginTop: 'var(--uk-space-6)', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.18em', textTransform: 'uppercase', color: accent ? 'var(--uk-color-on-accent-muted)' : 'var(--uk-color-text-muted)' }}>
              {source ? <span style={{ color: accent ? 'var(--uk-color-on-accent)' : 'var(--uk-color-ink)' }}>{source}</span> : null}
              {source && source_detail ? <span aria-hidden="true">{'  ·  '}</span> : null}
              {source_detail ? <span>{source_detail}</span> : null}
            </figcaption>
          ) : null}
        </figure>
      </Container>
    </section>
  );
}

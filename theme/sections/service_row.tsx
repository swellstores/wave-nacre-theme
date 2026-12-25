import { Container, Icon, sectionColours } from 'ui-kit';

// The store's service promises in one quiet row: up to four, each a small line icon, a title in small capitals and a
// line of text, divided by hairlines (stacked on a phone). The merchant's own promises (delivery, returns, gift wrap,
// repairs); nothing until written, since a promise the store doesn't keep can't be a default.
export const schema = {
  label: 'Service row',
  fields: [
    {
      id: 'items', type: 'list', label: 'Promises', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['truck', 'return', 'gift', 'shield', 'sparkle', 'clock', 'pin', 'chat', 'leaf', 'none'], default: 'truck' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'text', label: 'Text' },
        { id: 'href', type: 'url', label: 'Link', help: 'Optional.' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Four stand two by two where four don't fit, and three one under the other, so none is left alone on a row. An item
// first on its row (on a phone, every one) has nothing beside it, so its line goes.
export const styles = `
& .service-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
& .service-item { border-inline-start: 1px solid var(--uk-color-line); }
@media (max-width: 1000px) {
  & .service-list--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  & .service-list--4 .service-item:nth-child(odd) { border-inline-start: 0; }
}
@media (max-width: 760px) {
  & .service-list--3 { grid-template-columns: minmax(0, 1fr); }
  & .service-list--3 .service-item { border-inline-start: 0; }
}
@media (max-width: 520px) {
  & .service-list { grid-template-columns: minmax(0, 1fr); }
  & .service-list .service-item { border-inline-start: 0; }
}
`;

type Item = { icon?: string; title?: string; text?: string; href?: string };
type Props = { items?: Item[]; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string };
type IconName = 'truck' | 'return' | 'gift' | 'shield' | 'sparkle' | 'clock' | 'pin' | 'chat' | 'leaf';
const ICONS: readonly string[] = ['truck', 'return', 'gift', 'shield', 'sparkle', 'clock', 'pin', 'chat', 'leaf'];

export default function ServiceRow(p: Props) {
  const items = (p.items ?? []).filter((x) => x && (x.title || x.text));
  if (!items.length) return null;
  return (
    <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-space-7) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, borderTop: '1px solid var(--uk-color-line)', borderBottom: '1px solid var(--uk-color-line)', ...sectionColours(p) }}>
      <Container>
        <ul className={`service-list service-list--${items.length}`} style={{ gap: 'var(--uk-space-6) 0', margin: 0, padding: 0, listStyle: 'none' }}>
          {items.map((x, i) => {
            const body = (
              <>
                {x.icon && ICONS.includes(x.icon) ? <span style={{ display: 'inline-grid', marginBottom: 'var(--uk-space-3)', color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}><Icon name={x.icon as IconName} size={22} /></span> : null}
                {x.title ? <p style={{ margin: 0, fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', fontWeight: 500, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--uk-color-ink)' }}>{x.title}</p> : null}
                {x.text ? <p style={{ margin: 'var(--uk-space-2) 0 0', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{x.text}</p> : null}
              </>
            );
            return (
              <li key={i} className={i ? 'service-item' : undefined} style={{ padding: '0 clamp(16px, 3vw, 40px)', textAlign: 'center' }}>
                {x.href ? <a href={x.href} style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>{body}</a> : body}
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

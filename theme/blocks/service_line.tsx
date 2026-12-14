import type { PageData } from 'ui-kit';
import { RichText } from 'ui-kit';

// Under the button: the merchant's service line (delivery, returns, gift wrap) in small capitals, and the size guide (a
// content page the merchant writes once: its title names the disclosure, its body is the chart). Nothing without either.
export const schema = {
  label: 'Service line and size guide',
  icon: 'list',
  fields: [
    {
      id: 'promises', type: 'list', label: 'Service line', help: 'For example, delivery, returns or gift wrap.', max: 3,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
      default: [],
    },
    { id: 'size_guide', type: 'content_page', label: 'Size guide', help: 'Choose a content page.' },
  ],
} as const;

type Props = { promises?: { text?: string }[]; size_guide?: PageData | null };

export default function ServiceLine({ promises, size_guide }: Props) {
  const lines = (promises ?? []).map((x) => String(x?.text ?? '').trim()).filter((x) => x !== '');
  const guide = size_guide && typeof size_guide === 'object' && Array.isArray(size_guide.content) && size_guide.content.length ? size_guide : null;
  if (!guide && !lines.length) return null;
  return (
    <div style={{ display: 'grid', gap: 'var(--uk-space-3)', marginTop: 'calc(-1 * var(--uk-space-2))' }}>
      {lines.length ? (
        <p style={{ margin: 0, fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
          {lines.map((x, i) => <span key={i}>{i ? <span aria-hidden="true">{'  ·  '}</span> : null}{x}</span>)}
        </p>
      ) : null}
      {guide ? (
        <details className="ed-guide">
          <summary style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 'var(--uk-text-sm)', textDecoration: 'underline', textUnderlineOffset: 4 }}>{guide.title}</summary>
          <div style={{ marginTop: 'var(--uk-space-3)', padding: 'var(--uk-space-4)', border: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', overflowX: 'auto' }}><RichText value={guide.content} /></div>
        </details>
      ) : null}
    </div>
  );
}

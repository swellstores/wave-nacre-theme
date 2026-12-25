import type { ReactNode } from 'react';
import type { ImageData, PageData, PostData, SiteInfo, TextBlock } from 'ui-kit';
import { Container, Eyebrow, Heading, Image, RichText, sectionColours } from 'ui-kit';

// A magazine spread: photos and words in alternating pairs, with pull quotes. Two sources:
// - items: the merchant's own pairs (a photo, a heading, text, a pull quote, a link);
// - page or post: a content page's or blog post's own body, as written in the dashboard. Each photo in the body starts
//   a pair with the words after it; the words before the first photo open the spread in a narrow column; the body's
//   quotes become pull quotes. A body with no photos reads as one narrow column.
// Nothing without any words or photos.
export const schema = {
  label: 'Editorial spread',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'source', type: 'select', label: 'Words and photos from', options: ['items', 'page', 'post'], default: 'items' },
    { id: 'page', type: 'content_page', label: 'Content page', help: 'Used when the content comes from a page.' },
    { id: 'post', type: 'blog_post', label: 'Blog post', help: 'Used when the content comes from a blog post.' },
    { id: 'show_title', type: 'select', label: 'The page\'s or post\'s title as the heading', options: ['no', 'yes'], default: 'no' },
    {
      id: 'items', type: 'list', label: 'Pairs', help: 'Used when the content comes from your own items.', max: 6,
      item: [
        { id: 'image', type: 'image', label: 'Photo' },
        { id: 'heading', type: 'text', label: 'Heading' },
        { id: 'text', type: 'textarea', label: 'Text', help: 'A blank line starts a new paragraph.' },
        { id: 'quote', type: 'textarea', label: 'Pull quote' },
        { id: 'link_label', type: 'text', label: 'Link label' },
        { id: 'link_href', type: 'url', label: 'Link' },
      ],
      default: [],
    },
    { id: 'start', type: 'select', label: 'First photo', options: ['left', 'right'], default: 'left' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// A pair's words stand at the outer side of their column; one column (a tablet, a phone) starts every pair at the same edge.
export const styles = `
@media (min-width: 901px) { & .spread-end { justify-self: end; } }
`;

type Item = { image?: { url: string; alt?: string; width?: number; height?: number }; heading?: string; text?: string; quote?: string; link_label?: string; link_href?: string };
type Props = {
  eyebrow?: string; heading?: string; source?: string; page?: PageData | null; post?: PostData | null; show_title?: string; items?: Item[];
  start?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

// A pair's words, in the order they come: runs of body text and the pull quotes between them.
type Words = { kind: 'text'; blocks: TextBlock[] } | { kind: 'quote'; text: string };
type Pair = { image: ImageData | null; heading?: string; words: Words[]; link?: { label: string; href?: string } };

function PullQuote({ children }: { children?: ReactNode }) {
  return (
    <blockquote style={{ margin: 'var(--uk-space-6) 0', padding: 'var(--uk-space-4) 0 0', borderTop: '1px solid var(--uk-color-line-strong)', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-md)', lineHeight: 1.25, color: 'var(--uk-color-heading)' }}>
      <p style={{ margin: 0 }}>{children}</p>
    </blockquote>
  );
}

function WordsOf({ words }: { words: Words[] }) {
  return (
    <>
      {words.map((w, i) => (w.kind === 'quote'
        ? <PullQuote key={i}>{w.text}</PullQuote>
        : <div key={i} style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}><RichText value={w.blocks} /></div>))}
    </>
  );
}

// A body's blocks as words: consecutive text blocks together, each quote on its own.
function wordsOf(blocks: TextBlock[]): Words[] {
  const out: Words[] = [];
  for (const b of blocks) {
    if (b.kind === 'quote') out.push({ kind: 'quote', text: b.text });
    else {
      const last = out.at(-1);
      if (last && last.kind === 'text') last.blocks.push(b);
      else out.push({ kind: 'text', blocks: [b] });
    }
  }
  return out;
}

// A body as an opening and pairs: each photo block starts a pair with the blocks after it.
function spreadOf(content: TextBlock[]): { intro: Words[]; pairs: Pair[] } {
  const intro: TextBlock[] = [];
  const pairs: { image: ImageData; blocks: TextBlock[] }[] = [];
  for (const b of content) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'img' && b.image) pairs.push({ image: { ...b.image, alt: b.text || b.image.alt || '' }, blocks: [] });
    else if (pairs.length) pairs.at(-1)!.blocks.push(b);
    else intro.push(b);
  }
  return { intro: wordsOf(intro), pairs: pairs.map((x) => ({ image: x.image, words: wordsOf(x.blocks) })) };
}

const paragraphsOf = (text: string | undefined): TextBlock[] =>
  String(text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x !== '').map((x) => ({ kind: 'p', text: x }) as TextBlock);

export default function EditorialSpread(p: Props) {
  const source = p.source === 'page' || p.source === 'post' ? p.source : 'items';
  const record = source === 'page' ? (p.page && typeof p.page === 'object' ? p.page : null) : source === 'post' ? (p.post && typeof p.post === 'object' ? p.post : null) : null;
  let intro: Words[] = [];
  let pairs: Pair[] = [];
  if (record) {
    const spread = spreadOf(Array.isArray(record.content) ? record.content : []);
    intro = spread.intro;
    pairs = spread.pairs;
  } else if (source === 'items') {
    pairs = (p.items ?? []).filter((x) => x && (x.image || x.heading || x.text || x.quote)).map((x) => ({
      image: x.image ? { url: x.image.url, alt: x.image.alt ?? '', width: x.image.width, height: x.image.height } : null,
      heading: x.heading,
      words: [...(paragraphsOf(x.text).length ? [{ kind: 'text' as const, blocks: paragraphsOf(x.text) }] : []), ...(x.quote ? [{ kind: 'quote' as const, text: x.quote }] : [])],
      link: x.link_label ? { label: x.link_label, href: x.link_href } : undefined,
    }));
  }
  const title = record && p.show_title === 'yes' ? record.title : '';
  const own = !!record && record.url === p.site?.page.path;
  if (!intro.length && !pairs.length && !title && !p.heading) return null;
  const pairLevel = p.heading || title ? 3 : 2;
  const muted = p.tone === 'muted';
  return (
    <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-md) 0', background: muted ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || title ? (
          <div style={{ maxWidth: 820, margin: '0 auto var(--uk-space-8)', textAlign: 'center' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {title ? <Heading level={own ? 1 : 2} size="xl">{title}</Heading> : null}
            {p.heading && !title ? <Heading size="xl">{p.heading}</Heading> : null}
          </div>
        ) : null}
        {intro.length ? (
          <div style={{ maxWidth: 'var(--uk-container-narrow)', margin: '0 auto', fontSize: 'var(--uk-text-lg)' }}>
            <WordsOf words={intro} />
          </div>
        ) : null}
        <div style={{ display: 'grid', gap: 'clamp(56px, 9vw, var(--uk-space-9))', marginTop: intro.length && pairs.length ? 'var(--uk-space-9)' : undefined }}>
          {pairs.map((pair, i) => {
            const right = (i % 2 === 0) === (p.start === 'right');
            const words = pair.heading || pair.words.length || pair.link ? (
              <div className={right && pair.image ? 'spread-end' : undefined} style={{ maxWidth: 520 }}>
                {pair.heading ? (pairLevel === 2 ? <Heading size="lg">{pair.heading}</Heading> : <Heading level={3} size="lg">{pair.heading}</Heading>) : null}
                <WordsOf words={pair.words} />
                {pair.link ? <p style={{ margin: 'var(--uk-space-5) 0 0' }}><a className="uk-link" href={pair.link.href}>{pair.link.label}</a></p> : null}
              </div>
            ) : null;
            if (!pair.image) return words ? <div key={i} style={{ maxWidth: 'var(--uk-container-narrow)', margin: '0 auto', width: '100%' }}>{words}</div> : null;
            const photo = (
              <figure className="uk-media" style={{ margin: 0, aspectRatio: pair.image.width && pair.image.height ? `${pair.image.width} / ${pair.image.height}` : '4 / 5', maxHeight: '90vh' }}>
                <Image image={pair.image} sizes="(max-width: 900px) 100vw, 55vw" />
              </figure>
            );
            // the photo comes first in the page's order (a phone shows it first); wider, it takes its side (dense placement)
            return (
              <div key={i} className="uk-split" style={{ gridTemplateColumns: right ? 'minmax(0, 1fr) minmax(0, 1.25fr)' : 'minmax(0, 1.25fr) minmax(0, 1fr)', gridAutoFlow: 'dense', gap: 'clamp(32px, 7vw, 112px)', alignItems: 'center' }}>
                <div style={{ gridColumn: right ? '-2 / -1' : '1 / 2' }}>{photo}</div>
                {words ? <div style={{ gridColumn: right ? '1 / 2' : '-2 / -1', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>{words}</div> : null}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

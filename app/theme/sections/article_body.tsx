import type { PostData, SiteInfo, Translate } from 'ui-kit';
import { Container, DateText, Heading, Image, RichText } from 'ui-kit';

// A blog post set like a magazine story: its blog as a small line above a large centered title, the date and author,
// the post's image wide, then the text at a reading measure (about 66 characters a line) with a drop cap on its first
// paragraph, and its tags. All from the post (Content › Blogs in the dashboard). On the post's own address the title
// is the page's heading (h1); another post shown here has an h2. Nothing without a post.
export const schema = {
  label: 'Story',
  fields: [
    { id: 'post', type: 'blog_post', label: 'Post', default: 'current' },
    { id: 'drop_cap', type: 'select', label: 'Large first letter', options: ['show', 'hide'], default: 'show' },
    { id: 'image_shape', type: 'select', label: 'Image', options: ['wide', 'tall', 'natural'], default: 'wide' },
  ],
} as const;

type Props = { t: Translate; post?: PostData | null; site?: SiteInfo; drop_cap?: string; image_shape?: string };

// The first letter, with any opening quote marks before it, when the text starts with a letter; else null.
const LEAD_RE = /^([“"‘'(«]*\p{L})/u;

export default function ArticleBody({ t, post, site, drop_cap, image_shape }: Props) {
  const item = post && typeof post === 'object' ? post : null;
  if (!item) return null;
  const own = site?.page.kind === 'post' && item.url === site.page.path;
  const tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
  const content = Array.isArray(item.content) ? item.content : [];
  // the drop cap goes on a first paragraph of plain text (one with links or emphasis keeps its runs, without one)
  const first = content[0];
  const lead = drop_cap !== 'hide' && first && first.kind === 'p' && !(Array.isArray(first.runs) && first.runs.length) && first.text.length > 60 ? LEAD_RE.exec(first.text) : null;
  const shape = image_shape === 'tall' ? '4 / 5' : image_shape === 'natural' && item.image?.width && item.image.height ? `${item.image.width} / ${item.image.height}` : '3 / 2';
  return (
    <article style={{ padding: 'var(--uk-section-sm) 0' }}>
      <Container width="narrow" align="center">
        {item.blog ? (
          <p style={{ margin: '0 0 var(--uk-space-4)', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.18em', textTransform: 'uppercase' }}>
            <a href={item.blog.url} style={{ color: 'var(--uk-color-accent-text, var(--uk-color-accent))', textDecoration: 'none' }}>{item.blog.title}</a>
          </p>
        ) : null}
        <Heading level={own ? 1 : 2} size="xl">{item.title}</Heading>
        {item.summary && own ? (
          <p style={{ maxWidth: '32em', margin: 'var(--uk-space-4) auto 0', fontFamily: 'var(--uk-font-heading)', fontStyle: 'italic', fontSize: 'var(--uk-heading-sm)', lineHeight: 1.4, color: 'var(--uk-color-text-muted)' }}>{item.summary}</p>
        ) : null}
        {item.published_at || (item.author && t('blog.by')) ? (
          <p style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 20px', margin: 'var(--uk-space-5) 0 0', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
            {item.published_at ? <DateText iso={item.published_at} locale={site?.locale} /> : null}
            {item.author && t('blog.by') ? <span>{t('blog.by', { author: item.author! })}</span> : null}
          </p>
        ) : null}
      </Container>
      {item.image ? (
        <Container>
          <div className="uk-media" style={{ aspectRatio: shape, maxHeight: '86vh', margin: 'var(--uk-space-7) auto 0' }}>
            <Image image={item.image} alt={item.image.alt === item.title ? '' : item.image.alt} sizes="(max-width: 1360px) 100vw, 1360px" priority={own} />
          </div>
        </Container>
      ) : null}
      <Container width="narrow">
        <div style={{ maxWidth: '36em', margin: 'var(--uk-space-7) auto 0', fontSize: 'var(--uk-text-lg)', lineHeight: 1.75 }}>
          {lead ? (
            <p className="uk-text" style={{ margin: '0 0 1em' }}>
              <span aria-hidden="true" style={{ float: 'inline-start', marginTop: '.08em', marginInlineEnd: '.12em', fontFamily: 'var(--uk-font-heading)', fontSize: '4.6em', fontWeight: 500, lineHeight: 0.8, color: 'var(--uk-color-accent-text, var(--uk-color-accent))' }}>{lead[1]}</span>
              <span className="uk-visually-hidden">{lead[1]}</span>
              {first!.text.slice(lead[1].length)}
            </p>
          ) : null}
          {content.length ? <RichText value={lead ? content.slice(1) : content} /> : null}
          {tags.length ? (
            <ul aria-label={t('blog.tags') || undefined} className="uk-cluster" style={{ gap: 8, margin: 'var(--uk-space-7) 0 0', padding: 'var(--uk-space-5) 0 0', borderTop: '1px solid var(--uk-color-line)', listStyle: 'none' }}>
              {tags.map((x, i) => <li key={i} className="uk-chip">{x}</li>)}
            </ul>
          ) : null}
        </div>
      </Container>
    </article>
  );
}

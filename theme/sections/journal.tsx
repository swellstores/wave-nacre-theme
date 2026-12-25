import { useId } from 'react';
import type { ReactNode } from 'react';
import type { PostData, PostList, SiteInfo, Translate } from 'ui-kit';
import { Container, DateText, Eyebrow, Heading, Icon, Image, Pagination, sectionColours } from 'ui-kit';

// The store's blog posts as a magazine page: the newest with a photo as the lead story (a tall photo, a large title,
// its summary), the next two beside it (all in a row when no post has a photo), and on a blog page every other post
// under them, a page at a time. On a post page the post itself is left out. All from the posts (Content › Blogs in the dashboard). A blog page's own list with no posts shows
// the store's no-posts text; any other list shows nothing without posts.
export const schema = {
  label: 'Journal',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link' },
    { id: 'posts', type: 'blog_posts', label: 'Posts', max: 24, default: { from: 'latest', limit: 3 } },
    { id: 'layout', type: 'select', label: 'Layout', options: ['lead', 'row'], default: 'lead' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; posts?: PostList | null; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

function Title({ level, size, children }: { level: 2 | 3; size: 'lead' | 'card'; children?: ReactNode }) {
  return level === 2
    ? <h2 style={{ margin: 'var(--uk-space-3) 0 0', fontFamily: 'var(--uk-font-heading)', fontWeight: 500, lineHeight: 1.12, letterSpacing: '-.005em', color: 'var(--uk-color-heading)', fontSize: size === 'lead' ? 'var(--uk-heading-lg)' : 'var(--uk-heading-sm)', textWrap: 'balance' }}>{children}</h2>
    : <h3 style={{ margin: 'var(--uk-space-3) 0 0', fontFamily: 'var(--uk-font-heading)', fontWeight: 500, lineHeight: 1.12, letterSpacing: '-.005em', color: 'var(--uk-color-heading)', fontSize: size === 'lead' ? 'var(--uk-heading-lg)' : 'var(--uk-heading-sm)', textWrap: 'balance' }}>{children}</h3>;
}

function Meta({ post, locale, by }: { post: PostData; locale?: string; by: string }) {
  if (!post.published_at && !by) return null;
  return (
    <p style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 16px', margin: 'var(--uk-space-4) 0 0', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--uk-color-text-muted)' }}>
      {post.published_at ? <DateText iso={post.published_at} locale={locale} /> : null}
      {by ? <span>{by}</span> : null}
    </p>
  );
}

// A story: its photo (decorative: the title names it), meta line, title and, for the lead, its summary.
function Story({ post, level, lead, by, locale, sizes, priority = false, tile = false }: { post: PostData; level: 2 | 3; lead: boolean; by: string; locale?: string; sizes: string; priority?: boolean; tile?: boolean }) {
  return (
    <article style={{ display: 'grid', alignContent: 'start' }}>
      {post.image || tile ? (
        <a href={post.url} tabIndex={-1} aria-hidden="true" className="uk-media" style={{ aspectRatio: lead ? '4 / 5' : '3 / 2' }}>
          {post.image ? <Image image={post.image} alt="" sizes={sizes} priority={priority} />
            : <span className="uk-media-icon" style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="mountain" size={44} /></span>}
        </a>
      ) : null}
      <Meta post={post} locale={locale} by={by} />
      <Title level={level} size={lead ? 'lead' : 'card'}><a href={post.url} style={{ color: 'inherit', textDecoration: 'none' }}>{post.title}</a></Title>
      {lead && post.summary ? <p style={{ margin: 'var(--uk-space-3) 0 0', maxWidth: '34em', fontSize: 'var(--uk-text-lg)', color: 'var(--uk-color-text-muted)' }}>{post.summary}</p> : null}
    </article>
  );
}

export default function Journal(p: Props) {
  const { t } = p;
  const anchor = useId();
  const list = p.posts && typeof p.posts === 'object' ? p.posts : null;
  const items = (Array.isArray(list?.items) ? list.items : []).filter((x) => x && x.url && x.url !== p.site?.page.path);
  const own = p.site?.page.kind === 'blog';
  if (!items.length && !(own && t('blog.empty'))) return null;
  const level = p.heading ? 3 : 2;
  const by = (x: PostData) => (x.author && t('blog.by') ? t('blog.by', { author: x.author }) : '');
  const locale = p.site?.locale;
  // the lead is the newest post with a photo (a lead without one would leave a hole); the two after it sit beside it
  const lead = p.layout !== 'row' && items.length > 1 ? items.find((x) => x.image) ?? null : null;
  const others = lead ? items.filter((x) => x !== lead) : items;
  const beside = lead ? others.slice(0, 2) : [];
  const rest = lead ? others.slice(2) : items;
  return (
    <section id={anchor} style={{ overflowWrap: 'break-word', padding: `${p.eyebrow || p.heading || p.link_label ? 'var(--uk-section-md)' : 'var(--uk-space-6)'} 0 var(--uk-section-md)`, background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.link_label ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px 24px', marginBottom: 'var(--uk-space-7)', paddingBottom: 'var(--uk-space-4)', borderBottom: '1px solid var(--uk-color-line)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading size="lg">{p.heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {!items.length ? <p style={{ margin: 0, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{t('blog.empty')}</p> : null}
        {lead ? (
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 'clamp(32px, 5vw, 80px)', alignItems: 'start' }}>
            <Story post={lead} level={level} lead by={by(lead)} locale={locale} sizes="(max-width: 900px) calc(100vw - 48px), 56vw" priority={own} />
            <div style={{ display: 'grid', gap: 'var(--uk-space-6)' }}>
              {beside.map((x) => <Story key={x.id} post={x} level={level} lead={false} by={by(x)} locale={locale} sizes="(max-width: 900px) calc(100vw - 48px), 40vw" />)}
            </div>
          </div>
        ) : null}
        {rest.length ? (
          <ul className="uk-grid uk-grid--3" style={{ rowGap: 'var(--uk-space-8)', margin: lead ? 'var(--uk-space-9) 0 0' : 0, padding: 0, listStyle: 'none' }}>
            {rest.map((x) => <li key={x.id}><Story post={x} tile={rest.some((i) => i.image)} level={level} lead={false} by={by(x)} locale={locale} sizes="(max-width: 560px) calc(100vw - 48px), (max-width: 900px) calc(50vw - 36px), (max-width: 1200px) calc(33.33vw - 48px), 352px" /></li>)}
          </ul>
        ) : null}
        {own && list && list.pages > 1 && (list.prev_url || list.next_url) ? (
          <div style={{ marginTop: 'var(--uk-space-8)' }}>
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

import type { CollectionData, Translate } from 'ui-kit';
import { Breadcrumbs, Container, Heading, Image, RichText, sectionColours } from 'ui-kit';

// A category's opening, set like a magazine's section cover: its own photo across the page with its trail (Home › its
// parent › it), name and description over a shade, and its subcategories as links under the photo. Without a photo, the
// same words centered on the page. All from the store's category (on a category page, the page's own); without a
// category, the heading and text set here; nothing without either.
export const schema = {
  label: 'Collection cover',
  fields: [
    { id: 'collection', type: 'collection', label: 'Collection', default: 'current' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Shown when the page has no collection.' },
    { id: 'description', type: 'textarea', label: 'Description', help: 'Shown when the page has no collection.' },
    { id: 'height', type: 'select', label: 'Photo height', options: ['medium', 'short', 'tall'], default: 'medium' },
    { id: 'shade', type: 'select', label: 'Shade over the photo', options: ['medium', 'light', 'strong'], default: 'medium' },
    { id: 'show_children', type: 'select', label: 'Subcategories', options: ['show', 'hide'], default: 'show' },
    { id: 'text_colour', type: 'color', label: 'Text color over the photo' },
  ],
} as const;

export const styles = `
& .cover-photo .uk-image { height: 100%; }
`;

type Props = {
  t: Translate;
  collection?: CollectionData | null; heading?: string; description?: string; height?: string; shade?: string; show_children?: string; text_colour?: string;
};

const heightOf = (h: string | undefined) => (h === 'short' ? 'clamp(260px, 38vh, 400px)' : h === 'tall' ? 'clamp(420px, 70vh, 760px)' : 'clamp(340px, 52vh, 560px)');
const shadeOf = (s: string | undefined) => (s === 'light' ? 0.32 : s === 'strong' ? 0.66 : 0.56);

export default function CollectionCover({ t, collection, heading, description, height, shade, show_children, text_colour }: Props) {
  const c = collection && typeof collection === 'object' ? collection : null;
  const title = c ? c.name : heading;
  // its opening paragraphs on the cover; the rest of what the merchant wrote stands under it
  const all = c && Array.isArray(c.description) ? c.description : [];
  const stop = all.findIndex((b, i) => i === 2 || b.kind !== 'p');
  const lead = stop < 0 ? all : all.slice(0, stop);
  const opening = c ? lead : description ? [{ kind: 'p' as const, text: description }] : [];
  const rest = all.slice(lead.length);
  const image = c?.image ?? null;
  const children = c && show_children !== 'hide' && Array.isArray(c.children) ? c.children : [];
  if (!title && !all.length && !image && (c || !description)) return null;
  const trail = c ? (
    <div style={{ marginBottom: 'var(--uk-space-4)', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.12em', textTransform: 'uppercase' }}>
      <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} />
    </div>
  ) : null;
  const words = (centred: boolean) => (
    <div style={{ maxWidth: centred ? 720 : 640, margin: centred ? '0 auto' : undefined }}>
      {trail}
      {title ? <Heading level={1} size="xl">{title}</Heading> : null}
      {opening.length ? <div className="cover-words" style={{ margin: 'var(--uk-space-3) 0 0', maxWidth: '52ch', marginLeft: centred ? 'auto' : undefined, marginRight: centred ? 'auto' : undefined, fontSize: 'var(--uk-text-lg)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}><RichText value={opening} /></div> : null}
    </div>
  );
  const chips = children.length ? (
    <Container align={image ? 'left' : 'center'}>
      <nav aria-label={t('collection.subcategories') || undefined} style={{ padding: 'var(--uk-space-5) 0 0' }}>
        <ul className="uk-cluster" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
          {children.map((k) => <li key={k.slug}><a className="uk-chip" href={k.url}>{k.name}</a></li>)}
        </ul>
      </nav>
    </Container>
  ) : null;
  const more = rest.length ? (
    <Container align={image ? 'left' : 'center'}>
      <div style={{ maxWidth: 720, margin: image ? 'var(--uk-space-6) 0 0' : 'var(--uk-space-6) auto 0', color: 'var(--uk-color-ink)' }}><RichText value={rest} /></div>
    </Container>
  ) : null;
  if (!image) {
    return (
      <section style={{ overflowWrap: 'break-word', padding: 'var(--uk-section-sm) 0 var(--uk-space-5)' }}>
        <Container align="center">{words(true)}</Container>
        {chips}
        {more}
      </section>
    );
  }
  const s = shadeOf(shade);
  return (
    <section style={{ overflowWrap: 'break-word', padding: '0 0 var(--uk-space-5)' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', minHeight: heightOf(height), overflow: 'hidden', background: 'var(--uk-color-tile)' }}>
        <div className="cover-photo" style={{ position: 'absolute', inset: 0 }}>
          <Image image={image} alt="" sizes="100vw" priority />
        </div>
        {/* the shade is the words' own, as high as they are, and fades out above them: a long name or text never stands on the bare photo */}
        <div style={{ position: 'relative', width: '100%', padding: '112px 0 clamp(32px, 5vw, 64px)', background: `linear-gradient(to top, rgba(20, 18, 15, ${s}) calc(100% - 112px), rgba(20, 18, 15, 0))`, ...sectionColours({ text_colour: text_colour || '#fbf7f2' }) }}>
          <Container>{words(false)}</Container>
        </div>
      </div>
      {chips}
      {more}
    </section>
  );
}

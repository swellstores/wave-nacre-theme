import { useId } from 'react';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';
import { Button, Container, Eyebrow, Heading, Image, sectionColours } from 'ui-kit';

// A full-bleed cover: the merchant's photo or a video on the store's file host, the words over it on a shade, placed
// bottom left, centered or bottom center. The heading is the store's name until the merchant writes one; the photo is
// the store's first top category's until the merchant picks one, so a new store opens on its own photography. With
// no photo at all the words sit on a shorter muted band (no shade).
// More slides: each another photo with its own words, side by side in a row the shopper swipes (phone) or scrolls
// (desktop), snapping to each; a counter and a plain "next" link on each slide (no script, and nothing moves by
// itself). The video plays by itself only when the merchant turns autoplay on (then muted and looping).
export const schema = {
  label: 'Cover',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the store\'s name.' },
    { id: 'text', type: 'textarea', label: 'Text' },
    { id: 'cta_label', type: 'text', label: 'Button label' },
    { id: 'cta_href', type: 'url', label: 'Button link', default: '/products' },
    { id: 'link_label', type: 'text', label: 'Second link label' },
    { id: 'link_href', type: 'url', label: 'Second link' },
    { id: 'image', type: 'image', label: 'Photo', help: 'Leave empty to use the category\'s photo from below.' },
    { id: 'collection', type: 'collection_list', label: 'Category whose photo shows when none is set', max: 1, default: { from: 'top', limit: 1 } },
    { id: 'video', type: 'url', label: 'Video', help: 'An MP4 uploaded to the store. The photo shows until it plays.' },
    { id: 'autoplay', type: 'select', label: 'Play the video by itself', help: 'The video is muted and loops.', options: ['no', 'yes'], default: 'no' },
    {
      id: 'slides', type: 'list', label: 'More slides', help: 'Shoppers swipe between slides. They never move by themselves.', max: 4,
      item: [
        { id: 'image', type: 'image', label: 'Photo' },
        { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
        { id: 'heading', type: 'text', label: 'Heading' },
        { id: 'text', type: 'textarea', label: 'Text' },
        { id: 'cta_label', type: 'text', label: 'Button label' },
        { id: 'cta_href', type: 'url', label: 'Button link' },
      ],
      default: [],
    },
    { id: 'height', type: 'select', label: 'Height', options: ['tall', 'screen', 'medium'], default: 'tall' },
    { id: 'placement', type: 'select', label: 'Words', options: ['bottom_left', 'bottom_center', 'center'], default: 'bottom_left' },
    { id: 'shade', type: 'select', label: 'Shade over the photo', options: ['medium', 'light', 'strong', 'none'], default: 'medium' },
    { id: 'text_colour', type: 'color', label: 'Text color over the photo' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

export const styles = `
& .ed-photo .uk-image { height: 100%; }
& .ed-over { overflow-wrap: anywhere; }
& .ed-over > .uk-container { min-width: 0; }
& .ed-next { transition: background-color .3s ease, color .3s ease; }
& .ed-next:hover, & .ed-next:focus-visible { background-color: var(--uk-color-on-accent); color: var(--uk-color-ink); }
@media (prefers-reduced-motion: no-preference) {
  & .ed-photo .uk-image { animation: settle 1.8s cubic-bezier(.2, .7, .2, 1) both; }
  & .ed-words { animation: lift 1.1s .25s cubic-bezier(.2, .7, .2, 1) both; }
  & .ed-track { scroll-behavior: smooth; }
}
@media (prefers-reduced-motion: reduce) {
  & video[autoplay] { display: none; }
}
@keyframes settle { from { transform: scale(1.06); } }
@keyframes lift { from { transform: translateY(14px); } }
`;

type Img = { url: string; alt?: string; width?: number; height?: number };
type Words = { eyebrow?: string; heading?: string; text?: string; cta_label?: string; cta_href?: string; link_label?: string; link_href?: string };
type Props = Words & {
  t: Translate;
  image?: Img; collection?: CollectionData[] | null; video?: string; autoplay?: string; slides?: (Words & { image?: Img })[];
  height?: string; placement?: string; shade?: string; text_colour?: string; accent_colour?: string; site?: SiteInfo;
};

// The section's height and the shade's strength, by option (unknown options: the default).
const heightOf = (h: string | undefined) => (h === 'screen' ? 'max(560px, 100svh)' : h === 'medium' ? 'clamp(420px, 64vh, 700px)' : 'clamp(520px, 86vh, 920px)');
const shadeOf = (s: string | undefined) => (s === 'none' ? 0 : s === 'light' ? 0.28 : s === 'strong' ? 0.66 : 0.48);
// A video only from the store's file host (the page's media rule refuses any other).
const onStoreHost = (v: unknown) => typeof v === 'string' && (v.startsWith('https://cdn.swell.store/') || v.startsWith('https://cdn.schema.io/'));
const paragraphsOf = (text: string | undefined) => String(text ?? '').split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x !== '');
const two = (n: number) => String(n).padStart(2, '0');

type SlideProps = {
  words: Words; photo: Img | null; video: string | null; autoplay: boolean; first: boolean; level: 1 | 2; minHeight: string; placement: string;
  shade: number; text_colour?: string; accent_colour?: string; counter?: { n: number; total: number; next: string; nextLabel: string };
};

function Slide(s: SlideProps) {
  const { words, photo, video, autoplay, first, level, minHeight, placement, shade, text_colour, accent_colour, counter } = s;
  const media = !!(photo || video);
  const centred = placement !== 'bottom_left';
  const paragraphs = paragraphsOf(words.text);
  return (
    <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', minHeight, background: media ? 'var(--uk-color-tile)' : 'var(--uk-color-muted-bg)' }}>
      {media ? (
        <div aria-hidden={video && autoplay ? 'true' : undefined} style={{ position: 'absolute', inset: 0 }}>
          {/* the photo under an autoplaying video too, so it shows when the video can't play */}
          {photo && (!video || autoplay) ? (
            <div className="ed-photo" style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
              <Image image={{ url: photo.url, alt: photo.alt ?? '', width: photo.width, height: photo.height }} sizes="100vw" priority={first} />
            </div>
          ) : null}
          {video ? (
            <video src={s.video ?? undefined} poster={s.photo?.url} autoPlay={autoplay} muted loop={autoplay} playsInline controls={!autoplay} preload="metadata" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : null}
        </div>
      ) : null}
      {media && shade ? (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: placement === 'center' ? `rgba(20, 18, 15, ${shade * 0.8})` : `linear-gradient(to top, rgba(20, 18, 15, ${shade}) 0%, rgba(20, 18, 15, ${shade * 0.45}) 42%, rgba(20, 18, 15, 0) 72%)` }} />
      ) : null}
      <div className="ed-over" style={{ position: 'relative', display: 'flex', alignItems: placement === 'center' ? 'center' : 'flex-end', padding: 'var(--uk-section-md) 0 clamp(40px, 7vw, 96px)', pointerEvents: video && !autoplay ? 'none' : undefined, ...sectionColours(media ? { text_colour: text_colour || '#fbf7f2', accent_colour } : { accent_colour }) }}>
        <Container align={centred ? 'center' : 'left'}>
          <div className="ed-words" style={{ overflowWrap: 'anywhere', maxWidth: centred ? 820 : 680, margin: centred ? '0 auto' : undefined, pointerEvents: 'auto' }}>
            {/* over a photo the eyebrow takes the light text color (the theme's accent rarely reads on a photo), unless the
                merchant set an accent */}
            {words.eyebrow ? (media && !accent_colour ? <p className="uk-eyebrow" style={{ color: 'inherit' }}>{words.eyebrow}</p> : <Eyebrow>{words.eyebrow}</Eyebrow>) : null}
            {words.heading ? <Heading level={level} size="display">{words.heading}</Heading> : null}
            {paragraphs.map((x, i) => (
              <p key={i} style={{ margin: 'var(--uk-space-4) 0 0', maxWidth: '34em', marginLeft: centred ? 'auto' : undefined, marginRight: centred ? 'auto' : undefined, fontSize: 'var(--uk-text-lg)', lineHeight: 1.6, color: 'var(--uk-color-text-muted)' }}>{x}</p>
            ))}
            {words.cta_label || words.link_label ? (
              <div className="uk-cluster" style={{ marginTop: 'var(--uk-space-6)', columnGap: 'var(--uk-space-6)' }}>
                {words.cta_label ? <Button href={words.cta_href} variant={media ? 'inverse' : 'primary'}>{words.cta_label}</Button> : null}
                {words.link_label ? <a className="uk-link" href={words.link_href} style={{ color: media ? 'inherit' : undefined }}>{words.link_label}</a> : null}
              </div>
            ) : null}
            {counter ? (
              <p style={{ display: 'flex', alignItems: 'center', justifyContent: centred ? 'center' : undefined, gap: 'var(--uk-space-4)', margin: 'var(--uk-space-6) 0 0', fontFamily: 'var(--uk-font-accent, var(--uk-font-body))', fontSize: 'var(--uk-text-xs)', letterSpacing: '.16em' }}>
                <span aria-hidden="true">{`${two(counter.n)} / ${two(counter.total)}`}</span>
                <a className="ed-next" href={counter.next} aria-label={counter.nextLabel} style={{ display: 'inline-grid', placeItems: 'center', width: 40, height: 40, border: '1px solid currentColor', color: 'inherit', textDecoration: 'none', fontSize: 18, lineHeight: 1 }}><span className="uk-flip">→</span></a>
              </p>
            ) : null}
          </div>
        </Container>
      </div>
    </div>
  );
}

export default function CoverHero(p: Props) {
  const { t } = p;
  const anchor = useId();
  const video = onStoreHost(p.video) ? p.video! : null;
  const category = Array.isArray(p.collection) ? p.collection.find((x) => x && typeof x === 'object' && x.image) ?? null : null;
  const photo: Img | null = p.image ?? (category?.image ? { url: category.image.url, alt: '', width: category.image.width, height: category.image.height } : null);
  const heading = p.heading || p.site?.store.name || '';
  const firstWords: Words = { eyebrow: p.eyebrow, heading, text: p.text, cta_label: p.cta_label, cta_href: p.cta_href, link_label: p.link_label, link_href: p.link_href };
  const more = (p.slides ?? []).filter((x) => x && (x.image || x.heading));
  if (!photo && !video && !p.eyebrow && !heading && !paragraphsOf(p.text).length && !p.cta_label && !more.length) return null;
  const placement = p.placement === 'center' || p.placement === 'bottom_center' ? p.placement : 'bottom_left';
  const shade = shadeOf(p.shade);
  const level = p.site?.page.kind === 'home' ? 1 : 2;
  const anyMedia = !!(photo || video || more.some((x) => x.image));
  const minHeight = anyMedia ? heightOf(p.height) : 'clamp(320px, 46vh, 520px)';
  const shared = { placement, shade, text_colour: p.text_colour, accent_colour: p.accent_colour, minHeight, autoplay: p.autoplay === 'yes' };
  if (!more.length) {
    return (
      <section style={{ padding: 0, overflow: 'hidden' }}>
        <Slide words={firstWords} photo={photo} video={video} first level={level} {...shared} />
      </section>
    );
  }
  const slides = [{ words: firstWords, photo, video }, ...more.map((x) => ({ words: x as Words, photo: x.image ?? null, video: null }))];
  const total = slides.length;
  return (
    <section style={{ padding: 0, overflow: 'hidden' }}>
      <div className="ed-track" style={{ display: 'flex', overflowX: 'auto', overflowY: 'hidden', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
        {slides.map((s, i) => (
          <div key={i} id={`${anchor}-${i + 1}`} role="group" aria-label={t('slideshow.position', { number: i + 1, total }) || `${i + 1} / ${total}`} style={{ flex: '0 0 100%', minWidth: 0, scrollSnapAlign: 'start' }}>
            <Slide
              words={s.words} photo={s.photo} video={s.video} first={i === 0} level={i === 0 ? level : 2} {...shared}
              counter={{ n: i + 1, total, next: `#${anchor}-${i + 1 < total ? i + 2 : 1}`, nextLabel: t('slideshow.next') || '→' }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

import type { SectionContext, Translate } from 'ui-kit';
import { Icon, sectionProduct } from 'ui-kit';

// The product's attributes (material, fit, care) in a fold, closed at first; with the description fold and collapsible
// rows next to it, one ruled list. Nothing without any.
export const schema = { label: 'Details (folded)', icon: 'list', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function DetailsFold({ t, section }: Props) {
  const item = sectionProduct(section);
  const attributes = item ? item.attributes.filter((a) => a.values.length) : [];
  if (!attributes.length || !t('material_care.details')) return null;
  return (
    <div className="ed-folds">
      <details className="uk-disclosure">
        <summary>{t('material_care.details')}<Icon name="chevron" size={16} /></summary>
        <dl style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)', gap: 'var(--uk-space-2) var(--uk-space-4)', margin: 0, fontSize: 'var(--uk-text-sm)' }}>
          {attributes.map((a) => (
            <div key={a.id} style={{ display: 'contents' }}>
              <dt style={{ color: 'var(--uk-color-text-muted)' }}>{a.name}</dt>
              <dd style={{ margin: 0, color: 'var(--uk-color-ink)' }}>{a.values.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

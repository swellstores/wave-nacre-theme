import type { SectionContext, Translate } from 'ui-kit';
import { Icon, RichText, sectionProduct } from 'ui-kit';

// The product's description in a fold (its name is Store text), open at first; with the details fold and collapsible
// rows right after it, one ruled list. Nothing without a description.
export const schema = { label: 'Description (folded)', icon: 'text', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function DescriptionFold({ t, section }: Props) {
  const item = sectionProduct(section);
  if (!item?.description.length || !t('material_care.description')) return null;
  return (
    <div className="ed-folds">
      <details className="uk-disclosure" open>
        <summary>{t('material_care.description')}<Icon name="chevron" size={16} /></summary>
        <div style={{ fontSize: 'var(--uk-text-md)' }}><RichText value={item.description} /></div>
      </details>
    </div>
  );
}

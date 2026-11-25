import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, ProductPurchase, sectionProduct } from 'ui-kit';

// How to buy the product: once, by subscription or after a trial, kept plain (no saving badge or plan notes). Nothing
// for a product sold only once.
export const schema = { label: 'Purchase options', icon: 'calendar', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function PurchaseChoice({ t, site, section }: Props) {
  return (
    <ProductPurchase
      product={sectionProduct(section)} locale={site?.locale}
      labels={{ purchase: t('product.purchase_options'), one_time: t('product.one_time'), subscribe: t('product.subscribe'), trial: t('product.trial') }}
      pricesHidden={pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })}
    />
  );
}

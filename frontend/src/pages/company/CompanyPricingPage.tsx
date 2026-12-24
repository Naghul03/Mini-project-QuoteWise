import React, { useEffect, useState } from 'react';
import { PricingDatasetManager } from '@/features/pricing-catalog/PricingDatasetManager';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';
import { toast } from '@/components/ui/Toast';
import type { PricingFeature } from '@/types/domain';

export const CompanyPricingPage: React.FC = () => {
  const {
    getCurrentUser,
    companies,
    pricingCatalogs,
    datasetUploads,
    updatePricingRules,
    saveAndActivateCatalog,
  } = useQuoteWiseStore();

  const user = getCurrentUser();
  const company = companies.find((c) => c.id === user?.companyId);
  const catalog = pricingCatalogs.find((c) => c.companyId === company?.id);
  const activeVersion =
    catalog?.versions.find((v) => v.id === catalog.activeVersionId) || catalog?.versions[0];

  const [draftFeatures, setDraftFeatures] = useState<PricingFeature[]>(
    activeVersion?.features || []
  );

  useEffect(() => {
    if (activeVersion?.features) {
      setDraftFeatures(activeVersion.features);
    }
  }, [activeVersion?.id]);

  if (!company) return null;

  const companyUploads = datasetUploads.filter((u) => u.companyId === company.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A0A0A]">
          Pricing Datasets & Rules
        </h1>
        <p className="text-sm text-neutral-500">
          Private to {company.name}. Previously approved quotations preserve their own rule snapshots when you publish new versions.
        </p>
      </div>

      <PricingDatasetManager
        features={draftFeatures}
        pricingRule={company.pricingRule}
        catalog={catalog}
        uploads={companyUploads}
        onChangeFeatures={setDraftFeatures}
        onChangeRule={async (updates) => {
          try {
            await updatePricingRules(company.id, updates);
            toast.success('Pricing rules updated');
          } catch (err) {
            toast.error('Rule update failed', err instanceof Error ? err.message : 'Error');
          }
        }}
        onActivateDataset={async (feats, fileName, summary, uploadRecord) => {
          try {
            const ver = await saveAndActivateCatalog(
              company.id,
              feats,
              fileName,
              summary,
              uploadRecord
            );
            toast.success(
              ver ? `Activated Catalog Version ${ver.versionNumber}` : 'Catalog Activated',
              `${feats.length} features are now live for quotation calculations.`
            );
          } catch (err) {
            toast.error('Activation failed', err instanceof Error ? err.message : 'Error');
          }
        }}
        mode="portal"
      />
    </div>
  );
};

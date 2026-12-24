import { describe, it, expect, beforeEach } from 'vitest';
import { useQuoteWiseStore } from '@/store/useQuoteWiseStore';

describe('End-to-End Business Rules & Tenant Isolation', () => {
  beforeEach(() => {
    useQuoteWiseStore.getState().resetDemoData();
  });

  it('preserves approved quotation pricing snapshots when company updates pricing catalog', async () => {
    const store = useQuoteWiseStore.getState();
    await store.loginDemo('user_cadmin_1'); // Admin for comp_nova

    const beforeQuote = useQuoteWiseStore
      .getState()
      .quotations.find((q) => q.id === 'quot_nova_1')!;
    const beforeVer = beforeQuote.versions[0];
    const beforeFinalAmount = beforeVer.finalAmount;

    // Update hourly rate & activate new catalog version
    await useQuoteWiseStore.getState().updatePricingRules('comp_nova', { defaultHourlyRate: 3200 });
    await useQuoteWiseStore.getState().saveAndActivateCatalog('comp_nova', [
      {
        id: 'new_f1',
        featureCode: 'N-1',
        name: 'Updated Service',
        category: 'Web',
        description: 'New rate',
        keywords: [],
        aliases: [],
        pricingMethod: 'HOURLY',
        baseHours: 10,
        hourlyRate: 3200,
        supportedComplexities: ['MEDIUM'],
        supportedRisks: ['LOW'],
        dependencies: [],
        required: true,
        active: true,
      },
    ]);

    const afterQuote = useQuoteWiseStore
      .getState()
      .quotations.find((q) => q.id === 'quot_nova_1')!;
    expect(afterQuote.versions[0].finalAmount).toBe(beforeFinalAmount);
    expect(afterQuote.versions[0].pricingRuleSnapshot.defaultHourlyRate).toBe(85);
  });

  it('enforces organization data isolation when editing company or reviewing quotations', async () => {
    const store = useQuoteWiseStore.getState();
    await store.loginDemo('user_cadmin_1'); // Admin (comp_nova)

    await expect(
      useQuoteWiseStore.getState().updateCompanyProfile('comp_apex', { tagline: 'Hacked' })
    ).rejects.toThrow(/Tenant isolation/i);

    await expect(
      useQuoteWiseStore
        .getState()
        .reviewQuotation('quot_apex_1', 'APPROVED', 'Trying cross-tenant approval', true)
    ).rejects.toThrow(/Tenant isolation/i);
  });

  it('completes counteroffer -> revised quotation -> acceptance -> deal -> verified review & rating update', async () => {
    // 1. Customer submits counteroffer on company quote
    await useQuoteWiseStore.getState().loginDemo('user_cust_1');
    await useQuoteWiseStore.getState().submitCounterOffer({
      quotationId: 'quot_nova_1',
      proposedBudget: 10200,
      requestedDiscountPercent: 8,
      message: 'Please remove optional wishlist and apply 8% discount.',
    });

    // 2. Company Admin revises quotation (creates v2)
    await useQuoteWiseStore.getState().loginDemo('user_cadmin_1');
    const neg = useQuoteWiseStore
      .getState()
      .negotiations.find((n) => n.quotationId === 'quot_nova_1')!;
    const latestOffer = neg.offers[neg.offers.length - 1];
    const quote = useQuoteWiseStore
      .getState()
      .quotations.find((q) => q.id === 'quot_nova_1')!;

    await useQuoteWiseStore.getState().companyRespondNegotiation({
      quotationId: 'quot_nova_1',
      offerId: latestOffer.id,
      action: 'REVISE',
      revisedItems: quote.versions[0].items.map((i) =>
        i.optional ? { ...i, included: false } : i
      ),
      revisedDiscountPercent: 8,
      message: 'Approved v2 with wishlist deferred and 8% discount.',
      autoApproveAndSend: true,
    });

    const revisedQuote = useQuoteWiseStore
      .getState()
      .quotations.find((q) => q.id === 'quot_nova_1')!;
    expect(revisedQuote.versions.length).toBe(2);
    expect(revisedQuote.status).toBe('SENT_TO_CUSTOMER');

    // 3. Customer accepts v2 -> Deal created
    await useQuoteWiseStore.getState().loginDemo('user_cust_1');
    const deal = await useQuoteWiseStore
      .getState()
      .customerRespondQuotation('quot_nova_1', 'ACCEPT');
    expect(deal).not.toBeNull();
    expect(deal!.lifecycleStatus).toBe('DEAL_CONFIRMED');

    // 4. Review blocked before completion
    await expect(
      useQuoteWiseStore.getState().submitReview({
        dealId: deal!.id,
        categories: {
          qualityOfWork: 5,
          communication: 5,
          pricingTransparency: 5,
          timelyDelivery: 5,
          customerSupport: 5,
        },
        comment: 'Premature review',
      })
    ).rejects.toThrow(/completion/i);

    // 5. Mark completed -> submit verified review -> prevent duplicate
    await useQuoteWiseStore.getState().updateDealLifecycle(deal!.id, 'COMPLETED');
    const review = await useQuoteWiseStore.getState().submitReview({
      dealId: deal!.id,
      categories: {
        qualityOfWork: 5,
        communication: 5,
        pricingTransparency: 5,
        timelyDelivery: 5,
        customerSupport: 5,
      },
      comment: 'Transparent quotation and smooth launch!',
    });
    expect(review.overallRating).toBe(5);

    await expect(
      useQuoteWiseStore.getState().submitReview({
        dealId: deal!.id,
        categories: {
          qualityOfWork: 4,
          communication: 4,
          pricingTransparency: 4,
          timelyDelivery: 4,
          customerSupport: 4,
        },
        comment: 'Duplicate review',
      })
    ).rejects.toThrow(/already been submitted/i);
  });
});

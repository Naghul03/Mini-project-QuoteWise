import React, { useState } from 'react';
import {
  Upload,
  Download,
  Plus,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Sparkles,
  History,
  Settings2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/components/ui/Toast';
import {
  downloadSamplePricingTemplate,
  INDUSTRY_STARTER_TEMPLATES,
  parsePricingFile,
  validateDatasetRows,
} from '@/services/pricing/datasetParser';
import { API_CONFIG } from '@/services/api/apiClient';
import { quotewiseApi } from '@/services/api/quotewiseApi';
import type {
  DatasetUpload,
  DatasetValidationError,
  PricingCatalog,
  PricingFeature,
  PricingMethod,
  PricingRule,
} from '@/types/domain';
import { formatCurrency, formatDateTime, generateId } from '@/utils/format';

interface PricingDatasetManagerProps {
  features: PricingFeature[];
  pricingRule: PricingRule;
  catalog?: PricingCatalog;
  uploads?: DatasetUpload[];
  onChangeFeatures: (features: PricingFeature[]) => void;
  onChangeRule: (updates: Partial<PricingRule>) => void;
  onActivateDataset?: (
    features: PricingFeature[],
    sourceFileName: string,
    summary: string,
    upload: Omit<DatasetUpload, 'id' | 'companyId' | 'createdAt'>
  ) => void;
  mode?: 'onboarding' | 'portal';
}

export const PricingDatasetManager: React.FC<PricingDatasetManagerProps> = ({
  features,
  pricingRule,
  catalog,
  uploads = [],
  onChangeFeatures,
  onChangeRule,
  onActivateDataset,
  mode = 'portal',
}) => {
  const [validationErrors, setValidationErrors] = useState<DatasetValidationError[]>([]);
  const [rawImportRows, setRawImportRows] = useState<Array<Record<string, unknown>>>([]);
  const [lastFileName, setLastFileName] = useState<string>('manual_catalog.csv');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Manual record form state
  const [newCode, setNewCode] = useState('FEAT-101');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Web Core');
  const [newDesc, setNewDesc] = useState('');
  const [newKeywords, setNewKeywords] = useState('');
  const [newMethod, setNewMethod] = useState<PricingMethod>('FEATURE_BASED');
  const [newFixedPrice, setNewFixedPrice] = useState('1500');
  const [newBaseHours, setNewBaseHours] = useState('20');
  const [newHourlyRate, setNewHourlyRate] = useState(String(pricingRule.defaultHourlyRate));
  const [newDeps, setNewDeps] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await parsePricingFile(file);
      setLastFileName(file.name);
      setRawImportRows(result.rawRows);
      setValidationErrors(result.errors);
      if (result.validFeatures.length > 0) {
        onChangeFeatures(result.validFeatures);
      }
      if (API_CONFIG.mode === 'connected' && mode === 'portal') {
        await quotewiseApi.uploadDatasetFile(file).catch(() => {});
      }
      if (result.errors.length > 0) {
        toast.warning(
          `Imported with ${result.errors.length} validation issue(s)`,
          'Review and fix highlighted rows below before activating.'
        );
      } else {
        toast.success(
          `Validated ${result.validFeatures.length} pricing feature(s)`,
          `Source: ${file.name}`
        );
      }
    } catch (err) {
      toast.error('Failed to parse file', err instanceof Error ? err.message : 'Invalid file');
    }
    e.target.value = '';
  };

  const handleApplyStarter = (templateName: string) => {
    const rows = INDUSTRY_STARTER_TEMPLATES[templateName];
    if (!rows) return;
    const res = validateDatasetRows(rows);
    setLastFileName(`${templateName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_starter.csv`);
    setValidationErrors(res.errors);
    setRawImportRows(res.rawRows);
    onChangeFeatures(res.validFeatures);
    toast.success(`Loaded "${templateName}" starter template`, `${res.validFeatures.length} features ready.`);
  };

  const handleFixRawRow = (rowIdx: number, field: string, value: string) => {
    const updated = rawImportRows.map((row, idx) =>
      idx === rowIdx ? { ...row, [field]: value } : row
    );
    setRawImportRows(updated);
    const recheck = validateDatasetRows(updated);
    setValidationErrors(recheck.errors);
    onChangeFeatures(recheck.validFeatures);
  };

  const handleAddManualFeature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error('Feature name is required');
      return;
    }
    if (features.some((f) => f.name.toLowerCase() === newName.trim().toLowerCase())) {
      toast.error('Duplicate feature name', 'Each feature in the catalog must have a unique name.');
      return;
    }
    const fixed = Number(newFixedPrice);
    const hours = Number(newBaseHours);
    const rate = Number(newHourlyRate);
    if ((newMethod === 'FIXED' && (Number.isNaN(fixed) || fixed < 0)) || Number.isNaN(hours) || hours < 0 || Number.isNaN(rate) || rate < 0) {
      toast.error('Invalid numeric values', 'Prices, hours, and rates must be non-negative numbers.');
      return;
    }

    const feat: PricingFeature = {
      id: generateId('pf'),
      featureCode: newCode.trim() || `FEAT-${features.length + 1}`,
      name: newName.trim(),
      category: newCategory.trim() || 'General',
      description: newDesc.trim() || `${newName.trim()} implementation`,
      keywords: newKeywords
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      aliases: [],
      pricingMethod: newMethod,
      fixedPrice: newMethod === 'FIXED' ? fixed : undefined,
      baseHours: hours,
      hourlyRate: rate,
      supportedComplexities: ['SMALL', 'MEDIUM', 'LARGE'],
      supportedRisks: ['LOW', 'MEDIUM', 'HIGH'],
      dependencies: newDeps
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      required: true,
      active: true,
    };

    onChangeFeatures([...features, feat]);
    setAddModalOpen(false);
    setNewName('');
    setNewDesc('');
    setNewKeywords('');
    toast.success('Feature added to draft catalog');
  };

  const handleActivate = () => {
    if (validationErrors.length > 0) {
      toast.error('Resolve validation errors first', 'All dataset errors must be fixed before activation.');
      return;
    }
    if (features.length === 0) {
      toast.error('Dataset is empty', 'Add or import at least one pricing feature.');
      return;
    }
    onActivateDataset?.(
      features,
      lastFileName,
      `${features.length} validated pricing feature(s) activated.`,
      {
        fileName: lastFileName,
        fileType: lastFileName.endsWith('.xlsx') ? 'XLSX' : 'CSV',
        totalRows: rawImportRows.length || features.length,
        validRows: features.length,
        errorCount: 0,
        errors: [],
        status: 'APPLIED',
        uploadedBy: 'Company Admin',
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Import & Templates Bar */}
      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0A0A0A]">
              Import & Configure Pricing Dataset
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Upload CSV or Excel (.xlsx), start from an industry template, or add features manually.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={() => downloadSamplePricingTemplate('xlsx')}
            >
              Excel Template
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={() => downloadSamplePricingTemplate('csv')}
            >
              CSV Template
            </Button>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0A0A0A] text-white hover:bg-neutral-800 cursor-pointer">
              <Upload className="w-4 h-4 text-[#FF6B00]" />
              Upload CSV / Excel
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setAddModalOpen(true)}
            >
              Add Feature
            </Button>
          </div>
        </div>

        {/* Starter Templates */}
        <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-neutral-500 inline-flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6B00]" /> Industry Starters:
          </span>
          {Object.keys(INDUSTRY_STARTER_TEMPLATES).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleApplyStarter(name)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-[#FFF3B0] text-[#0A0A0A] transition-colors cursor-pointer"
            >
              {name}
            </button>
          ))}
        </div>
      </Card>

      {/* Row-level Validation Errors & Inline Repair */}
      {validationErrors.length > 0 && (
        <Card className="border-red-300 bg-red-50/40">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-red-900">
                  {validationErrors.length} Dataset Validation Error(s) Detected
                </h4>
                <p className="text-xs text-red-700">
                  Fix invalid values directly below to re-validate your dataset before activation.
                </p>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {validationErrors.map((err, i) => {
                  const rowIdx = err.rowNumber - 2;
                  const rawRow = rawImportRows[rowIdx];
                  return (
                    <div
                      key={`${err.rowNumber}-${err.field}-${i}`}
                      className="p-3 rounded-xl bg-white border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-red-700">Row {err.rowNumber}</span> ·{' '}
                        <code className="bg-red-50 px-1.5 py-0.5 rounded">{err.field}</code>:{' '}
                        <span className="text-neutral-700">{err.message}</span>
                      </div>
                      {rawRow && (
                        <input
                          type="text"
                          defaultValue={String(rawRow[err.field] ?? '')}
                          placeholder={`Fix ${err.field}`}
                          onBlur={(e) => handleFixRawRow(rowIdx, err.field, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-neutral-300 text-xs w-44"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Company Pricing Rules Configuration */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Settings2 className="w-4 h-4 text-[#FF6B00]" />
          <h3 className="text-base font-bold text-[#0A0A0A]">
            Company Pricing Rules & Multipliers
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Input
            label="Default Hourly Rate (INR ₹)"
            type="number"
            min={1}
            value={pricingRule.defaultHourlyRate}
            onChange={(e) => onChangeRule({ defaultHourlyRate: Number(e.target.value) || 0 })}
          />
          <Input
            label="Max Discount Limit (%)"
            type="number"
            min={0}
            max={50}
            value={pricingRule.maxDiscountPercent}
            onChange={(e) => onChangeRule({ maxDiscountPercent: Number(e.target.value) || 0 })}
          />
          <Input
            label="Tax Percentage (%)"
            type="number"
            min={0}
            max={40}
            step="0.01"
            value={pricingRule.taxPercent}
            onChange={(e) => onChangeRule({ taxPercent: Number(e.target.value) || 0 })}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700">Currency</label>
            <select
              value={pricingRule.currency || 'INR'}
              onChange={(e) => onChangeRule({ currency: e.target.value })}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="INR">INR (₹)</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <Input
            label="GST / Tax Registration Info (Optional)"
            placeholder="e.g. GSTIN 33AABCC1234F1Z5 or Exempt"
            value={pricingRule.gstRegistrationInfo || ''}
            onChange={(e) => onChangeRule({ gstRegistrationInfo: e.target.value })}
          />
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(pricingRule.taxInclusive)}
                onChange={(e) => onChangeRule({ taxInclusive: e.target.checked })}
                className="rounded border-neutral-300 text-[#FF6B00] focus:ring-[#FF6B00]"
              />
              GST / Tax-Inclusive Pricing (uncheck for standard GST-exclusive quotes)
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mt-4 pt-4 border-t border-neutral-100">
          {(['SMALL', 'MEDIUM', 'LARGE'] as const).map((lvl) => (
            <Input
              key={lvl}
              label={`Complexity: ${lvl}`}
              type="number"
              step="0.05"
              min={0.1}
              value={pricingRule.complexityMultipliers[lvl]}
              onChange={(e) =>
                onChangeRule({
                  complexityMultipliers: {
                    ...pricingRule.complexityMultipliers,
                    [lvl]: Number(e.target.value) || 1,
                  },
                })
              }
            />
          ))}
          {(['LOW', 'MEDIUM', 'HIGH'] as const).map((lvl) => (
            <Input
              key={lvl}
              label={`Risk: ${lvl}`}
              type="number"
              step="0.05"
              min={0.5}
              value={pricingRule.riskMultipliers[lvl]}
              onChange={(e) =>
                onChangeRule({
                  riskMultipliers: {
                    ...pricingRule.riskMultipliers,
                    [lvl]: Number(e.target.value) || 1,
                  },
                })
              }
            />
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <input
            id="showPublicPricing"
            type="checkbox"
            checked={pricingRule.showPublicPricing}
            onChange={(e) => onChangeRule({ showPublicPricing: e.target.checked })}
            className="rounded border-neutral-300 text-[#FF6B00] focus:ring-[#FF6B00]"
          />
          <label htmlFor="showPublicPricing" className="text-xs font-medium text-neutral-700">
            Explicitly show summary base pricing on public company profile (internal rules remain private otherwise)
          </label>
        </div>
      </Card>

      {/* Feature Preview Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0A0A0A]">
              Catalog Features Preview ({features.length})
            </h3>
            <p className="text-xs text-neutral-500">
              Only active & approved datasets are used by the quotation engine.
            </p>
          </div>
          {mode === 'portal' && onActivateDataset && (
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 className="w-4 h-4" />}
              onClick={handleActivate}
            >
              Save & Activate New Catalog Version
            </Button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-500 uppercase tracking-wider border-b border-neutral-200">
              <tr>
                <th className="px-4 py-3 font-bold">Code</th>
                <th className="px-4 py-3 font-bold">Feature Name</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Method</th>
                <th className="px-4 py-3 font-bold">Base Rate / Fixed</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {features.map((f) => (
                <tr key={f.id} className="hover:bg-neutral-50/70">
                  <td className="px-4 py-3 font-mono text-[11px] text-neutral-500">
                    {f.featureCode}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#0A0A0A]">{f.name}</p>
                    <p className="text-[11px] text-neutral-500 line-clamp-1">{f.description}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{f.category}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="orange">{f.pricingMethod}</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#0A0A0A]">
                    {f.pricingMethod === 'FIXED'
                      ? formatCurrency(f.fixedPrice || 0, pricingRule.currency)
                      : `${f.baseHours || 0}h × ${formatCurrency(
                          f.hourlyRate || pricingRule.defaultHourlyRate,
                          pricingRule.currency
                        )}`}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeFeatures(
                          features.map((x) => (x.id === f.id ? { ...x, active: !x.active } : x))
                        )
                      }
                      className="cursor-pointer"
                    >
                      <Badge tone={f.active ? 'success' : 'neutral'}>
                        {f.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onChangeFeatures(features.filter((x) => x.id !== f.id))}
                      aria-label={`Remove ${f.name}`}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {features.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-neutral-500">
                    No pricing features yet. Upload a CSV/Excel file, choose a starter template, or add one manually.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Version History & Import Summaries */}
      {mode === 'portal' && catalog && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-[#FF6B00]" />
              <h3 className="text-sm font-bold text-[#0A0A0A]">Catalog Version History</h3>
            </div>
            <div className="space-y-2.5">
              {catalog.versions
                .slice()
                .reverse()
                .map((ver) => (
                  <div
                    key={ver.id}
                    className="p-3 rounded-xl border border-neutral-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0A0A0A]">
                        Version {ver.versionNumber} · {ver.sourceFileName}
                      </p>
                      <p className="text-neutral-500 mt-0.5">{ver.importSummary}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {formatDateTime(ver.createdAt)} by {ver.createdBy}
                      </p>
                    </div>
                    <Badge tone={ver.status === 'ACTIVE' ? 'success' : 'neutral'}>
                      {ver.status}
                    </Badge>
                  </div>
                ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-3">Dataset Import Summaries</h3>
            {uploads.length === 0 ? (
              <p className="text-xs text-neutral-500">No external file uploads recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {uploads.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl border border-neutral-200 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-[#0A0A0A]">{u.fileName}</p>
                      <p className="text-neutral-500">
                        {u.validRows}/{u.totalRows} valid rows · {formatDateTime(u.createdAt)}
                      </p>
                    </div>
                    <Badge tone="success">{u.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Manual Add Feature Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Pricing Feature"
        description="Define a catalog item for rule-based quotation matching."
      >
        <form onSubmit={handleAddManualFeature} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Feature ID"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
            />
            <Input
              label="Category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
          </div>
          <Input
            label="Feature Name"
            placeholder="e.g. Multi-Vendor Payout Engine"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <Input
            label="Description"
            placeholder="Short technical scope description"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <Input
            label="Keywords / Aliases (comma separated)"
            placeholder="payout, stripe connect, split payment"
            value={newKeywords}
            onChange={(e) => setNewKeywords(e.target.value)}
          />
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Pricing Method
              </label>
              <select
                value={newMethod}
                onChange={(e) => setNewMethod(e.target.value as PricingMethod)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="FEATURE_BASED">FEATURE_BASED</option>
                <option value="HOURLY">HOURLY</option>
                <option value="FIXED">FIXED</option>
              </select>
            </div>
            {newMethod === 'FIXED' ? (
              <Input
                label="Fixed Price"
                type="number"
                min={0}
                value={newFixedPrice}
                onChange={(e) => setNewFixedPrice(e.target.value)}
              />
            ) : (
              <Input
                label="Base Hours"
                type="number"
                min={0}
                value={newBaseHours}
                onChange={(e) => setNewBaseHours(e.target.value)}
              />
            )}
            <Input
              label="Hourly Rate"
              type="number"
              min={0}
              value={newHourlyRate}
              onChange={(e) => setNewHourlyRate(e.target.value)}
            />
          </div>
          <Input
            label="Dependencies (optional, comma separated feature names)"
            value={newDeps}
            onChange={(e) => setNewDeps(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Feature
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

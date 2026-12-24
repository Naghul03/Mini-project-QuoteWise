import type { QuoteWiseDatabaseState } from '@/services/mock/seedData';
import { createSeedDatabase } from '@/services/mock/seedData';
import { API_CONFIG, apiRequest } from '@/services/api/apiClient';
import type { Company, Quotation } from '@/types/domain';

const STORAGE_KEY = 'quotewise_ai_demo_db_v1';
const SESSION_KEY = 'quotewise_ai_session_v1';

export interface QuoteWiseRepository {
  loadState(): QuoteWiseDatabaseState;
  saveState(state: QuoteWiseDatabaseState): void;
  resetState(): QuoteWiseDatabaseState;
  loadSessionUserId(): string | null;
  saveSessionUserId(userId: string | null): void;
  fetchCompaniesRemote(): Promise<Company[]>;
  fetchQuotationsRemote(tenantId: string): Promise<Quotation[]>;
}

class LocalMockRepository implements QuoteWiseRepository {
  loadState(): QuoteWiseDatabaseState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as QuoteWiseDatabaseState;
      }
    } catch {
      // Fallback to fresh seed if storage is unavailable or corrupted
    }
    const seed = createSeedDatabase();
    this.saveState(seed);
    return seed;
  }

  saveState(state: QuoteWiseDatabaseState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }

  resetState(): QuoteWiseDatabaseState {
    const seed = createSeedDatabase();
    this.saveState(seed);
    return seed;
  }

  loadSessionUserId(): string | null {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }

  saveSessionUserId(userId: string | null): void {
    try {
      if (userId) {
        localStorage.setItem(SESSION_KEY, userId);
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore
    }
  }

  async fetchCompaniesRemote(): Promise<Company[]> {
    if (API_CONFIG.mode === 'connected') {
      return apiRequest<Company[]>('/companies');
    }
    return this.loadState().companies;
  }

  async fetchQuotationsRemote(tenantId: string): Promise<Quotation[]> {
    if (API_CONFIG.mode === 'connected') {
      return apiRequest<Quotation[]>(`/quotations?tenantId=${encodeURIComponent(tenantId)}`);
    }
    return this.loadState().quotations.filter(
      (q) => q.companyId === tenantId || q.customerId === tenantId
    );
  }
}

export const quoteWiseRepository: QuoteWiseRepository = new LocalMockRepository();

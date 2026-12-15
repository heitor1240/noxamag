import { describe, expect, it } from 'vitest';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '../../src/integrations/supabase/types';
import { getCompanyForUser } from './companyAccess';

interface CompanyLookup {
  ownerCompanyId: string;
  assignedCompanyId: string;
}

class MockQuery {
  private column = '';
  private value = '';

  constructor(
    private readonly table: string,
    private readonly lookup: CompanyLookup,
  ) {}

  select() {
    return this;
  }

  eq(column: string, value: string) {
    this.column = column;
    this.value = value;
    return this;
  }

  async maybeSingle() {
    if (this.table === 'company_access') {
      return {
        data: this.lookup.assignedCompanyId
          ? { company_id: this.lookup.assignedCompanyId }
          : null,
        error: null,
      };
    }

    const companyId =
      this.column === 'id' ? this.value : this.lookup.ownerCompanyId;

    return {
      data: companyId ? { id: companyId } : null,
      error: null,
    };
  }
}

function createSupabaseMock(lookup: CompanyLookup): SupabaseClient<Database> {
  return {
    from: (table: string) => new MockQuery(table, lookup),
  } as unknown as SupabaseClient<Database>;
}

const user: User = {
  id: 'client-user',
  email: 'client@example.com',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: '2026-01-01T00:00:00.000Z',
};

describe('getCompanyForUser', () => {
  it('prefers the company explicitly assigned to the user email', async () => {
    const company = await getCompanyForUser(
      createSupabaseMock({
        ownerCompanyId: 'owned-company',
        assignedCompanyId: 'assigned-company',
      }),
      user,
    );

    expect(company?.id).toBe('assigned-company');
  });

  it('returns the owned company when there is no email assignment', async () => {
    const company = await getCompanyForUser(
      createSupabaseMock({
        ownerCompanyId: 'owned-company',
        assignedCompanyId: '',
      }),
      user,
    );

    expect(company?.id).toBe('owned-company');
  });
});

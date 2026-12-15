import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database, Tables } from '../../src/integrations/supabase/types.js';

export async function getCompanyForUser(
  supabase: SupabaseClient<Database>,
  user: User,
): Promise<Tables<'companies'> | null> {
  const { data: ownedCompany, error: ownedCompanyError } = await supabase
    .from('companies')
    .select('*')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (ownedCompanyError) throw ownedCompanyError;
  if (ownedCompany) return ownedCompany;
  if (!user.email) return null;

  const { data: access, error: accessError } = await supabase
    .from('company_access')
    .select('company_id')
    .eq('email', user.email.toLowerCase())
    .maybeSingle();

  if (accessError) throw accessError;
  if (!access) return null;

  const { data: company, error: companyError } = await supabase
    .from('companies')
    .select('*')
    .eq('id', access.company_id)
    .maybeSingle();

  if (companyError) throw companyError;
  return company;
}

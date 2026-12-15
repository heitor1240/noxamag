import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database, Tables } from '../../src/integrations/supabase/types.js';

export async function getCompanyForUser(
  supabase: SupabaseClient<Database>,
  user: User,
): Promise<Tables<'companies'> | null> {
  const [ownedResult, accessResult] = await Promise.all([
    supabase.from('companies').select('*').eq('owner_id', user.id).maybeSingle(),
    user.email
      ? supabase
          .from('company_access')
          .select('company_id')
          .eq('email', user.email.toLowerCase())
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (ownedResult.error) throw ownedResult.error;
  if (accessResult.error) throw accessResult.error;

  if (accessResult.data) {
    const { data: assignedCompany, error: assignedCompanyError } = await supabase
      .from('companies')
      .select('*')
      .eq('id', accessResult.data.company_id)
      .maybeSingle();

    if (assignedCompanyError) throw assignedCompanyError;
    if (assignedCompany) return assignedCompany;
  }

  return ownedResult.data;
}

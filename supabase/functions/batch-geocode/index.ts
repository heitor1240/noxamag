import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.86.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const stateMap: Record<string, string> = {
  AC: 'Acre',
  AL: 'Alagoas',
  AP: 'Amapá',
  AM: 'Amazonas',
  BA: 'Bahia',
  CE: 'Ceará',
  DF: 'Distrito Federal',
  ES: 'Espírito Santo',
  GO: 'Goiás',
  MA: 'Maranhão',
  MT: 'Mato Grosso',
  MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais',
  PA: 'Pará',
  PB: 'Paraíba',
  PR: 'Paraná',
  PE: 'Pernambuco',
  PI: 'Piauí',
  RJ: 'Rio de Janeiro',
  RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul',
  RO: 'Rondônia',
  RR: 'Roraima',
  SC: 'Santa Catarina',
  SP: 'São Paulo',
  SE: 'Sergipe',
  TO: 'Tocantins',
  Paraná: 'Paraná',
};

interface ParsedAddress {
  street: string;
  city: string;
  state: string;
}

function parseBrazilianAddress(address: string): ParsedAddress | null {
  // Remove CEP
  let addr = address
    .replace(/\d{5}-?\d{3}/g, '')
    .trim()
    .replace(/,\s*$/, '');
  // Remove ", Brasil"
  addr = addr.replace(/,\s*Brasil\s*$/i, '').trim();

  // Try pattern: "Street, Number - Neighborhood, City - State"
  // or: "Street - Number - Neighborhood, City - State"
  // Extract state (last 2-letter code or full name after last " - ")
  let state = '';
  let city = '';
  let street = '';

  // Try to find "City - STATE" at the end
  const cityStateMatch = addr.match(
    /,?\s*([^,-]+?)\s*-\s*(\w{2}|Paraná|São Paulo|Minas Gerais|Rio de Janeiro)\s*$/i,
  );
  if (cityStateMatch) {
    city = cityStateMatch[1].trim();
    const stateCode = cityStateMatch[2].trim();
    state = stateMap[stateCode] || stateCode;
    // Remove city-state from address to get street
    addr = addr.substring(0, addr.indexOf(cityStateMatch[0])).trim().replace(/,\s*$/, '');
  }

  // Remove "Sala XXX", "cj XX", "Térreo", etc.
  addr = addr.replace(/\s*-?\s*(Sala|cj|Térreo|Loja|Bloco|Apt|Apto)\s*\d*\s*/gi, '');
  // Remove neighborhood after " - " (keep only street part)
  const dashIdx = addr.indexOf(' - ');
  if (dashIdx > 0) {
    street = addr.substring(0, dashIdx).trim();
  } else {
    street = addr.trim();
  }

  // Clean up street: remove "N.", "Nº", "n" before numbers
  street = street.replace(/\b[Nn][º.]?\s*(?=\d)/g, '');
  // Remove trailing comma
  street = street.replace(/,\s*$/, '').trim();

  if (!city && !street) return null;

  return { street, city, state };
}

async function geocodeStructured(
  parsed: ParsedAddress,
): Promise<{ lat: string; lon: string } | null> {
  const queries: string[] = [];

  // Strategy 1: structured search with street + city + state
  if (parsed.street && parsed.city) {
    const params = new URLSearchParams({
      format: 'json',
      street: parsed.street,
      city: parsed.city,
      state: parsed.state,
      country: 'Brazil',
      limit: '1',
    });
    queries.push(`https://nominatim.openstreetmap.org/search?${params}`);
  }

  // Strategy 2: free text with "street, city, state, Brazil"
  if (parsed.street && parsed.city) {
    const q = `${parsed.street}, ${parsed.city}, ${parsed.state}, Brazil`;
    queries.push(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&countrycodes=br`,
    );
  }

  // Strategy 3: just street + city (no number)
  if (parsed.street && parsed.city) {
    const streetNoNum = parsed.street
      .replace(/,?\s*\d+\s*$/, '')
      .replace(/\d+\s*-?\s*/, '')
      .trim();
    if (streetNoNum !== parsed.street) {
      const q = `${streetNoNum}, ${parsed.city}, ${parsed.state}, Brazil`;
      queries.push(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&countrycodes=br`,
      );
    }
  }

  // Strategy 4: just city + state
  if (parsed.city) {
    const q = `${parsed.city}, ${parsed.state}, Brazil`;
    queries.push(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&countrycodes=br`,
    );
  }

  for (const url of queries) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'NoxaApp/1.0' } });
      const data = await response.json();
      if (data && data.length > 0) {
        return { lat: data[0].lat, lon: data[0].lon };
      }
    } catch (e) {
      console.error('Geocode error:', e);
    }
    // Rate limit: 1 req/sec for Nominatim
    await new Promise((r) => setTimeout(r, 1100));
  }
  return null;
}

async function geocodeAddress(address: string): Promise<{ lat: string; lon: string } | null> {
  const parsed = parseBrazilianAddress(address);
  if (parsed) {
    console.log(
      `  Parsed: street="${parsed.street}" city="${parsed.city}" state="${parsed.state}"`,
    );
    return geocodeStructured(parsed);
  }
  // Fallback: simple free-text search
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=br`,
      { headers: { 'User-Agent': 'NoxaApp/1.0' } },
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return { lat: data[0].lat, lon: data[0].lon };
    }
  } catch (e) {
    console.error('Fallback geocode error:', e);
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get('limit') || '8');

    const { data: companies, error } = await supabase
      .from('companies')
      .select('id, title, address')
      .not('address', 'is', null)
      .neq('address', '')
      .is('latitude', null)
      .order('display_order', { ascending: true })
      .limit(limit);

    if (error) throw error;

    const results: Array<{ title: string; status: string; lat?: string; lon?: string }> = [];

    for (const company of companies || []) {
      console.log(`Geocoding: ${company.title} - ${company.address}`);
      const coords = await geocodeAddress(company.address);

      if (coords) {
        const { error: updateError } = await supabase
          .from('companies')
          .update({ latitude: parseFloat(coords.lat), longitude: parseFloat(coords.lon) })
          .eq('id', company.id);

        if (updateError) {
          results.push({ title: company.title, status: 'update_error' });
        } else {
          results.push({
            title: company.title,
            status: 'success',
            lat: coords.lat,
            lon: coords.lon,
          });
          console.log(`✓ ${company.title}: ${coords.lat}, ${coords.lon}`);
        }
      } else {
        results.push({ title: company.title, status: 'not_found' });
        console.log(`✗ ${company.title}: not found`);
      }
    }

    const successCount = results.filter((r) => r.status === 'success').length;
    const failCount = results.filter((r) => r.status === 'not_found').length;

    // Check remaining
    const { count } = await supabase
      .from('companies')
      .select('id', { count: 'exact', head: true })
      .not('address', 'is', null)
      .neq('address', '')
      .is('latitude', null);

    return new Response(
      JSON.stringify({
        total: results.length,
        success: successCount,
        not_found: failCount,
        remaining: count || 0,
        results,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('Batch geocode error:', err);
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

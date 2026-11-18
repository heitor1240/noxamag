import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePublicCompanyProducts } from '@/hooks/useCompanyProducts';

interface CompanyProductsDisplayProps {
  companyId: string;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
}

export function CompanyProductsDisplay({ companyId }: CompanyProductsDisplayProps) {
  const { data: products = [], isLoading, isError } = usePublicCompanyProducts(companyId);

  if (isLoading) {
    return (
      <section className="mb-8" aria-live="polite">
        <h2 className="mb-4 text-xl font-semibold text-foreground">Produtos</h2>
        <p className="text-sm text-muted-foreground">Carregando produtos...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="mb-8">
        <Alert variant="destructive">
          <AlertDescription>Não foi possível carregar os produtos desta empresa.</AlertDescription>
        </Alert>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="mb-8" aria-labelledby="company-products-heading">
      <h2 id="company-products-heading" className="mb-4 text-xl font-semibold text-foreground">
        Produtos
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article
            key={product.id}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            {product.image_url && (
              <img
                src={product.image_url}
                alt={product.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            )}
            <div className="space-y-2 p-4">
              <h3 className="font-semibold text-foreground">{product.name}</h3>
              {product.description && (
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {product.description}
                </p>
              )}
              {product.price !== null && (
                <p className="font-semibold text-primary">{formatPrice(product.price)}</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { usePublicCompanyProducts } from '@/hooks/useCompanyProducts';
import type { CompanyProduct } from '@/hooks/useCompanyProducts';

interface CompanyProductsDisplayProps {
  companyId: string;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
}

export function CompanyProductsDisplay({ companyId }: CompanyProductsDisplayProps) {
  const { data: products = [], isLoading, isError } = usePublicCompanyProducts(companyId);
  const [selectedProduct, setSelectedProduct] = useState<CompanyProduct | null>(null);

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
          <button
            type="button"
            key={product.id}
            className="overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setSelectedProduct(product)}
            aria-label={`Ver detalhes de ${product.name}`}
          >
            {product.image_url && (
              <img
                src={product.image_url}
                alt={product.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            )}
            <span className="block space-y-2 p-4">
              <span className="block font-semibold text-foreground">{product.name}</span>
              {product.description && (
                <span className="block whitespace-pre-line text-sm text-muted-foreground">
                  {product.description}
                </span>
              )}
              {product.price !== null && (
                <span className="block font-semibold text-primary">
                  {formatPrice(product.price)}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      <Dialog
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="pr-6 text-left text-xl">{selectedProduct.name}</DialogTitle>
                <DialogDescription className="sr-only">
                  Detalhes do produto {selectedProduct.name}
                </DialogDescription>
              </DialogHeader>
              {selectedProduct.image_url && (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.name}
                  className="max-h-[55vh] w-full rounded-lg bg-muted object-contain"
                />
              )}
              {selectedProduct.description && (
                <p className="whitespace-pre-line text-sm text-muted-foreground">
                  {selectedProduct.description}
                </p>
              )}
              {selectedProduct.price !== null && (
                <p className="text-lg font-semibold text-primary">
                  {formatPrice(selectedProduct.price)}
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

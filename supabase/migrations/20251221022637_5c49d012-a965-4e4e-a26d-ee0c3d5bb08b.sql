-- Create companies table
CREATE TABLE public.companies (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    rating DECIMAL(2,1) NOT NULL DEFAULT 5.0,
    whatsapp_number TEXT NOT NULL,
    city TEXT NOT NULL,
    segment TEXT NOT NULL,
    website_url TEXT,
    slug TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view companies"
ON public.companies
FOR SELECT
USING (true);

-- Admin only write access
CREATE POLICY "Admins can insert companies"
ON public.companies
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update companies"
ON public.companies
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete companies"
ON public.companies
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_companies_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_companies_updated_at
BEFORE UPDATE ON public.companies
FOR EACH ROW
EXECUTE FUNCTION public.update_companies_updated_at();

-- Create storage bucket for company images
INSERT INTO storage.buckets (id, name, public) VALUES ('company-images', 'company-images', true);

-- Storage policies
CREATE POLICY "Anyone can view company images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'company-images');

CREATE POLICY "Admins can upload company images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'company-images' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update company images"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'company-images' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete company images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'company-images' AND has_role(auth.uid(), 'admin'::app_role));

-- Insert existing companies data
INSERT INTO public.companies (title, subtitle, description, image_url, rating, whatsapp_number, city, segment, website_url, slug) VALUES
('Desentupidora São Paulo Centro', 'Especialistas em Desentupimento 24h', 'A Desentupidora São Paulo Centro oferece serviços profissionais de desentupimento para residências e empresas. Com mais de 15 anos de experiência, nossa equipe está preparada para resolver qualquer problema de entupimento, desde pias e ralos até redes de esgoto completas. Trabalhamos 24 horas por dia, 7 dias por semana, garantindo atendimento rápido e eficiente.', '/src/assets/company-1.jpg', 4.8, '5511999999999', 'São Paulo', 'Desentupidora', 'https://example.com', 'desentupidora-sao-paulo-centro'),
('Desentupidora Guarulhos Express', 'Atendimento Rápido e Eficiente', 'A Desentupidora Guarulhos Express é referência em serviços de desentupimento na região de Guarulhos e Grande São Paulo. Utilizamos equipamentos de última geração para garantir a solução definitiva dos problemas. Nossa equipe é treinada para atender com agilidade e profissionalismo, oferecendo orçamento gratuito e preços competitivos.', '/src/assets/company-2.jpg', 4.5, '5511988888888', 'Guarulhos', 'Desentupidora', NULL, 'desentupidora-guarulhos-express'),
('Desentupidora Campinas Pro', 'Soluções Completas em Desentupimento', 'A Desentupidora Campinas Pro atua há mais de 20 anos no mercado, oferecendo soluções completas em desentupimento residencial, comercial e industrial. Contamos com profissionais altamente qualificados e equipamentos modernos para resolver qualquer tipo de obstrução. Atendemos toda a região de Campinas e cidades vizinhas.', '/src/assets/company-3.jpg', 4.9, '5519977777777', 'Campinas', 'Desentupidora', 'https://campinaspro.com', 'desentupidora-campinas-pro'),
('Limpa Fossa Santos', 'Serviços de Limpa Fossa e Esgoto', 'A Limpa Fossa Santos é especializada em serviços de limpeza de fossas sépticas, caixas de gordura e redes de esgoto. Atuamos em toda a Baixada Santista com equipamentos de alta tecnologia, garantindo um serviço limpo e eficiente. Oferecemos contratos de manutenção preventiva para empresas e condomínios.', '/src/assets/company-4.jpg', 4.7, '5513966666666', 'Santos', 'Limpa Fossa', NULL, 'limpa-fossa-santos'),
('Hidrojato ABC', 'Limpeza com Hidrojateamento de Alta Pressão', 'A Hidrojato ABC oferece serviços especializados de limpeza com hidrojateamento de alta pressão. Nossa tecnologia permite a limpeza profunda de tubulações, galerias e redes de esgoto sem causar danos às estruturas. Atendemos indústrias, comércios e residências em toda a região do ABC Paulista.', '/src/assets/company-5.jpg', 4.6, '5511955555555', 'Santo André', 'Hidrojato', 'https://hidrojato-abc.com.br', 'hidrojato-abc'),
('Desentupidora Osasco 24h', 'Plantão 24 Horas - Atendimento Imediato', 'A Desentupidora Osasco 24h está sempre pronta para atender suas emergências. Com uma equipe de plantão 24 horas, garantimos atendimento imediato para resolver problemas de entupimento a qualquer hora do dia ou da noite. Trabalhamos com transparência, oferecendo orçamento antes do serviço e garantia por escrito.', '/src/assets/company-6.jpg', 4.4, '5511944444444', 'Osasco', 'Desentupidora', NULL, 'desentupidora-osasco-24h');

-- Enable realtime for companies table
ALTER PUBLICATION supabase_realtime ADD TABLE public.companies;
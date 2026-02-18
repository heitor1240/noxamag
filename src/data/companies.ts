import company1 from '@/assets/company-1.jpg';
import company2 from '@/assets/company-2.jpg';
import company3 from '@/assets/company-3.jpg';
import company4 from '@/assets/company-4.jpg';
import company5 from '@/assets/company-5.jpg';
import company6 from '@/assets/company-6.jpg';

export interface Company {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  rating: number;
  whatsappNumber: string;
  city: string;
  segment: string;
  websiteUrl?: string;
}

export const companies: Company[] = [
  {
    id: 'gv360',
    title: 'GV360',
    subtitle: 'Agência especializada em SEO',
    description:
      'A GV360 é uma agência digital com mais de 10 anos de experiência em otimização para mecanismos de busca...',
    imageUrl: company1,
    rating: 5.0,
    whatsappNumber: '5547992094044',
    city: 'Campo Mourão',
    segment: 'Marketing Digital',
  },
  {
    id: 'rv-moveis-planejados',
    title: 'RV Moveis Planejados',
    subtitle: 'AQUILO QUE VOCÊ QUER — DO JEITO QUE VOCÊ GOSTA.',
    description:
      'A RV Móveis Planejados nasceu da paixão por criar ambientes únicos e funcionais. Com dedicação e compromisso com a excelência, conquistamos a confiança de centenas de clientes em Campo Mourão e região. Cada projeto é desenvolvido com atenção aos mínimos detalhes, desde o projeto 3D até a instalação final, garantindo que o resultado supere as expectativas.',
    imageUrl: company2,
    rating: 5.0,
    whatsappNumber: '5544998043831',
    city: 'Campo Mourão',
    segment: 'Moveis Planejados',
    websiteUrl: 'https://rv.moveisplanejadospr.com.br',
  },
  {
    id: 'tech-solutions',
    title: 'Tech Solutions',
    subtitle: 'Desenvolvimento de software personalizado',
    description: 'A Tech Solutions é referência em desenvolvimento de software sob medida...',
    imageUrl: company3,
    rating: 4.7,
    whatsappNumber: '5511977777777',
    city: 'São Paulo',
    segment: 'Tecnologia',
  },
  {
    id: 'consult-pro',
    title: 'Consult Pro',
    subtitle: 'Consultoria estratégica empresarial',
    description:
      'A Consult Pro oferece consultoria estratégica para empresas que desejam crescer...',
    imageUrl: company4,
    rating: 4.6,
    whatsappNumber: '5511966666666',
    city: 'Belo Horizonte',
    segment: 'Consultoria',
    websiteUrl: 'https://consultpro.com.br',
  },
  {
    id: 'e-commerce-plus',
    title: 'E-Commerce Plus',
    subtitle: 'Soluções completas para vendas online',
    description: 'A E-Commerce Plus é especializada em criar e gerenciar lojas virtuais...',
    imageUrl: company5,
    rating: 4.8,
    whatsappNumber: '5511955555555',
    city: 'São Paulo',
    segment: 'E-commerce',
  },
  {
    id: 'startup-lab',
    title: 'Startup Lab',
    subtitle: 'Aceleração e inovação de negócios',
    description: 'O Startup Lab é um hub de inovação que acelera startups...',
    imageUrl: company6,
    rating: 4.9,
    whatsappNumber: '5511944444444',
    city: 'Rio de Janeiro',
    segment: 'Inovação',
    websiteUrl: 'https://startuplab.com.br',
  },
];

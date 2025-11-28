interface CompanyCardProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  onClick: () => void;
}

const CompanyCard = ({ title, subtitle, imageUrl, onClick }: CompanyCardProps) => {
  return (
    <div 
      onClick={onClick}
      className="group relative h-[320px] rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:scale-[1.02]"
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
        style={{ backgroundImage: `url(${imageUrl})` }}
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors duration-300" />
      
      {/* Content */}
      <div className="relative h-full flex flex-col justify-end p-6">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-sm text-white/90">{subtitle}</p>
      </div>
    </div>
  );
};

export default CompanyCard;

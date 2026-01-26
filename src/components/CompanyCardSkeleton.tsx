import { Skeleton } from "@/components/ui/skeleton";

const CompanyCardSkeleton = () => {
  return (
    <div className="relative h-[340px] rounded-2xl overflow-hidden bg-card border border-border/50">
      {/* Image skeleton */}
      <Skeleton className="absolute inset-0 w-full h-full" />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-70" />
      
      {/* Content skeleton */}
      <div className="absolute bottom-0 left-0 right-0 p-5 space-y-3">
        {/* Rating badge */}
        <Skeleton className="h-6 w-16 rounded-full" />
        
        {/* Title */}
        <Skeleton className="h-7 w-3/4" />
        
        {/* Subtitle */}
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        
        {/* Tags */}
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default CompanyCardSkeleton;

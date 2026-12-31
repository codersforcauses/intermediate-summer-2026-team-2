import { Workflow } from "lucide-react";

interface BrandProps {
  compact?: boolean;
}

export default function Brand({ compact = false }: BrandProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#344054] text-white">
        <Workflow size={21} strokeWidth={1.8} />
      </div>

      {!compact && (
        <span className="text-xl font-semibold tracking-tight">ApplyFlow</span>
      )}
    </div>
  );
}

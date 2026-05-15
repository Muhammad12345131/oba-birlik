import { ChevronRight } from "lucide-react";

export const BackButton = ({ onClick, children = "Geri", className = "" }) => (
  <button onClick={onClick} className={`flex items-center gap-2 text-gray-600 font-bold ${className}`}>
    <ChevronRight className="w-5 h-5 rotate-180" />
    {children}
  </button>
);

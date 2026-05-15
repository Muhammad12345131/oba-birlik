import { useEffect } from "react";
import { Check, X } from "lucide-react";

export const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[10000] animate-fadeIn w-11/12 max-w-sm">
      <div className="bg-white text-gray-800 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-gray-100">
        <div className="bg-green-100 p-1.5 rounded-full text-green-600">
          <Check className="w-4 h-4" />
        </div>
        <span className="text-sm font-medium flex-1">{message}</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

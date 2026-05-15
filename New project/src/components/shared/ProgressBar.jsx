export const ProgressBar = ({ value, className = "", barClassName = "" }) => (
  <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${className}`}>
    <div
      className={`h-full transition-all duration-1000 ${barClassName}`}
      style={{ width: `${value}%` }}
    />
  </div>
);

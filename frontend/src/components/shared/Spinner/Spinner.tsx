import { RiLoader4Line } from "react-icons/ri";

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

type SpinnerProps = {
  size?: keyof typeof sizeClasses;
  className?: string;
};

export default function Spinner({ size = "md", className = "" }: SpinnerProps) {
  return (
    <RiLoader4Line
      className={`animate-spin ${sizeClasses[size]} ${className}`}
      aria-hidden="true"
    />
  );
}

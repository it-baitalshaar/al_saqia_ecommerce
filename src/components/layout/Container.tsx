import { cn } from "@/lib/utils";

interface IContainerProps {
  readonly children: React.ReactNode;
  readonly className?: string;
}

export function Container({ children, className }: IContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
        className,
      )}
    >
      {children}
    </div>
  );
}

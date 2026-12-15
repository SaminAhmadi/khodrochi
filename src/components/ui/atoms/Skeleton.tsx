import { cn } from "@/lib/cn";

export type SkeletonShape = "line" | "rect" | "circle" | "pill";

export type SkeletonProps = {
  shape?: SkeletonShape;
  className?: string;
};

const SHAPE_CLASSES: Record<SkeletonShape, string> = {
  line: "h-3.5 w-full rounded-sm",
  rect: "h-24 w-full rounded-md",
  circle: "h-10 w-10 rounded-full",
  pill: "h-8 w-24 rounded-full",
};

export function Skeleton({ shape = "line", className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse bg-paper-subtle",
        SHAPE_CLASSES[shape],
        className,
      )}
    />
  );
}

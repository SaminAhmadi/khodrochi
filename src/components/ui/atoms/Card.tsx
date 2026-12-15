import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardSurface = "default" | "subtle" | "sketch";
export type CardPadding = "none" | "sm" | "md" | "lg";

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "article" | "section";
  surface?: CardSurface;
  padding?: CardPadding;
  interactive?: boolean;
};

const SURFACE_CLASSES: Record<CardSurface, string> = {
  default: "bg-card border border-line rounded-md",
  subtle: "bg-paper border border-line rounded-md",
  sketch: "bg-sketch-paper border-[1.5px] border-sketch-border rounded-lg",
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

export function Card({
  as = "div",
  surface = "default",
  padding = "md",
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  const Tag = as;

  return (
    <Tag
      className={cn(
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        interactive &&
          "transition-[transform,border-color,box-shadow] duration-200 ease-glide hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

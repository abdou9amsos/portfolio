import type { ComponentProps } from "react";

export function GlassPanel({ className = "", ...rest }: ComponentProps<"div">) {
  return <div className={`glass ${className}`} {...rest} />;
}

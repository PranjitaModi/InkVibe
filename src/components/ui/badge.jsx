import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-white/40 bg-primary/80 text-primary-foreground shadow-sm backdrop-blur-md hover:bg-primary/90",
        secondary:
          "border-white/70 bg-white/82 text-secondary-foreground backdrop-blur-md hover:bg-white/92",
        destructive:
          "border-white/40 bg-destructive/85 text-destructive-foreground shadow-sm backdrop-blur-md hover:bg-destructive",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

import Link, { type LinkProps } from "next/link";
import { AnchorHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import {
  buttonBaseClasses,
  buttonSizeClasses,
  buttonVariantClasses,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button";

type LinkButtonProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  };

export function LinkButton({ className, variant = "primary", size = "md", ...props }: LinkButtonProps) {
  return (
    <Link
      className={cn(buttonBaseClasses, buttonVariantClasses[variant], buttonSizeClasses[size], className)}
      {...props}
    />
  );
}

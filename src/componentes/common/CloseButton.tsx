import type { ButtonHTMLAttributes } from "react";

import "./CloseButton.css";

interface CloseButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  ariaLabel: string;
}

export function CloseButton({
  ariaLabel,
  className,
  type = "button",
  ...props
}: CloseButtonProps) {
  const classes = ["close-button", className].filter(Boolean).join(" ");

  return (
    <button aria-label={ariaLabel} className={classes} type={type} {...props}>
      ×
    </button>
  );
}

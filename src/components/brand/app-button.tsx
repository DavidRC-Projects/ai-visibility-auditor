import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type AppButtonSize = "sm" | "md" | "lg";

type CommonProps = {
  children: ReactNode;
  className?: string;
  size?: AppButtonSize;
  fullWidth?: boolean;
  variant?: "primary" | "secondary";
  showArrow?: boolean;
};

function classes({
  className = "",
  size = "md",
  fullWidth,
  variant = "primary",
}: Pick<CommonProps, "className" | "size" | "fullWidth" | "variant">) {
  return [
    "app-btn",
    `app-btn--${size}`,
    variant === "secondary" ? "app-btn--secondary" : "",
    fullWidth ? "app-btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M7 17L17 7M17 7H9M17 7v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ButtonContent({
  children,
  showArrow = true,
}: {
  children: ReactNode;
  showArrow?: boolean;
}) {
  return (
    <>
      <span className="app-btn__label">{children}</span>
      {showArrow ? (
        <span className="app-btn__icon">
          <ArrowIcon />
        </span>
      ) : null}
    </>
  );
}

export function AppButton({
  children,
  className,
  size,
  fullWidth,
  variant,
  showArrow,
  type = "button",
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={classes({ className, size, fullWidth, variant })}
      {...props}
    >
      <ButtonContent showArrow={showArrow}>{children}</ButtonContent>
    </button>
  );
}

export function AppButtonLink({
  children,
  className,
  size,
  fullWidth,
  variant,
  showArrow,
  href,
  ...props
}: CommonProps & React.ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={classes({ className, size, fullWidth, variant })}
      {...props}
    >
      <ButtonContent showArrow={showArrow}>{children}</ButtonContent>
    </Link>
  );
}

export function AppButtonAnchor({
  children,
  className,
  size,
  fullWidth,
  variant,
  showArrow,
  ...props
}: CommonProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classes({ className, size, fullWidth, variant })} {...props}>
      <ButtonContent showArrow={showArrow}>{children}</ButtonContent>
    </a>
  );
}
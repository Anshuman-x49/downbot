import type { ComponentProps, SVGProps } from "react";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  User,
} from "lucide-react";

type BrandIconProps = SVGProps<SVGSVGElement>;
type LucideIconProps = ComponentProps<typeof Mail>;

export function DownBotLogoMark({
  className = "w-5 h-5",
  ...props
}: BrandIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M5 4.5H13.5C17.366 4.5 20.5 7.634 20.5 11.5C20.5 15.366 17.366 18.5 13.5 18.5H5V4.5ZM8.25 7.5V15.5H13.3C15.564 15.5 17.25 13.79 17.25 11.5C17.25 9.21 15.564 7.5 13.3 7.5H8.25Z"
        fill="currentColor"
      />
      <path
        d="M11 10.25L13 12.45L15 10.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleIcon({
  className = "w-4 h-4",
  ...props
}: BrandIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M20.5 12.2c0-.6-.06-1.2-.17-1.75H12v3.5h4.76a4.1 4.1 0 0 1-1.77 2.68v2.22h2.86c1.68-1.54 2.65-3.82 2.65-6.65Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M12 21c2.4 0 4.42-.8 5.89-2.15l-2.86-2.22c-.8.54-1.82.86-3.03.86-2.33 0-4.3-1.57-5.01-3.68H4.04v2.3A9 9 0 0 0 12 21Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M6.99 13.81A5.38 5.38 0 0 1 6.7 12c0-.63.11-1.24.29-1.81V7.89H4.04A9 9 0 0 0 3 12c0 1.45.35 2.83 1.04 4.11l2.95-2.3Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.51c1.31 0 2.49.45 3.42 1.34l2.56-2.56C16.41 3.84 14.4 3 12 3a9 9 0 0 0-7.96 4.89l2.95 2.3C7.7 8.08 9.67 6.51 12 6.51Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MailIcon({
  className = "w-4 h-4",
  strokeWidth = 1.25,
  ...props
}: LucideIconProps) {
  return (
    <Mail
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function LockIcon({
  className = "w-4 h-4",
  strokeWidth = 1.25,
  ...props
}: LucideIconProps) {
  return (
    <Lock
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function UserIcon({
  className = "w-4 h-4",
  strokeWidth = 1.25,
  ...props
}: LucideIconProps) {
  return (
    <User
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function EyeIcon({
  className = "w-4 h-4",
  strokeWidth = 1.25,
  ...props
}: LucideIconProps) {
  return (
    <Eye
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function EyeOffIcon({
  className = "w-4 h-4",
  strokeWidth = 1.25,
  ...props
}: LucideIconProps) {
  return (
    <EyeOff
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function ArrowUpRightIcon({
  className = "w-4 h-4",
  strokeWidth = 1.35,
  ...props
}: LucideIconProps) {
  return (
    <ArrowUpRight
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    />
  );
}

export function SpinnerIcon({
  className = "w-4 h-4",
  strokeWidth = 1.5,
  ...props
}: LucideIconProps) {
  return (
    <LoaderCircle
      aria-hidden="true"
      strokeWidth={strokeWidth}
      className={`${className} animate-spin`}
      {...props}
    />
  );
}

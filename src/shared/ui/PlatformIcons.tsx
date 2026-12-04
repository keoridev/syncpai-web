import type { ImgHTMLAttributes, SVGProps } from "react";
import { BRAND_ASSETS } from "@/shared/assets";
import { cn } from "@/shared/lib";

export function SyncPaiLogo({
  className = "h-8 w-8",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={BRAND_ASSETS.logo}
      alt="SyncPai"
      className={cn("rounded-lg object-contain select-none", className)}
      draggable={false}
      {...props}
    />
  );
}

export function AndroidIcon({ className = "h-5 w-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M17.523 15.3414C17.022 15.3414 16.615 14.9344 16.615 14.4334C16.615 13.9324 17.022 13.5254 17.523 13.5254C18.024 13.5254 18.431 13.9324 18.431 14.4334C18.431 14.9344 18.024 15.3414 17.523 15.3414ZM6.477 15.3414C5.976 15.3414 5.569 14.9344 5.569 14.4334C5.569 13.9324 5.976 13.5254 6.477 13.5254C6.978 13.5254 7.385 13.9324 7.385 14.4334C7.385 14.9344 6.978 15.3414 6.477 15.3414ZM17.855 10.0444L19.67 6.89941C19.771 6.72341 19.711 6.49841 19.535 6.39741C19.359 6.29641 19.134 6.35641 19.033 6.53241L17.194 9.71841C15.636 9.00741 13.872 8.60641 12 8.60641C10.128 8.60641 8.364 9.00741 6.806 9.71841L4.967 6.53241C4.866 6.35641 4.641 6.29641 4.465 6.39741C4.289 6.49841 4.229 6.72341 4.33 6.89941L6.145 10.0444C3.09 11.7034 1.035 14.8124 1 18.4144H23C22.965 14.8124 20.91 11.7034 17.855 10.0444Z" />
    </svg>
  );
}

export function WindowsIcon({ className = "h-5 w-5", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="M3 5.557L10.354 4.55V11.646H3V5.557ZM11.178 4.435L21 3V11.646H11.178V4.435ZM3 12.469H10.354V19.566L3 18.557V12.469ZM11.178 12.469H21V21L11.178 19.679V12.469Z" />
    </svg>
  );
}

"use client";
import Link from "next/link";
import type { ComponentProps } from "react";

// These sections share the same server payload. Next syncs native history
// changes to usePathname and useSearchParams, including Back and Forward.
export function navigate(href: string) {
  if (location.pathname + location.search !== href)
    window.history.pushState(null, "", href);
}

export default function WorkspaceLink({
  href,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "prefetch" | "onNavigate"> & {
  href: string;
}) {
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        navigate(href);
      }}
    />
  );
}

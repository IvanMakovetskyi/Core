import { useSearchParams, usePathname } from "next/navigation";
import type { ReactNode } from "react";
export function RouteContent({ children }: { children: ReactNode }) {
  const path = usePathname(),
    query = useSearchParams();
  return (
    <div key={path + "?" + query.toString()} className="enter">
      {children}
    </div>
  );
}

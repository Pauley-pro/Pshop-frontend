"use client";

import React from "react";
import NextLink from "next/link";
import {
  useRouter as useNextRouter,
  useParams as useNextParams,
  useSearchParams as useNextSearchParams,
  usePathname as useNextPathname,
} from "next/navigation";

// Minimal react-router-dom compatibility layer for migrated CRA components.
// Lets legacy code keep `useNavigate()`, `useParams()`, `<Link to=>` working
// while running inside Next.js App Router client components.

// Accepts both Next.js `href` and react-router `to` (legacy migrated code).
export function Link({
  to,
  href,
  ...rest
}: {
  to?: string;
  href?: string;
  [key: string]: any;
}) {
  return <NextLink href={(href ?? to ?? "/") as string} {...rest} />;
}
export function useParams<T extends Record<string, string> = Record<string, string>>(): T {
  return useNextParams() as unknown as T;
}

export function usePathname(): string {
  return useNextPathname();
}

export function useSearchParams(): [URLSearchParams, (s: string) => void] {
  const params = useNextSearchParams();
  const router = useNextRouter();
  const set = (s: string) => router.push(`?${s}`);
  // react-router-dom returns [params, setParams]; Next returns params only.
  return [params as unknown as URLSearchParams, set];
}

export function useNavigate() {
  const router = useNextRouter();
  return (to: string | number, _opts?: any) => {
    if (typeof to === "number") {
      if (to === -1) router.back();
      else if (to === 1) router.forward();
      else router.back();
      return;
    }
    router.push(to as string);
  };
}

export function useLocation() {
  if (typeof window !== "undefined") {
    return { pathname: window.location.pathname, search: window.location.search };
  }
  return { pathname: "/", search: "" };
}

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Routes({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Route(_props: any) {
  return null;
}

export function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const router = useNextRouter();
  React.useEffect(() => {
    if (replace) router.replace(to);
    else router.push(to);
  }, [to, replace, router]);
  return null;
}

export { Link as NavLink };
export default Link;

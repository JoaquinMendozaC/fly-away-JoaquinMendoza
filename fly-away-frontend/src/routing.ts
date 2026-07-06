import { useEffect, useState } from "react";

export type Route = "/" | "/login" | "/register" | "/bookings";

const ROUTES = new Set<Route>(["/", "/login", "/register", "/bookings"]);

function readRoute(): Route {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  return ROUTES.has(hash as Route) ? (hash as Route) : "/";
}

export function navigate(route: Route): void {
  window.location.hash = route;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => readRoute());

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHashChange);
    onHashChange();

    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return route;
}

import { useAuth } from "../context/AuthContext";
import { navigate, Route } from "../routing";

interface NavBarProps {
  route: Route;
}

export function NavBar({ route }: NavBarProps) {
  const auth = useAuth();

  const goTo = (target: Route) => {
    navigate(target);
  };

  const logout = () => {
    auth.logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <button className="brand" type="button" onClick={() => goTo("/")}>
        <span className="brand-mark">FA</span>
        <span>Fly Away</span>
      </button>

      <nav className="nav-links" aria-label="Navegacion principal">
        <button
          type="button"
          className={route === "/" ? "nav-link active" : "nav-link"}
          onClick={() => goTo("/")}
        >
          Busqueda
        </button>

        {auth.token ? (
          <button
            type="button"
            className={route === "/bookings" ? "nav-link active" : "nav-link"}
            onClick={() => goTo("/bookings")}
          >
            Mis reservas
          </button>
        ) : null}
      </nav>

      <div className="session-area">
        {auth.token ? (
          <>
            <span className="user-pill">
              {auth.user ? `${auth.user.firstName} ${auth.user.lastName}` : "Sesion activa"}
            </span>
            <button className="button button-ghost" type="button" onClick={logout}>
              Salir
            </button>
          </>
        ) : (
          <>
            <button
              className={route === "/login" ? "button button-secondary active" : "button button-secondary"}
              type="button"
              onClick={() => goTo("/login")}
            >
              Login
            </button>
            <button className="button button-primary" type="button" onClick={() => goTo("/register")}>
              Registro
            </button>
          </>
        )}
      </div>
    </header>
  );
}

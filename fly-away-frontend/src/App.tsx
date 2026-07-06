import { useEffect } from "react";
import { NavBar } from "./components/NavBar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BookingsPage } from "./pages/BookingsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { SearchPage } from "./pages/SearchPage";
import { navigate, useHashRoute } from "./routing";

function RoutedApp() {
  const route = useHashRoute();
  const auth = useAuth();

  useEffect(() => {
    if (route === "/bookings" && !auth.token) {
      navigate("/login");
    }
  }, [auth.token, route]);

  let page = <SearchPage />;

  if (route === "/login") {
    page = <LoginPage />;
  } else if (route === "/register") {
    page = <RegisterPage />;
  } else if (route === "/bookings") {
    page = auth.token ? <BookingsPage /> : <LoginPage notice="Inicia sesion para ver tus reservas." />;
  }

  return (
    <div className="app-shell">
      <NavBar route={route} />
      <main className="app-main">{page}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RoutedApp />
    </AuthProvider>
  );
}

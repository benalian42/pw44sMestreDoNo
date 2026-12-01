import { createContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import type { AuthenticatedUser, AuthenticationResponse } from "@/commons/types";
import { api } from "@/lib/axios";

interface AuthContextType {
  authenticated: boolean;
  authenticatedUser?: AuthenticatedUser;
  handleLogin: (response: AuthenticationResponse) => void;
  handleLogout: () => void;
}

//retorna o usuario autenticado ou undefined quando nao houver user ou token
function loadSession(): AuthenticatedUser | undefined {
  try {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (user && token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${JSON.parse(token)}`;
      return JSON.parse(user) as AuthenticatedUser;
    }
  } catch { /* dado corrompido: ignora e deixa deslogado */ }
  return undefined;
}

//cria o contexto ao rodar
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [authenticatedUser, setAuthenticatedUser] =
        useState<AuthenticatedUser | undefined>(loadSession);

    const handleLogin = (response: AuthenticationResponse) => {
        localStorage.setItem("token", JSON.stringify(response.token));
        localStorage.setItem("user", JSON.stringify(response.user));
        api.defaults.headers.common["Authorization"] = `Bearer ${response.token}`;
        setAuthenticatedUser(response.user);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        delete api.defaults.headers.common["Authorization"];
        setAuthenticatedUser(undefined);
    };

    // Sessão expirada ou inválida (token antigo, usuário que não existe mais, servidor reiniciado):
    // qualquer 401 fora do login/cadastro encerra a sessão local, e o RequireAuth leva ao login.
    // useLayoutEffect (e não useEffect): os efeitos dos componentes filhos, que já fazem requisições
    // ao montar (ex.: Checkout), rodam antes dos efeitos do pai; o axios só aplica o interceptor
    // às requisições feitas depois do registro, então ele precisa estar pronto antes disso.
    useLayoutEffect(() => {
        const interceptorId = api.interceptors.response.use(
            (response) => response,
            (error) => {
                const url: string = error.config?.url ?? "";
                const isAuthRoute = url.startsWith("/login") || url.startsWith("/users");
                if (error.response?.status === 401 && !isAuthRoute) {
                    handleLogout();
                }
                return Promise.reject(error);
            }
        );
        return () => api.interceptors.response.eject(interceptorId);
    }, []);

    return (
        <AuthContext.Provider value={{ authenticated: Boolean(authenticatedUser), authenticatedUser, handleLogin, handleLogout }} >
        {children}
        </AuthContext.Provider>
    );
};
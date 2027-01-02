"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, ApiError } from "@/lib/api";
import { ReadUserDto } from "@/lib/validators/user.validator";
import {
  createContext,
  ReactNode,
  useContext,
  useSyncExternalStore,
} from "react";

interface AuthContextType {
  user: ReadUserDto | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => {},
  logout: async () => {},
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ["auth", "profile"],
    queryFn: async () => {
      try {
        const payload = await apiFetch<ReadUserDto | { user?: ReadUserDto }>(
          "/api/auth/profile",
        );

        if (
          typeof payload === "object" &&
          payload !== null &&
          "user" in payload
        ) {
          return (payload as { user?: ReadUserDto }).user ?? null;
        }

        return payload as ReadUserDto;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null;
        }

        throw error;
      }
    },
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      apiFetch<ReadUserDto | { user?: ReadUserDto }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (payload) => {
      const user =
        typeof payload === "object" && payload !== null && "user" in payload
          ? ((payload as { user?: ReadUserDto }).user ?? null)
          : (payload as ReadUserDto);

      queryClient.setQueryData(["auth", "profile"], user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ ok?: boolean }>("/api/auth/logout", {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "profile"], null);
    },
    onError: () => {
      queryClient.setQueryData(["auth", "profile"], null);
    },
  });

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password });
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  return (
    <AuthContext.Provider
      value={{
        user: (profileQuery.data ?? null) as ReadUserDto | null,
        login,
        logout,
        loading: profileQuery.isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const subscribeToNothing = () => () => {};

/**
 * The profile can arrive before the whole page has hydrated. Until a component
 * has, it sees the signed-out loading state the server rendered it with.
 */
export function useAuth(): AuthContextType {
  const auth = useContext(AuthContext);
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  return hydrated ? auth : { ...auth, user: null, loading: true };
}

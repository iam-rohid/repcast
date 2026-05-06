import { Tables } from "@/types/database.types";
import { supabase } from "@/utils/supabase";
import { Session } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AuthContextType =
  | {
      isAuthenticated: true;
      session: Session;
      profile?: Tables<"profiles">;
    }
  | {
      isAuthenticated: false;
      session: null;
    };

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const profileQuery = useQuery({
    queryKey: ["profile", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      if (!session) {
        throw new Error("Unauthorized");
      }
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .limit(1)
        .single()
        .throwOnError();
      return data;
    },
  });

  const value = useMemo(
    (): AuthContextType =>
      session
        ? { isAuthenticated: true, session, profile: profileQuery.data }
        : { isAuthenticated: false, session },
    [profileQuery.data, session],
  );

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === "INITIAL_SESSION") {
        setIsLoaded(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (!isLoaded) {
    return null;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must use inside AuthProvider");
  }
  return context;
};

import { supabase } from "@/utils/supabase";
import { Session } from "@supabase/supabase-js";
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
    }
  | {
      isAuthenticated: false;
      session: null;
    };

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const value = useMemo(
    (): AuthContextType =>
      session
        ? { isAuthenticated: true, session }
        : { isAuthenticated: false, session },
    [session],
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      console.log({ data, error });
      setSession(data.session);
      setIsLoaded(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log({ event, session });
      setSession(session);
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

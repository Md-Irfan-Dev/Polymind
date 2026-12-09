"use client";

import React, { createContext, useContext, useEffect } from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { setAuthTokenGetter } from "@/lib/api";
import { useAppTheme } from "@/components/ThemeProvider";

interface AuthContextType {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  user: any;
  isClerkConfigured: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isLoaded: true,
  isSignedIn: false,
  userId: null,
  user: null,
  isClerkConfigured: false,
});

export const useAppAuth = () => useContext(AuthContext);

function ClerkStateSync({ children }: { children: React.ReactNode }) {
  const { getToken, userId } = useAuth();
  const { isLoaded, isSignedIn, user } = useUser();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keep latest getToken in a ref and register synchronously so child effects always have it
  const getTokenRef = React.useRef(getToken);
  getTokenRef.current = getToken;
  setAuthTokenGetter(async () => {
    try {
      return await getTokenRef.current();
    } catch {
      return null;
    }
  });

  useEffect(() => {
    setAuthTokenGetter(async () => {
      try {
        return await getTokenRef.current();
      } catch {
        return null;
      }
    });
  }, [getToken]);

  const effectiveLoaded = mounted && isLoaded;

  return (
    <AuthContext.Provider
      value={{
        isLoaded: effectiveLoaded,
        isSignedIn: effectiveLoaded ? Boolean(isSignedIn) : false,
        userId: effectiveLoaded ? userId || null : null,
        user: effectiveLoaded ? user : null,
        isClerkConfigured: true,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const { theme } = useAppTheme();

  if (!publishableKey) {
    // When Clerk is not configured locally, treat local guest as signed in
    return (
      <AuthContext.Provider
        value={{
          isLoaded: true,
          isSignedIn: true,
          userId: "local-guest",
          user: null,
          isClerkConfigured: false,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={{
        baseTheme: theme === "light" ? undefined : dark,
        variables: {
          colorPrimary: "#6366f1",
        },
      } as any}
    >
      <ClerkStateSync>{children}</ClerkStateSync>
    </ClerkProvider>
  );
}

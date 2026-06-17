"use client";

import { LanguageProvider } from "./language-provider";
import { AuthProvider } from "./auth-provider";
import { FavoritesProvider } from "./favorites-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <FavoritesProvider>{children}</FavoritesProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

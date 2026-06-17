"use client";

import { LanguageProvider } from "./language-provider";
import { AuthProvider } from "./auth-provider";
import { FavoritesProvider } from "./favorites-provider";
import { TourProvider } from "./tour-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <FavoritesProvider>
          <TourProvider>{children}</TourProvider>
        </FavoritesProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

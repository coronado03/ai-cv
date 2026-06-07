"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import { ReactNode } from "react";
import * as Toast from "@radix-ui/react-toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Toast.Provider swipeDirection="right" duration={3000}>
        {children}
        <Toast.Viewport className="fixed bottom-5 right-5 z-[100] flex w-[360px] max-w-[calc(100vw-2.5rem)] flex-col gap-2 outline-none" />
      </Toast.Provider>
    </AuthProvider>
  );
}

import type { ReactNode } from "react";
import { Footer } from "./Footer.js";
import { Header } from "./Header.js";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-50 focus:rounded-br-xl focus:bg-navy focus:px-4 focus:py-3 focus:font-bold focus:text-white"
        href="#main-content"
      >
        Skip to content
      </a>
      <Header />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1380px] flex-1 px-4 sm:px-6 lg:px-10"
      >
        {children}
      </main>
      <Footer />
    </div>
  );
}

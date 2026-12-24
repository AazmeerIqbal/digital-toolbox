import { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SidebarAd } from "@/components/AdSense";

interface ToolLayoutProps {
  children: ReactNode;
}

export const ToolLayout = ({ children }: ToolLayoutProps) => {
  return (
    <div className="min-h-screen bg-gradient-subtle flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg focus:ring-2 focus:ring-primary"
      >
        Skip to content
      </a>
      <Header />
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* tabIndex -1 so RouteChange can move focus here on navigation */}
          <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 outline-none">
            {children}
          </main>

          {/* Raised from lg to xl: at 1024px a fixed 320px sidebar plus its
              gap took 35% of the usable width away from the tool itself. */}
          <aside
            aria-label="Advertisement"
            className="hidden xl:block w-72 flex-shrink-0"
          >
            <div className="sticky top-24">
              <SidebarAd />
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
};

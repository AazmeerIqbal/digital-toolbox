import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Home, Sparkles, BookOpen, Info, Mail, Menu, Wrench, Star } from "lucide-react";
import { tools } from "@/data/tools";

interface NavItem {
  label: string;
  to: string;
  hash?: string;
  icon: typeof Home;
}

const NAV: NavItem[] = [
  { label: "Home", to: "/", icon: Home },
  { label: "Featured", to: "/", hash: "featured", icon: Star },
  { label: "All Tools", to: "/", hash: "tools", icon: Wrench },
  { label: "Blog", to: "/blog", icon: BookOpen },
  { label: "About", to: "/about", icon: Info },
  { label: "Contact", to: "/contact", icon: Mail },
];

export const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isActive = (item: NavItem) =>
    !item.hash && location.pathname === item.to;

  /**
   * "Featured" and "All Tools" were plain <a href="/#..."> anchors. On any
   * page other than the homepage that is a FULL browser reload — it tore
   * down the SPA and, before autosave existed, discarded in-progress work in
   * the resume builder. Route first, then scroll.
   */
  const go = (item: NavItem) => {
    setOpen(false);
    if (!item.hash) {
      navigate(item.to);
      return;
    }
    if (location.pathname === item.to) {
      document.getElementById(item.hash)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`${item.to}#${item.hash}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl text-foreground">Toolzaply</span>
          </Link>

          <nav aria-label="Main" className="hidden md:flex items-center space-x-6">
            {NAV.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item)}
                aria-current={isActive(item) ? "page" : undefined}
                className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-primary ${
                  isActive(item) ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-2">
            <ThemeToggle />

            {/* Below md the header previously held only the logo and the
                theme toggle, so every page except the homepage was
                unreachable from the top of the page — on the device most of
                this site's traffic uses. */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                </SheetHeader>

                <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
                  {NAV.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => go(item)}
                      aria-current={isActive(item) ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-md px-3 py-3 text-left text-sm font-medium transition-colors hover:bg-muted ${
                        isActive(item) ? "text-primary" : "text-foreground"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  ))}
                </nav>

                <div className="mt-6 border-t pt-4">
                  <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    All tools
                  </p>
                  <div className="flex flex-col">
                    {tools.map((tool) => (
                      <Link
                        key={tool.id}
                        to={`/tools/${tool.id}`}
                        onClick={() => setOpen(false)}
                        className="rounded-md px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {tool.title}
                      </Link>
                    ))}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

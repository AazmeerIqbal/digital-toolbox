import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Header } from "@/components/Header";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>Toolzaply - Page Not Found</title>
        <meta
          name="description"
          content="The page you're looking for doesn't exist."
        />
        {/* Every unknown URL is rewritten to index.html with a 200, so
            without this a crawler sees an indexable page for any typo. */}
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="min-h-screen bg-gradient-subtle">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4 text-foreground">404</h1>
            <p className="text-xl text-muted-foreground mb-4">
              Oops! Page not found
            </p>
            <a
              href="/"
              className="text-primary hover:text-primary/80 underline"
            >
              Return to Home
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;

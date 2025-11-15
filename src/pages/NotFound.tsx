import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-primary">404</h1>
        <h2 className="text-2xl font-semibold text-foreground">الصفحة غير موجودة</h2>
        <p className="text-muted-foreground">
          عذراً، الصفحة التي تبحث عنها غير موجودة
        </p>
        <Button asChild className="mt-6">
          <a href="/">
            <Home className="ml-2 h-4 w-4" />
            العودة للصفحة الرئيسية
          </a>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;

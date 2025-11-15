import { NavLink } from "react-router-dom";
import { LayoutDashboard, Car, Users, Droplet, FileText, Settings } from "lucide-react";
import logo from "@/assets/logo.png";

const menuItems = [
  { title: "لوحة التحكم", url: "/", icon: LayoutDashboard },
  { title: "المركبات", url: "/vehicles", icon: Car },
  { title: "السائقين", url: "/drivers", icon: Users },
  { title: "سجلات الوقود", url: "/fuel-logs", icon: Droplet },
  { title: "التقارير", url: "/reports", icon: FileText },
  { title: "الإعدادات", url: "/settings", icon: Settings },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-secondary shadow-md">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <img src={logo} alt="رواحل" className="h-10" />
            <span className="text-lg font-bold text-white">نظام إدارة الوقود</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.title}
                to={item.url}
                end={item.url === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-smooth ${
                    isActive
                      ? "bg-primary text-white"
                      : "text-white/90 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                <item.icon size={18} />
                <span>{item.title}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}

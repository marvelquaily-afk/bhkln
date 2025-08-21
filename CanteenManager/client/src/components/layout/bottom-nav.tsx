import { useAuth } from "@/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Home, List, ShoppingCart, BellRing, Settings } from "lucide-react";

export default function BottomNav() {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const roleColors = {
    student: 'student',
    admin: 'admin',
    highadmin: 'highadmin'
  } as const;

  const currentRole = roleColors[user.role as keyof typeof roleColors];

  const navItems = [
    { path: "/", icon: Home, label: "Accueil" },
    { path: "/menu", icon: List, label: "Menu" },
    { path: "/order", icon: ShoppingCart, label: "Commander" },
    { path: "/blog", icon: BellRing, label: "Annonces" },
  ];

  // Add admin nav for admin and highadmin users
  if (user.role === 'admin' || user.role === 'highadmin') {
    navItems.push({ path: "/admin", icon: Settings, label: "Admin" });
  }

  // Add highadmin nav for highadmin users
  if (user.role === 'highadmin') {
    navItems[4] = { path: "/highadmin", icon: Settings, label: "Config" };
  }

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 max-w-md w-full bg-white border-t border-gray-200 p-4 z-40">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path}>
              <button 
                className={`flex flex-col items-center transition-colors ${
                  isActive 
                    ? `text-${currentRole}-primary` 
                    : "text-gray-400 hover:text-gray-600"
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-xs">{item.label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

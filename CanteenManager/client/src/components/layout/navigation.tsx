import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import HelpModal from "@/components/modals/help-modal";
import RoleBadge from "@/components/ui/role-badge";
import { Utensils, ArrowLeft, HelpCircle, User } from "lucide-react";

interface NavigationProps {
  title?: string;
  showBack?: boolean;
}

export default function Navigation({ title, showBack = true }: NavigationProps) {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const isHomePage = location === "/";
  const roleColors = {
    student: 'student',
    admin: 'admin', 
    highadmin: 'highadmin'
  } as const;

  const currentRole = roleColors[user.role as keyof typeof roleColors];

  return (
    <nav className={`bg-${currentRole}-primary text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-sm`}>
      <div className="flex items-center space-x-3">
        {showBack && !isHomePage ? (
          <Link href="/">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        ) : (
          <Utensils className="w-6 h-6" />
        )}
        <div>
          <h1 className="text-lg font-semibold">
            {title || "Cantine Scolaire"}
          </h1>
          {isHomePage && (
            <RoleBadge role={user.role} variant="light" />
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <HelpModal>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            data-testid="button-help"
          >
            <HelpCircle className="w-5 h-5" />
          </Button>
        </HelpModal>
        
        <Link href="/profile">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            data-testid="button-profile"
          >
            <User className="w-5 h-5" />
          </Button>
        </Link>
      </div>
    </nav>
  );
}

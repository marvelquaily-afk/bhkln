import { Badge } from "@/components/ui/badge";
import { User, Shield, ShieldCheck } from "lucide-react";

interface RoleBadgeProps {
  role: "student" | "admin" | "highadmin";
  variant?: "default" | "light";
}

export default function RoleBadge({ role, variant = "default" }: RoleBadgeProps) {
  const roleConfig = {
    student: {
      label: "Élève",
      icon: User,
      className: variant === "light" 
        ? "bg-white bg-opacity-20 text-white border-white border-opacity-30" 
        : "bg-student-primary text-white",
    },
    admin: {
      label: "Admin",
      icon: Shield,
      className: variant === "light" 
        ? "bg-white bg-opacity-20 text-white border-white border-opacity-30" 
        : "bg-admin-primary text-white",
    },
    highadmin: {
      label: "Haut Admin",
      icon: ShieldCheck,
      className: variant === "light" 
        ? "bg-white bg-opacity-20 text-white border-white border-opacity-30" 
        : "bg-highadmin-primary text-white",
    },
  };

  const config = roleConfig[role];
  const Icon = config.icon;

  return (
    <Badge className={`${config.className} text-xs font-medium`} data-testid={`badge-role-${role}`}>
      <Icon className="w-3 h-3 mr-1" />
      {config.label}
    </Badge>
  );
}

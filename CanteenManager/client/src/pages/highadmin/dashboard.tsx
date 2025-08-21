import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { 
  Users, 
  BellRing, 
  Settings, 
  ShieldCheck,
  TrendingUp,
  Calendar,
  UserCheck,
  ClipboardList
} from "lucide-react";

export default function HighAdminDashboard() {
  const { user } = useAuth();

  const { data: todayOrders } = useQuery({
    queryKey: ["/api/orders/today"],
    enabled: !!user && user.role === 'highadmin',
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["/api/account-requests/pending"],
    enabled: !!user && user.role === 'highadmin',
  });

  const { data: blogPosts } = useQuery({
    queryKey: ["/api/blog/posts"],
    enabled: !!user && user.role === 'highadmin',
  });

  if (!user || user.role !== 'highadmin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-red-600">Accès non autorisé</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Haut Admin" />
      
      <div className="pb-20">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-highadmin-primary to-highadmin-dark text-white p-6 mx-4 mt-4 rounded-lg">
          <div className="flex items-center space-x-3">
            <ShieldCheck className="w-8 h-8" />
            <div>
              <h2 className="text-xl font-semibold">Panneau de Configuration</h2>
              <p className="text-sm opacity-90 mt-1">Administration système</p>
            </div>
          </div>
        </div>

        {/* System Overview */}
        <div className="p-4 grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-highadmin-primary mb-1">
                {todayOrders?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Calendar className="w-4 h-4 mr-1" />
                Commandes aujourd'hui
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-highadmin-primary mb-1">
                {pendingRequests?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <UserCheck className="w-4 h-4 mr-1" />
                Comptes en attente
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-highadmin-primary mb-1">
                {blogPosts?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <BellRing className="w-4 h-4 mr-1" />
                Annonces publiées
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                ✓
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                Système actif
              </div>
            </CardContent>
          </Card>
        </div>

        {/* High Admin Actions */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 mb-3">Administration Avancée</h3>
          
          <Link href="/highadmin/users">
            <Card className="cursor-pointer hover:border-highadmin-primary hover:bg-highadmin-light transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Users className="w-6 h-6 text-highadmin-primary mr-3" />
                  <div>
                    <p className="font-medium text-gray-800">Gérer les utilisateurs</p>
                    <p className="text-sm text-gray-600">Promouvoir, rétrograder ou gérer les comptes</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/highadmin/blog">
            <Card className="cursor-pointer hover:border-highadmin-primary hover:bg-highadmin-light transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <BellRing className="w-6 h-6 text-highadmin-primary mr-3" />
                  <div>
                    <p className="font-medium text-gray-800">Publier une annonce</p>
                    <p className="text-sm text-gray-600">Message visible par tous les utilisateurs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="cursor-pointer hover:border-highadmin-primary hover:bg-highadmin-light transition-colors opacity-75">
            <CardContent className="p-4">
              <div className="flex items-center">
                <Settings className="w-6 h-6 text-highadmin-primary mr-3" />
                <div>
                  <p className="font-medium text-gray-800">Configuration globale</p>
                  <p className="text-sm text-gray-600">Paramètres système (prochainement)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Functions Access */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 mb-3">Fonctions Administrateur</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <Link href="/admin">
              <Card className="cursor-pointer hover:border-admin-primary hover:bg-admin-light transition-colors">
                <CardContent className="p-4 text-center">
                  <Settings className="w-6 h-6 text-admin-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Tableau Admin</p>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/admin/accounts">
              <Card className="cursor-pointer hover:border-admin-primary hover:bg-admin-light transition-colors">
                <CardContent className="p-4 text-center">
                  <UserCheck className="w-6 h-6 text-admin-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Valider comptes</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Student Functions Access */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 mb-3">Fonctions Élève</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <Link href="/menu">
              <Card className="cursor-pointer hover:border-student-primary hover:bg-student-light transition-colors">
                <CardContent className="p-4 text-center">
                  <ClipboardList className="w-6 h-6 text-student-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Voir menu</p>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/order">
              <Card className="cursor-pointer hover:border-student-primary hover:bg-student-light transition-colors">
                <CardContent className="p-4 text-center">
                  <ClipboardList className="w-6 h-6 text-student-primary mx-auto mb-2" />
                  <p className="text-sm font-medium">Commander</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

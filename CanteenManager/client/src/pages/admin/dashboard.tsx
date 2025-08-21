import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { 
  Edit, 
  ClipboardList, 
  UserCheck, 
  Boxes,
  TrendingUp,
  Users,
  Calendar
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();

  const { data: todayOrders } = useQuery({
    queryKey: ["/api/orders/today"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["/api/account-requests/pending"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  const { data: menuItems } = useQuery({
    queryKey: ["/api/menu/items"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  if (!user || (user.role !== 'admin' && user.role !== 'highadmin')) {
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

  const currentRole = user.role === 'highadmin' ? 'highadmin' : 'admin';
  const lowStockItems = menuItems?.filter((item: any) => item.stock < 5) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Tableau de bord Admin" />
      
      <div className="pb-20">
        {/* Welcome Banner */}
        <div className={`bg-gradient-to-r from-${currentRole}-primary to-${currentRole}-dark text-white p-6 mx-4 mt-4 rounded-lg`}>
          <h2 className="text-xl font-semibold">
            Tableau de bord Administrateur
          </h2>
          <p className="text-sm opacity-90 mt-1">
            Gestion de la cantine scolaire
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="p-4 grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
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
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
                {pendingRequests?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Users className="w-4 h-4 mr-1" />
                Comptes en attente
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
                {menuItems?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Boxes className="w-4 h-4 mr-1" />
                Plats au menu
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold ${lowStockItems.length > 0 ? 'text-red-500' : `text-${currentRole}-primary`} mb-1`}>
                {lowStockItems.length}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 mr-1" />
                Stock faible
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <div className="px-4 mb-4">
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-red-700 text-sm flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Alerte stock faible
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {lowStockItems.slice(0, 3).map((item: any) => (
                    <div key={item.id} className="text-sm text-red-600">
                      {item.name}: {item.stock} restant{item.stock > 1 ? 's' : ''}
                    </div>
                  ))}
                  {lowStockItems.length > 3 && (
                    <div className="text-sm text-red-600">
                      et {lowStockItems.length - 3} autre{lowStockItems.length - 3 > 1 ? 's' : ''}...
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Admin Actions */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 mb-3">Actions rapides</h3>
          
          <Link href="/admin/menu">
            <Card className={`cursor-pointer hover:border-${currentRole}-primary hover:bg-${currentRole}-light transition-colors`}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Edit className={`w-6 h-6 text-${currentRole}-primary mr-3`} />
                  <div>
                    <p className="font-medium text-gray-800">Gérer le menu</p>
                    <p className="text-sm text-gray-600">Ajouter, modifier ou supprimer des plats</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/orders">
            <Card className={`cursor-pointer hover:border-${currentRole}-primary hover:bg-${currentRole}-light transition-colors`}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <ClipboardList className={`w-6 h-6 text-${currentRole}-primary mr-3`} />
                  <div>
                    <p className="font-medium text-gray-800">Commandes du jour</p>
                    <p className="text-sm text-gray-600">Voir toutes les commandes en cours</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin/accounts">
            <Card className={`cursor-pointer hover:border-${currentRole}-primary hover:bg-${currentRole}-light transition-colors`}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <UserCheck className={`w-6 h-6 text-${currentRole}-primary mr-3`} />
                  <div>
                    <p className="font-medium text-gray-800">Valider les comptes</p>
                    <p className="text-sm text-gray-600">
                      Approuver les demandes de création
                      {pendingRequests && pendingRequests.length > 0 && (
                        <span className={`ml-2 px-2 py-1 bg-${currentRole}-primary text-white text-xs rounded-full`}>
                          {pendingRequests.length}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Student Functions Access */}
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 mb-3">Fonctions élève</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <Link href="/menu">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center"
                data-testid="button-view-menu"
              >
                <Boxes className="w-5 h-5 mb-1" />
                <span className="text-xs">Voir menu</span>
              </Button>
            </Link>
            
            <Link href="/order">
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col items-center justify-center"
                data-testid="button-place-order"
              >
                <ClipboardList className="w-5 h-5 mb-1" />
                <span className="text-xs">Commander</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

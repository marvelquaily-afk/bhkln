import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import RoleBadge from "@/components/ui/role-badge";
import { User, Calendar, Mail, GraduationCap, LogOut, ShoppingCart } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();

  const { data: userOrders } = useQuery({
    queryKey: ["/api/orders/user"],
    enabled: !!user,
  });

  if (!user) return null;

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Mon profil" />
      
      <div className="pb-20">
        <div className="p-4 space-y-6">
          {/* Profile Header */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-student-primary rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {user.firstName} {user.lastName}
                </h2>
                <RoleBadge role={user.role} />
              </div>
            </CardContent>
          </Card>

          {/* Profile Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium">{user.email || "Non renseigné"}</p>
                </div>
              </div>
              
              {user.studentClass && (
                <div className="flex items-center space-x-3">
                  <GraduationCap className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Classe</p>
                    <p className="font-medium">{user.studentClass}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Membre depuis</p>
                  <p className="font-medium">
                    {new Date(user.createdAt!).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 flex items-center justify-center">
                  <div className={`w-3 h-3 rounded-full ${
                    user.status === 'active' ? 'bg-green-500' :
                    user.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Statut du compte</p>
                  <Badge variant={
                    user.status === 'active' ? 'default' :
                    user.status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {user.status === 'active' && 'Actif'}
                    {user.status === 'pending' && 'En attente'}
                    {user.status === 'suspended' && 'Suspendu'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order History */}
          {user.role === 'student' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Historique des commandes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userOrders && userOrders.length > 0 ? (
                  <div className="space-y-3">
                    {userOrders.slice(0, 5).map((order: any) => (
                      <div key={order.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-gray-800">
                            Commande #{order.id.slice(-6)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(order.orderDate).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-student-primary">
                            {order.totalAmount}€
                          </p>
                          <Badge variant={
                            order.status === 'confirmed' ? 'default' :
                            order.status === 'pending' ? 'secondary' : 'destructive'
                          } className="text-xs">
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-4">
                    Aucune commande passée
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Card>
            <CardContent className="p-4">
              <Button
                onClick={handleLogout}
                variant="destructive"
                className="w-full"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Se déconnecter
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

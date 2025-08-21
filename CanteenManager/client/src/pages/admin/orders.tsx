import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { ClipboardList, User, Clock, Euro } from "lucide-react";

export default function Orders() {
  const { user } = useAuth();

  const { data: todayOrders, isLoading } = useQuery({
    queryKey: ["/api/orders/today"],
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
  const totalRevenue = todayOrders?.reduce((sum: number, order: any) => 
    sum + parseFloat(order.totalAmount), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Commandes du jour" />
      
      <div className="pb-20">
        {/* Summary Cards */}
        <div className="p-4 grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
                {todayOrders?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <ClipboardList className="w-4 h-4 mr-1" />
                Total commandes
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
                {totalRevenue.toFixed(2)}€
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Euro className="w-4 h-4 mr-1" />
                Chiffre d'affaires
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="p-4">
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Orders List */}
        {!isLoading && (
          <div className="p-4 space-y-4">
            {todayOrders && todayOrders.length > 0 ? (
              todayOrders.map((order: any) => (
                <Card key={order.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium text-gray-800">
                          Commande #{order.id.slice(-6)}
                        </h3>
                        <Badge variant={
                          order.status === 'confirmed' ? 'default' :
                          order.status === 'pending' ? 'secondary' : 'destructive'
                        }>
                          {order.status}
                        </Badge>
                      </div>
                      <span className={`font-semibold text-${currentRole}-primary text-lg`}>
                        {order.totalAmount}€
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-2" />
                        <span>Client: {order.userId.slice(-8)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        <span>
                          {new Date(order.orderDate).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
                        <strong>Notes:</strong> {order.notes}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-800 mb-2">
                    Aucune commande aujourd'hui
                  </h3>
                  <p className="text-gray-600">
                    Les commandes apparaîtront ici une fois passées par les élèves.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

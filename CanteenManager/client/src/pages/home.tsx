import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import RoleBadge from "@/components/ui/role-badge";
import { 
  List, 
  ShoppingCart, 
  Calendar,
  BellRing,
  Settings,
  Users,
  ClipboardList,
  UserCheck,
  Boxes,
  Edit
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  const { data: menuItems } = useQuery({
    queryKey: ["/api/menu/items"],
    enabled: !!user,
  });

  const { data: blogPosts } = useQuery({
    queryKey: ["/api/blog/posts"],
    enabled: !!user,
  });

  const { data: todayOrders } = useQuery({
    queryKey: ["/api/orders/today"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  const { data: pendingRequests } = useQuery({
    queryKey: ["/api/account-requests/pending"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  if (!user) return null;

  const roleColors = {
    student: 'student',
    admin: 'admin',
    highadmin: 'highadmin'
  } as const;

  const currentRole = roleColors[user.role as keyof typeof roleColors];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="pb-20">
        {/* Welcome Banner */}
        <div className={`bg-gradient-to-r from-${currentRole}-primary to-${currentRole}-dark text-white p-6 mx-4 mt-4 rounded-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Bonjour, {user.firstName || 'Utilisateur'} !
              </h2>
              <p className="text-sm opacity-90 mt-1">
                {user.role === 'student' && "Découvrez le menu du jour"}
                {user.role === 'admin' && "Tableau de bord administrateur"}
                {user.role === 'highadmin' && "Panneau de configuration"}
              </p>
            </div>
            <RoleBadge role={user.role} />
          </div>
        </div>

        {/* Student Interface */}
        {user.role === 'student' && (
          <div className="p-4 space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Link href="/menu">
                <Card className="cursor-pointer hover:border-student-primary hover:bg-student-light transition-colors">
                  <CardContent className="p-6 text-center">
                    <List className="w-8 h-8 text-student-primary mx-auto mb-2" />
                    <p className="font-medium text-gray-800">Voir le menu</p>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/order">
                <Card className="cursor-pointer hover:border-student-primary hover:bg-student-light transition-colors">
                  <CardContent className="p-6 text-center">
                    <ShoppingCart className="w-8 h-8 text-student-primary mx-auto mb-2" />
                    <p className="font-medium text-gray-800">Commander</p>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {/* Menu Preview */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <Calendar className="w-5 h-5 text-student-primary mr-2" />
                  Menu du jour
                </h3>
                {menuItems && menuItems.length > 0 ? (
                  <div className="space-y-2">
                    {menuItems.slice(0, 3).map((item: any) => (
                      <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                        <div>
                          <p className="font-medium text-gray-800">{item.name}</p>
                          <p className="text-sm text-gray-600">Disponible: {item.stock}</p>
                        </div>
                        <span className="text-student-primary font-semibold">{item.price}€</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">Aucun plat disponible aujourd'hui</p>
                )}
                <Link href="/menu">
                  <Button variant="outline" className="w-full mt-3" data-testid="button-view-full-menu">
                    Voir le menu complet
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Blog Preview */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <BellRing className="w-5 h-5 text-student-primary mr-2" />
                  Dernières annonces
                </h3>
                {blogPosts && blogPosts.length > 0 ? (
                  <div className="space-y-3">
                    {blogPosts.slice(0, 2).map((post: any) => (
                      <div key={post.id} className="border-l-4 border-student-primary pl-3">
                        <p className="font-medium text-gray-800">{post.title}</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{post.content}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(post.publishedAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">Aucune annonce récente</p>
                )}
                <Link href="/blog">
                  <Button variant="outline" className="w-full mt-3" data-testid="button-view-all-announcements">
                    Voir toutes les annonces
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Admin Interface */}
        {(user.role === 'admin' || user.role === 'highadmin') && (
          <div className="p-4 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className={`text-2xl font-bold text-${currentRole}-primary`}>
                    {todayOrders?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Commandes aujourd'hui</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className={`text-2xl font-bold text-${currentRole}-primary`}>
                    {pendingRequests?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Comptes en attente</div>
                </CardContent>
              </Card>
            </div>

            {/* Admin Actions */}
            <div className="space-y-3">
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
                        <p className="text-sm text-gray-600">Approuver les demandes de création</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        )}

        {/* High Admin Additional Actions */}
        {user.role === 'highadmin' && (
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
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

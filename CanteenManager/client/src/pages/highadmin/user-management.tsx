import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import RoleBadge from "@/components/ui/role-badge";
import { useAuth } from "@/hooks/useAuth";
import { Users, UserCog, ShieldCheck, Shield, User, Settings } from "lucide-react";

export default function UserManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Note: This would need a new API endpoint to list all users
  // For now, we'll show a placeholder interface
  const { data: users, isLoading } = useQuery({
    queryKey: ["/api/users"],
    enabled: false, // Disabled since endpoint doesn't exist yet
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async (data: { userId: string; role: string }) => {
      await apiRequest("PUT", `/api/users/${data.userId}/role`, { role: data.role });
    },
    onSuccess: () => {
      toast({
        title: "Rôle modifié",
        description: "Le rôle de l'utilisateur a été mis à jour",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setSelectedUser(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier le rôle",
        variant: "destructive",
      });
    },
  });

  const updateUserStatusMutation = useMutation({
    mutationFn: async (data: { userId: string; status: string }) => {
      await apiRequest("PUT", `/api/users/${data.userId}/status`, { status: data.status });
    },
    onSuccess: () => {
      toast({
        title: "Statut modifié",
        description: "Le statut de l'utilisateur a été mis à jour",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setSelectedUser(null);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier le statut",
        variant: "destructive",
      });
    },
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

  const handleRoleChange = (userId: string, newRole: string) => {
    updateUserRoleMutation.mutate({ userId, role: newRole });
  };

  const handleStatusChange = (userId: string, newStatus: string) => {
    updateUserStatusMutation.mutate({ userId, status: newStatus });
  };

  // Mock data for demonstration (in real app, this would come from API)
  const mockUsers = [
    {
      id: "1",
      firstName: "Marie",
      lastName: "Dupont",
      email: "marie.dupont@ecole.fr",
      role: "student",
      status: "active",
      studentClass: "3ème A",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      firstName: "Pierre",
      lastName: "Martin",
      email: "pierre.martin@ecole.fr",
      role: "admin",
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Gestion des utilisateurs" />
      
      <div className="pb-20">
        {/* Summary */}
        <div className="p-4 grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-student-primary mb-1">
                {mockUsers.filter(u => u.role === 'student').length}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <User className="w-4 h-4 mr-1" />
                Élèves
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-admin-primary mb-1">
                {mockUsers.filter(u => u.role === 'admin').length}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Shield className="w-4 h-4 mr-1" />
                Admins
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-highadmin-primary mb-1">
                {mockUsers.filter(u => u.role === 'highadmin').length}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 mr-1" />
                Hauts Admins
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Development Notice */}
        <div className="p-4">
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium text-yellow-800">Fonctionnalité en développement</p>
                  <p className="text-sm text-yellow-700">
                    L'API de gestion des utilisateurs sera implémentée dans une prochaine version.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mock User List */}
        <div className="p-4 space-y-4">
          <h3 className="font-semibold text-gray-800">Utilisateurs (Aperçu)</h3>
          
          {mockUsers.map((mockUser) => (
            <Card key={mockUser.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-medium text-gray-800">
                        {mockUser.firstName} {mockUser.lastName}
                      </h3>
                      <RoleBadge role={mockUser.role as any} />
                      <Badge variant={mockUser.status === 'active' ? 'default' : 'secondary'}>
                        {mockUser.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{mockUser.email}</p>
                    {mockUser.studentClass && (
                      <p className="text-sm text-gray-600">Classe: {mockUser.studentClass}</p>
                    )}
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUser(mockUser)}
                        data-testid={`button-manage-${mockUser.id}`}
                      >
                        <UserCog className="w-4 h-4 mr-1" />
                        Gérer
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Gérer l'utilisateur</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <p className="font-medium">{mockUser.firstName} {mockUser.lastName}</p>
                          <p className="text-sm text-gray-600">{mockUser.email}</p>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Rôle</label>
                          <Select 
                            defaultValue={mockUser.role}
                            onValueChange={(value) => handleRoleChange(mockUser.id, value)}
                            disabled
                          >
                            <SelectTrigger data-testid="select-user-role">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="student">Élève</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="highadmin">Haut Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Statut</label>
                          <Select 
                            defaultValue={mockUser.status}
                            onValueChange={(value) => handleStatusChange(mockUser.id, value)}
                            disabled
                          >
                            <SelectTrigger data-testid="select-user-status">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Actif</SelectItem>
                              <SelectItem value="suspended">Suspendu</SelectItem>
                              <SelectItem value="pending">En attente</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <p className="text-xs text-gray-500">
                          Note: Les modifications sont désactivées en mode aperçu
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

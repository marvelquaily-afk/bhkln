import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { UserCheck, UserX, Clock, Mail, GraduationCap } from "lucide-react";

export default function AccountValidation() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingRequests, isLoading } = useQuery({
    queryKey: ["/api/account-requests/pending"],
    enabled: !!user && (user.role === 'admin' || user.role === 'highadmin'),
  });

  const reviewRequestMutation = useMutation({
    mutationFn: async (data: { id: string; status: string }) => {
      await apiRequest("PUT", `/api/account-requests/${data.id}/review`, { status: data.status });
    },
    onSuccess: (_, variables) => {
      toast({
        title: variables.status === 'approved' ? "Compte approuvé" : "Compte rejeté",
        description: variables.status === 'approved' 
          ? "L'utilisateur peut maintenant se connecter"
          : "La demande a été rejetée",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/account-requests/pending"] });
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de traiter la demande",
        variant: "destructive",
      });
    },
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

  const handleApprove = (requestId: string) => {
    reviewRequestMutation.mutate({ id: requestId, status: 'approved' });
  };

  const handleReject = (requestId: string) => {
    reviewRequestMutation.mutate({ id: requestId, status: 'rejected' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Validation des comptes" />
      
      <div className="pb-20">
        {/* Summary */}
        <div className="p-4">
          <Card className={`border-${currentRole}-primary bg-${currentRole}-light`}>
            <CardContent className="p-4 text-center">
              <div className={`text-2xl font-bold text-${currentRole}-primary mb-1`}>
                {pendingRequests?.length || 0}
              </div>
              <div className="text-sm text-gray-600 flex items-center justify-center">
                <Clock className="w-4 h-4 mr-1" />
                Demandes en attente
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
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-8 bg-gray-200 rounded w-full"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Pending Requests */}
        {!isLoading && (
          <div className="p-4 space-y-4">
            {pendingRequests && pendingRequests.length > 0 ? (
              pendingRequests.map((request: any) => (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {request.firstName} {request.lastName}
                      </CardTitle>
                      <Badge variant="secondary">
                        {new Date(request.createdAt).toLocaleDateString('fr-FR')}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{request.email}</span>
                      </div>
                      
                      {request.studentClass && (
                        <div className="flex items-center space-x-2">
                          <GraduationCap className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">Classe: {request.studentClass}</span>
                        </div>
                      )}
                      
                      {request.reason && (
                        <div className="bg-gray-50 p-3 rounded">
                          <p className="text-sm font-medium text-gray-800 mb-1">Raison de la demande:</p>
                          <p className="text-sm text-gray-600">{request.reason}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleApprove(request.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        disabled={reviewRequestMutation.isPending}
                        data-testid={`button-approve-${request.id}`}
                      >
                        <UserCheck className="w-4 h-4 mr-2" />
                        Approuver
                      </Button>
                      <Button
                        onClick={() => handleReject(request.id)}
                        variant="destructive"
                        className="flex-1"
                        disabled={reviewRequestMutation.isPending}
                        data-testid={`button-reject-${request.id}`}
                      >
                        <UserX className="w-4 h-4 mr-2" />
                        Rejeter
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-800 mb-2">
                    Aucune demande en attente
                  </h3>
                  <p className="text-gray-600">
                    Toutes les demandes de création de compte ont été traitées.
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

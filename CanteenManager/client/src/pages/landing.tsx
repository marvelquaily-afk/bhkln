import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Utensils, Users, Shield, Clock } from "lucide-react";

export default function Landing() {
  const [showRegistration, setShowRegistration] = useState(false);
  const { toast } = useToast();

  const createAccountRequestMutation = useMutation({
    mutationFn: async (data: {
      email: string;
      firstName: string;
      lastName: string;
      studentClass?: string;
      reason?: string;
    }) => {
      await apiRequest("POST", "/api/account-requests", data);
    },
    onSuccess: () => {
      toast({
        title: "Demande envoyée",
        description: "Votre demande de création de compte a été envoyée aux administrateurs.",
      });
      setShowRegistration(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer votre demande. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const handleRegistration = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createAccountRequestMutation.mutate({
      email: formData.get("email") as string,
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      studentClass: formData.get("studentClass") as string,
      reason: formData.get("reason") as string,
    });
  };

  if (showRegistration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-student-light to-white p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-student-primary">
              Créer un compte
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegistration} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Prénom</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  required
                  data-testid="input-firstName"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Nom</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  required
                  data-testid="input-lastName"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="studentClass">Classe</Label>
                <Input
                  id="studentClass"
                  name="studentClass"
                  placeholder="Ex: 3ème A"
                  data-testid="input-studentClass"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Raison de la demande (optionnel)</Label>
                <Textarea
                  id="reason"
                  name="reason"
                  placeholder="Expliquez pourquoi vous souhaitez un compte..."
                  data-testid="textarea-reason"
                />
              </div>
              <div className="flex space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRegistration(false)}
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  Retour
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-student-primary hover:bg-student-dark"
                  disabled={createAccountRequestMutation.isPending}
                  data-testid="button-submit-request"
                >
                  {createAccountRequestMutation.isPending ? "Envoi..." : "Envoyer"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-student-light to-white">
      {/* Header */}
      <div className="text-center pt-12 pb-8">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-student-primary rounded-full flex items-center justify-center">
            <Utensils className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Cantine Scolaire
        </h1>
        <p className="text-gray-600 text-lg max-w-md mx-auto px-4">Découvre ton menu du jour, partout et tout le temps !</p>
      </div>
      {/* Features */}
      <div className="px-4 mb-12">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm">
            <Users className="w-8 h-8 text-student-primary" />
            <div>
              <h3 className="font-semibold text-gray-800">Multi-utilisateurs</h3>
              <p className="text-sm text-gray-600">Élèves, Admins et Hauts Admins</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm">
            <Clock className="w-8 h-8 text-student-primary" />
            <div>
              <h3 className="font-semibold text-gray-800">Commandes rapides</h3>
              <p className="text-sm text-gray-600">Commandez votre repas en quelques clics</p>
            </div>
          </div>
          <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm">
            <Shield className="w-8 h-8 text-student-primary" />
            <div>
              <h3 className="font-semibold text-gray-800">Sécurisé</h3>
              <p className="text-sm text-gray-600">Comptes validés par les administrateurs</p>
            </div>
          </div>
        </div>
      </div>
      {/* Action Buttons */}
      <div className="px-4 max-w-md mx-auto space-y-4">
        <Button
          onClick={() => window.location.href = "/api/login"}
          className="w-full bg-student-primary hover:bg-student-dark text-white py-3 text-lg font-medium"
          data-testid="button-login"
        >
          Se connecter
        </Button>
        <Button
          onClick={() => setShowRegistration(true)}
          variant="outline"
          className="w-full border-2 border-student-primary text-student-primary hover:bg-student-light py-3 text-lg font-medium"
          data-testid="button-register"
        >
          Créer un compte
        </Button>
      </div>
      {/* Footer */}
      <div className="text-center text-gray-500 text-sm mt-12 pb-8">
        <p>Application installable sur votre téléphone</p>
        <p>Disponible hors ligne</p>
      </div>
    </div>
  );
}

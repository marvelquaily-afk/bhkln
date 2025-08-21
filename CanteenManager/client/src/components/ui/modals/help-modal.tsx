import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, Phone, Clock } from "lucide-react";

interface HelpModalProps {
  children: React.ReactNode;
}

export default function HelpModal({ children }: HelpModalProps) {
  const [open, setOpen] = useState(false);

  const handleEmailSupport = () => {
    window.location.href = "mailto:support@cantine-scolaire.fr?subject=Support Cantine Scolaire";
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            Aide & Support
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-gray-600">
            Vous avez une question ou rencontrez un problème ? 
            Notre équipe support est là pour vous aider.
          </p>
          
          <div className="space-y-3">
            <Button
              onClick={handleEmailSupport}
              className="w-full bg-student-primary hover:bg-student-dark text-white"
              data-testid="button-email-support"
            >
              <Mail className="w-4 h-4 mr-2" />
              Envoyer un email
            </Button>
            
            <Button
              variant="outline"
              className="w-full"
              onClick={() => window.open("tel:+33123456789")}
              data-testid="button-phone-support"
            >
              <Phone className="w-4 h-4 mr-2" />
              Appeler le support
            </Button>
          </div>
          
          <Card className="bg-gray-50">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <div>
                  <p className="font-medium">Heures d'ouverture:</p>
                  <p>Lundi - Vendredi: 8h00 - 17h00</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="text-xs text-gray-500 space-y-1">
            <p><strong>Questions fréquentes:</strong></p>
            <p>• Comment passer une commande ?</p>
            <p>• Comment modifier mon profil ?</p>
            <p>• Que faire si un plat n'est plus disponible ?</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingCart, Plus, Minus } from "lucide-react";

interface OrderItem {
  menuItemId: string;
  quantity: number;
  unitPrice: string;
  name: string;
  stock: number;
}

export default function Order() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);

  const { data: menuItems, isLoading } = useQuery({
    queryKey: ["/api/menu/items"],
    enabled: !!user,
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/menu/categories"],
    enabled: !!user,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: { items: OrderItem[] }) => {
      const response = await apiRequest("POST", "/api/orders", orderData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Commande confirmée",
        description: "Votre commande a été enregistrée avec succès !",
      });
      setSelectedItems([]);
      queryClient.invalidateQueries({ queryKey: ["/api/menu/items"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur",
        description: error.message || "Impossible de créer la commande",
        variant: "destructive",
      });
    },
  });

  if (!user) return null;

  const groupedItems = menuItems?.reduce((acc: any, item: any) => {
    if (!acc[item.categoryId]) {
      acc[item.categoryId] = [];
    }
    acc[item.categoryId].push(item);
    return acc;
  }, {}) || {};

  const handleItemToggle = (item: any) => {
    const exists = selectedItems.find(selected => selected.menuItemId === item.id);
    
    if (exists) {
      setSelectedItems(prev => prev.filter(selected => selected.menuItemId !== item.id));
    } else {
      setSelectedItems(prev => [...prev, {
        menuItemId: item.id,
        quantity: 1,
        unitPrice: item.price,
        name: item.name,
        stock: item.stock,
      }]);
    }
  };

  const handleQuantityChange = (menuItemId: string, delta: number) => {
    setSelectedItems(prev => prev.map(item => {
      if (item.menuItemId === menuItemId) {
        const newQuantity = Math.max(1, Math.min(item.stock, item.quantity + delta));
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const totalPrice = selectedItems.reduce((sum, item) => {
    return sum + (parseFloat(item.unitPrice) * item.quantity);
  }, 0);

  const handleConfirmOrder = () => {
    if (selectedItems.length === 0) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins un plat",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate({ items: selectedItems });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Passer une commande" />
      
      <div className="pb-20">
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

        {/* Menu Items */}
        {!isLoading && (
          <div className="p-4 space-y-4">
            {categories && categories.length > 0 ? (
              categories.map((category: any) => {
                const categoryItems = groupedItems[category.id] || [];
                const availableItems = categoryItems.filter((item: any) => 
                  item.isAvailable && item.stock > 0
                );
                
                if (availableItems.length === 0) {
                  return null;
                }

                return (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="text-student-primary text-lg">
                        {category.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {availableItems.map((item: any) => {
                          const selectedItem = selectedItems.find(
                            selected => selected.menuItemId === item.id
                          );
                          const isSelected = !!selectedItem;

                          return (
                            <div
                              key={item.id}
                              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                                isSelected
                                  ? "border-student-primary bg-student-light"
                                  : "border-gray-200 hover:border-student-primary"
                              }`}
                              data-testid={`order-item-${item.id}`}
                            >
                              <div className="flex items-center space-x-3 flex-1">
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() => handleItemToggle(item)}
                                  data-testid={`checkbox-item-${item.id}`}
                                />
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-800">{item.name}</h4>
                                  <div className="flex items-center space-x-2 mt-1">
                                    <span className="text-sm font-semibold text-student-primary">
                                      {item.price}€
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      Disp.: {item.stock}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {isSelected && (
                                <div className="flex items-center space-x-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleQuantityChange(item.id, -1)}
                                    disabled={selectedItem?.quantity === 1}
                                    data-testid={`button-decrease-${item.id}`}
                                  >
                                    <Minus className="w-4 h-4" />
                                  </Button>
                                  <span className="w-8 text-center font-medium">
                                    {selectedItem?.quantity}
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleQuantityChange(item.id, 1)}
                                    disabled={selectedItem?.quantity >= item.stock}
                                    data-testid={`button-increase-${item.id}`}
                                  >
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-600">Aucun plat disponible pour commander</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Order Summary */}
        {selectedItems.length > 0 && (
          <div className="p-4">
            <Card className="border-student-primary">
              <CardHeader>
                <CardTitle className="text-student-primary flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Récapitulatif
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {selectedItems.map((item) => (
                    <div key={item.menuItemId} className="flex justify-between text-sm">
                      <span>{item.name} x{item.quantity}</span>
                      <span>{(parseFloat(item.unitPrice) * item.quantity).toFixed(2)}€</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-student-primary pt-2 mb-4">
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span className="text-student-primary">{totalPrice.toFixed(2)}€</span>
                  </div>
                </div>
                <Button
                  onClick={handleConfirmOrder}
                  className="w-full bg-student-primary hover:bg-student-dark"
                  disabled={createOrderMutation.isPending}
                  data-testid="button-confirm-order"
                >
                  {createOrderMutation.isPending ? "Confirmation..." : "Confirmer la commande"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

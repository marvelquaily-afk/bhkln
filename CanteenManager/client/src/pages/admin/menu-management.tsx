import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Edit, Trash2, Package } from "lucide-react";

export default function MenuManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ["/api/menu/categories"],
    enabled: !!user,
  });

  const { data: menuItems } = useQuery({
    queryKey: ["/api/menu/items"],
    enabled: !!user,
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; sortOrder?: number }) => {
      await apiRequest("POST", "/api/menu/categories", data);
    },
    onSuccess: () => {
      toast({ title: "Catégorie créée", description: "La nouvelle catégorie a été ajoutée." });
      queryClient.invalidateQueries({ queryKey: ["/api/menu/categories"] });
      setShowAddCategory(false);
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de créer la catégorie.", variant: "destructive" });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/menu/items", data);
    },
    onSuccess: () => {
      toast({ title: "Plat ajouté", description: "Le nouveau plat a été ajouté au menu." });
      queryClient.invalidateQueries({ queryKey: ["/api/menu/items"] });
      setShowAddItem(false);
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible d'ajouter le plat.", variant: "destructive" });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async (data: { id: string; updates: any }) => {
      await apiRequest("PUT", `/api/menu/items/${data.id}`, data.updates);
    },
    onSuccess: () => {
      toast({ title: "Plat modifié", description: "Les modifications ont été enregistrées." });
      queryClient.invalidateQueries({ queryKey: ["/api/menu/items"] });
      setEditingItem(null);
    },
    onError: () => {
      toast({ title: "Erreur", description: "Impossible de modifier le plat.", variant: "destructive" });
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
  const filteredItems = selectedCategory 
    ? menuItems?.filter((item: any) => item.categoryId === selectedCategory)
    : menuItems;

  const handleAddCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createCategoryMutation.mutate({
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      sortOrder: parseInt(formData.get("sortOrder") as string) || 0,
    });
  };

  const handleAddItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createItemMutation.mutate({
      categoryId: formData.get("categoryId") as string,
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      price: formData.get("price") as string,
      stock: parseInt(formData.get("stock") as string),
      isAvailable: true,
    });
  };

  const handleUpdateItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateItemMutation.mutate({
      id: editingItem.id,
      updates: {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: formData.get("price") as string,
        stock: parseInt(formData.get("stock") as string),
        isAvailable: formData.get("isAvailable") === "true",
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Gestion du menu" />
      
      <div className="pb-20">
        {/* Header Actions */}
        <div className="p-4 bg-white border-b">
          <div className="flex space-x-2">
            <Dialog open={showAddCategory} onOpenChange={setShowAddCategory}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  className={`border-${currentRole}-primary text-${currentRole}-primary hover:bg-${currentRole}-light`}
                  data-testid="button-add-category"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Catégorie
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter une catégorie</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nom de la catégorie</Label>
                    <Input id="name" name="name" required data-testid="input-category-name" />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" data-testid="textarea-category-description" />
                  </div>
                  <div>
                    <Label htmlFor="sortOrder">Ordre d'affichage</Label>
                    <Input 
                      id="sortOrder" 
                      name="sortOrder" 
                      type="number" 
                      defaultValue="0"
                      data-testid="input-category-order"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className={`w-full bg-${currentRole}-primary hover:bg-${currentRole}-dark`}
                    disabled={createCategoryMutation.isPending}
                    data-testid="button-save-category"
                  >
                    {createCategoryMutation.isPending ? "Création..." : "Créer"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                  className={`bg-${currentRole}-primary hover:bg-${currentRole}-dark`}
                  data-testid="button-add-item"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Plat
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un plat</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddItem} className="space-y-4">
                  <div>
                    <Label htmlFor="categoryId">Catégorie</Label>
                    <Select name="categoryId" required>
                      <SelectTrigger data-testid="select-item-category">
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((category: any) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="name">Nom du plat</Label>
                    <Input id="name" name="name" required data-testid="input-item-name" />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" data-testid="textarea-item-description" />
                  </div>
                  <div>
                    <Label htmlFor="price">Prix (€)</Label>
                    <Input 
                      id="price" 
                      name="price" 
                      type="number" 
                      step="0.01" 
                      required 
                      data-testid="input-item-price"
                    />
                  </div>
                  <div>
                    <Label htmlFor="stock">Stock initial</Label>
                    <Input 
                      id="stock" 
                      name="stock" 
                      type="number" 
                      required 
                      data-testid="input-item-stock"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className={`w-full bg-${currentRole}-primary hover:bg-${currentRole}-dark`}
                    disabled={createItemMutation.isPending}
                    data-testid="button-save-item"
                  >
                    {createItemMutation.isPending ? "Ajout..." : "Ajouter"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Category Filter */}
        {categories && categories.length > 0 && (
          <div className="p-4 bg-white border-b">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger data-testid="select-category-filter">
                <SelectValue placeholder="Toutes les catégories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes les catégories</SelectItem>
                {categories.map((category: any) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Menu Items */}
        <div className="p-4 space-y-4">
          {filteredItems && filteredItems.length > 0 ? (
            filteredItems.map((item: any) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-medium text-gray-800">{item.name}</h3>
                        <Badge variant={item.isAvailable ? "default" : "secondary"}>
                          {item.isAvailable ? "Disponible" : "Indisponible"}
                        </Badge>
                        {item.stock < 5 && (
                          <Badge variant="destructive" className="text-xs">
                            Stock faible
                          </Badge>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      )}
                      <div className="flex items-center space-x-4 text-sm">
                        <span className={`font-semibold text-${currentRole}-primary`}>
                          {item.price}€
                        </span>
                        <span className="flex items-center text-gray-600">
                          <Package className="w-4 h-4 mr-1" />
                          Stock: {item.stock}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingItem(item)}
                        data-testid={`button-edit-${item.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-600">Aucun plat trouvé</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Edit Item Dialog */}
        <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Modifier le plat</DialogTitle>
            </DialogHeader>
            {editingItem && (
              <form onSubmit={handleUpdateItem} className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Nom du plat</Label>
                  <Input 
                    id="edit-name" 
                    name="name" 
                    defaultValue={editingItem.name} 
                    required 
                    data-testid="input-edit-name"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea 
                    id="edit-description" 
                    name="description" 
                    defaultValue={editingItem.description || ""} 
                    data-testid="textarea-edit-description"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-price">Prix (€)</Label>
                  <Input 
                    id="edit-price" 
                    name="price" 
                    type="number" 
                    step="0.01" 
                    defaultValue={editingItem.price} 
                    required 
                    data-testid="input-edit-price"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-stock">Stock</Label>
                  <Input 
                    id="edit-stock" 
                    name="stock" 
                    type="number" 
                    defaultValue={editingItem.stock} 
                    required 
                    data-testid="input-edit-stock"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-available">Disponibilité</Label>
                  <Select name="isAvailable" defaultValue={editingItem.isAvailable.toString()}>
                    <SelectTrigger data-testid="select-edit-availability">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Disponible</SelectItem>
                      <SelectItem value="false">Indisponible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  type="submit" 
                  className={`w-full bg-${currentRole}-primary hover:bg-${currentRole}-dark`}
                  disabled={updateItemMutation.isPending}
                  data-testid="button-update-item"
                >
                  {updateItemMutation.isPending ? "Modification..." : "Modifier"}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <BottomNav />
    </div>
  );
}

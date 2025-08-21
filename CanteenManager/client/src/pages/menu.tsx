import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";

export default function Menu() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/menu/categories"],
    enabled: !!user,
  });

  const { data: menuItems, isLoading: itemsLoading } = useQuery({
    queryKey: ["/api/menu/items"],
    enabled: !!user,
  });

  if (!user) return null;

  const isLoading = categoriesLoading || itemsLoading;

  const groupedItems = menuItems?.reduce((acc: any, item: any) => {
    if (!acc[item.categoryId]) {
      acc[item.categoryId] = [];
    }
    acc[item.categoryId].push(item);
    return acc;
  }, {}) || {};

  const filteredCategories = selectedCategory 
    ? categories?.filter((cat: any) => cat.id === selectedCategory)
    : categories;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Menu complet" />
      
      <div className="pb-20">
        {/* Category Filter */}
        {categories && categories.length > 0 && (
          <div className="p-4 bg-white border-b">
            <div className="flex space-x-2 overflow-x-auto">
              <Badge
                variant={selectedCategory === null ? "default" : "outline"}
                className="cursor-pointer whitespace-nowrap"
                onClick={() => setSelectedCategory(null)}
                data-testid="filter-all-categories"
              >
                Toutes les catégories
              </Badge>
              {categories.map((category: any) => (
                <Badge
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  className="cursor-pointer whitespace-nowrap"
                  onClick={() => setSelectedCategory(category.id)}
                  data-testid={`filter-category-${category.id}`}
                >
                  {category.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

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

        {/* Menu Content */}
        {!isLoading && (
          <div className="p-4 space-y-4">
            {filteredCategories && filteredCategories.length > 0 ? (
              filteredCategories.map((category: any) => {
                const categoryItems = groupedItems[category.id] || [];
                
                if (categoryItems.length === 0) {
                  return null;
                }

                return (
                  <Card key={category.id}>
                    <CardHeader>
                      <CardTitle className="text-student-primary text-lg">
                        {category.name}
                      </CardTitle>
                      {category.description && (
                        <p className="text-sm text-gray-600">{category.description}</p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {categoryItems.map((item: any) => (
                          <div
                            key={item.id}
                            className={`flex justify-between items-center p-3 rounded-lg border ${
                              item.stock > 0 && item.isAvailable
                                ? "border-gray-200 hover:border-student-primary transition-colors"
                                : "border-gray-100 bg-gray-50"
                            }`}
                            data-testid={`menu-item-${item.id}`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className={`font-medium ${
                                  item.stock > 0 && item.isAvailable
                                    ? "text-gray-800"
                                    : "text-gray-400"
                                }`}>
                                  {item.name}
                                </h4>
                                {(!item.isAvailable || item.stock === 0) && (
                                  <Badge variant="destructive" className="text-xs">
                                    Indisponible
                                  </Badge>
                                )}
                              </div>
                              {item.description && (
                                <p className="text-sm text-gray-600 mt-1">
                                  {item.description}
                                </p>
                              )}
                              <p className="text-sm text-gray-500 mt-1">
                                Disponible: {item.stock}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className={`font-semibold ${
                                item.stock > 0 && item.isAvailable
                                  ? "text-student-primary"
                                  : "text-gray-400 line-through"
                              }`}>
                                {item.price}€
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-600">Aucun plat disponible pour le moment</p>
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

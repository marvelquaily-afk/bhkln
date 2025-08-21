import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { Plus, BellRing, Edit, Calendar, Eye } from "lucide-react";

export default function BlogManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddPost, setShowAddPost] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);

  const { data: blogPosts, isLoading } = useQuery({
    queryKey: ["/api/blog/posts"],
    enabled: !!user && user.role === 'highadmin',
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; isPublished: boolean }) => {
      await apiRequest("POST", "/api/blog/posts", {
        ...data,
        publishedAt: data.isPublished ? new Date().toISOString() : null,
      });
    },
    onSuccess: () => {
      toast({
        title: "Annonce créée",
        description: "Votre annonce a été publiée avec succès",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/blog/posts"] });
      setShowAddPost(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de créer l'annonce",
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

  const handleCreatePost = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createPostMutation.mutate({
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      isPublished: formData.get("isPublished") === "on",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Gestion des annonces" />
      
      <div className="pb-20">
        {/* Header Actions */}
        <div className="p-4 bg-white border-b">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">Annonces</h2>
              <p className="text-sm text-gray-600">
                {blogPosts?.length || 0} annonce{(blogPosts?.length || 0) !== 1 ? 's' : ''} publiée{(blogPosts?.length || 0) !== 1 ? 's' : ''}
              </p>
            </div>
            
            <Dialog open={showAddPost} onOpenChange={setShowAddPost}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-highadmin-primary hover:bg-highadmin-dark"
                  data-testid="button-add-post"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvelle annonce
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Créer une nouvelle annonce</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreatePost} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Titre de l'annonce</Label>
                    <Input 
                      id="title" 
                      name="title" 
                      required 
                      placeholder="Ex: Menu spécial semaine du goût"
                      data-testid="input-post-title"
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">Contenu</Label>
                    <Textarea 
                      id="content" 
                      name="content" 
                      required 
                      rows={6}
                      placeholder="Rédigez votre annonce ici..."
                      data-testid="textarea-post-content"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="isPublished" 
                      name="isPublished" 
                      defaultChecked 
                      className="rounded"
                      data-testid="checkbox-publish"
                    />
                    <Label htmlFor="isPublished" className="text-sm">
                      Publier immédiatement
                    </Label>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAddPost(false)}
                      className="flex-1"
                      data-testid="button-cancel-post"
                    >
                      Annuler
                    </Button>
                    <Button 
                      type="submit" 
                      className="flex-1 bg-highadmin-primary hover:bg-highadmin-dark"
                      disabled={createPostMutation.isPending}
                      data-testid="button-save-post"
                    >
                      {createPostMutation.isPending ? "Publication..." : "Publier"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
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
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Blog Posts */}
        {!isLoading && (
          <div className="p-4 space-y-4">
            {blogPosts && blogPosts.length > 0 ? (
              blogPosts.map((post: any) => (
                <Card key={post.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg text-gray-800 flex items-center">
                        <BellRing className="w-5 h-5 text-highadmin-primary mr-2" />
                        {post.title}
                      </CardTitle>
                      <Badge variant={post.isPublished ? "default" : "secondary"}>
                        {post.isPublished ? "Publié" : "Brouillon"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none mb-4">
                      <p className="text-gray-700 whitespace-pre-wrap line-clamp-3">
                        {post.content}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(post.publishedAt || post.createdAt).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Eye className="w-4 h-4" />
                          <span>Visible par tous</span>
                        </div>
                      </div>
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingPost(post)}
                        data-testid={`button-edit-post-${post.id}`}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Modifier
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <BellRing className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-800 mb-2">
                    Aucune annonce publiée
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Commencez par créer votre première annonce pour informer les utilisateurs.
                  </p>
                  <Button 
                    onClick={() => setShowAddPost(true)}
                    className="bg-highadmin-primary hover:bg-highadmin-dark"
                    data-testid="button-create-first-post"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Créer une annonce
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Edit Post Modal (placeholder) */}
        {editingPost && (
          <Dialog open={true} onOpenChange={() => setEditingPost(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier l'annonce</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Fonctionnalité de modification en cours de développement.
                </p>
                <Button 
                  onClick={() => setEditingPost(null)}
                  className="w-full"
                  data-testid="button-close-edit"
                >
                  Fermer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/layout/navigation";
import BottomNav from "@/components/layout/bottom-nav";
import { useAuth } from "@/hooks/useAuth";
import { BellRing, Calendar, User } from "lucide-react";

export default function Blog() {
  const { user } = useAuth();

  const { data: blogPosts, isLoading } = useQuery({
    queryKey: ["/api/blog/posts"],
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation title="Annonces" />
      
      <div className="pb-20">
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
                        <BellRing className="w-5 h-5 text-student-primary mr-2" />
                        {post.title}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs">
                        Annonce
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none mb-4">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {post.content}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 border-t border-gray-100 pt-3">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <User className="w-4 h-4" />
                          <span>Administration</span>
                        </div>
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
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <BellRing className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-medium text-gray-800 mb-2">
                    Aucune annonce
                  </h3>
                  <p className="text-gray-600">
                    Il n'y a pas d'annonces publiées pour le moment.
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

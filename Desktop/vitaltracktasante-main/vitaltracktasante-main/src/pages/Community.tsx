import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, MessageCircle, Heart, User, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

interface ForumPost {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
}

interface ForumComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

const categoryLabels: Record<string, { label: string; color: string }> = {
  general: { label: "Général", color: "bg-secondary text-secondary-foreground" },
  nutrition: { label: "Nutrition", color: "bg-health-green/10 text-health-green" },
  fitness: { label: "Fitness", color: "bg-health-blue/10 text-health-blue" },
  wellness: { label: "Bien-être", color: "bg-health-purple/10 text-health-purple" },
  motivation: { label: "Motivation", color: "bg-health-orange/10 text-health-orange" },
};

const Community = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<ForumPost | null>(null);
  const [comments, setComments] = useState<ForumComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ title: "", content: "", category: "general" });

  const fetchPosts = async () => {
    let query = supabase.from("forum_posts").select("*").order("created_at", { ascending: false });
    if (filter !== "all") query = query.eq("category", filter);
    const { data } = await query;
    setPosts((data as ForumPost[]) || []);
  };

  const fetchComments = async (postId: string) => {
    const { data } = await supabase.from("forum_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true });
    setComments((data as ForumComment[]) || []);
  };

  useEffect(() => { fetchPosts(); }, [filter]);

  useEffect(() => {
    const channel = supabase
      .channel("forum-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "forum_posts" }, () => fetchPosts())
      .on("postgres_changes", { event: "*", schema: "public", table: "forum_comments" }, () => { if (selectedPost) fetchComments(selectedPost.id); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedPost]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { error } = await supabase.from("forum_posts").insert({
      user_id: user.id, title: form.title, content: form.content, category: form.category,
    });
    if (error) {
      toast({ title: "Erreur", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Post publié !" });
      setOpen(false);
      setForm({ title: "", content: "", category: "general" });
      fetchPosts();
    }
  };

  const handleAddComment = async () => {
    if (!user || !selectedPost || !newComment.trim()) return;
    await supabase.from("forum_comments").insert({
      post_id: selectedPost.id, user_id: user.id, content: newComment,
    });
    // Update comments count
    await supabase.from("forum_posts").update({ comments_count: selectedPost.comments_count + 1 }).eq("id", selectedPost.id);
    setNewComment("");
    fetchComments(selectedPost.id);
    fetchPosts();
  };

  const handleLike = async (post: ForumPost) => {
    if (!user) return;
    const { data: existing } = await supabase.from("forum_likes").select("id").eq("post_id", post.id).eq("user_id", user.id);
    if (existing && existing.length > 0) {
      await supabase.from("forum_likes").delete().eq("post_id", post.id).eq("user_id", user.id);
      await supabase.from("forum_posts").update({ likes_count: Math.max(0, post.likes_count - 1) }).eq("id", post.id);
    } else {
      await supabase.from("forum_likes").insert({ post_id: post.id, user_id: user.id });
      await supabase.from("forum_posts").update({ likes_count: post.likes_count + 1 }).eq("id", post.id);
    }
    fetchPosts();
  };

  const openPost = (post: ForumPost) => {
    setSelectedPost(post);
    fetchComments(post.id);
  };

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <MessageCircle className="h-6 w-6 text-primary" /> Communauté
            </h1>
            <p className="text-muted-foreground mt-1">Échangez avec les autres membres</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Publier</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Nouveau post</DialogTitle></DialogHeader>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="space-y-2">
                  <Label>Titre</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Votre sujet..." />
                </div>
                <div className="space-y-2">
                  <Label>Catégorie</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contenu</Label>
                  <Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required rows={4} placeholder="Partagez vos pensées..." />
                </div>
                <Button type="submit" className="w-full">Publier</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>Tous</Button>
          {Object.entries(categoryLabels).map(([k, v]) => (
            <Button key={k} size="sm" variant={filter === k ? "default" : "outline"} onClick={() => setFilter(k)}>{v.label}</Button>
          ))}
        </div>

        {/* Post Detail View */}
        {selectedPost ? (
          <div className="space-y-4">
            <Button variant="ghost" size="sm" onClick={() => setSelectedPost(null)}>← Retour</Button>
            <Card className="border-border/40">
              <CardContent className="p-5">
                <Badge className={categoryLabels[selectedPost.category]?.color || "bg-secondary"}>{categoryLabels[selectedPost.category]?.label || selectedPost.category}</Badge>
                <h2 className="text-xl font-bold text-foreground mt-2">{selectedPost.title}</h2>
                <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {formatDistanceToNow(new Date(selectedPost.created_at), { locale: fr, addSuffix: true })}
                </p>
                <p className="text-foreground mt-3 whitespace-pre-wrap">{selectedPost.content}</p>
                <div className="flex gap-4 mt-4 pt-3 border-t border-border">
                  <button onClick={() => handleLike(selectedPost)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-health-pink transition-colors">
                    <Heart className="h-4 w-4" /> {selectedPost.likes_count}
                  </button>
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MessageCircle className="h-4 w-4" /> {comments.length}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Comments */}
            <div className="space-y-3">
              {comments.map((c) => (
                <Card key={c.id} className="border-border/40">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(c.created_at), { locale: fr, addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{c.content}</p>
                  </CardContent>
                </Card>
              ))}
              <div className="flex gap-2">
                <Input value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Votre commentaire..." onKeyDown={(e) => e.key === "Enter" && handleAddComment()} />
                <Button onClick={handleAddComment} disabled={!newComment.trim()}>Envoyer</Button>
              </div>
            </div>
          </div>
        ) : (
          /* Post List */
          <div className="space-y-3">
            {posts.length === 0 ? (
              <Card className="border-border/40">
                <CardContent className="p-8 text-center text-muted-foreground">
                  Aucun post pour le moment. Soyez le premier à publier !
                </CardContent>
              </Card>
            ) : posts.map((post) => (
              <Card key={post.id} className="border-border/40 hover:shadow-md transition-shadow cursor-pointer" onClick={() => openPost(post)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className={categoryLabels[post.category]?.color || ""}>{categoryLabels[post.category]?.label || post.category}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(post.created_at), { locale: fr, addSuffix: true })}
                        </span>
                      </div>
                      <h3 className="font-semibold text-foreground">{post.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{post.content}</p>
                    </div>
                  </div>
                  <div className="flex gap-4 mt-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Heart className="h-3.5 w-3.5" /> {post.likes_count}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><MessageCircle className="h-3.5 w-3.5" /> {post.comments_count}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Community;

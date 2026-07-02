import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-store";
import { toast } from "sonner";

export const Route = createFileRoute("/ong/perfil")({
  component: OngProfile,
  head: () => ({ meta: [{ title: "Perfil da ONG · Adoção Pets" }] }),
});

function OngProfile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");

  if (!user || user.role !== "ong") {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Acesso restrito</h1>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Perfil atualizado!");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-display text-4xl font-bold">Perfil da ONG</h1>
        <p className="mt-2 text-muted-foreground">
          Mantenha as informações da sua organização atualizadas.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5 rounded-3xl bg-card p-6 shadow-card">
          <div>
            <Label htmlFor="n">Nome da ONG</Label>
            <Input
              id="n"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="e">E-mail de contato</Label>
            <Input
              id="e"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="c">Cidade</Label>
            <Input
              id="c"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="São Paulo, SP"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="b">Descrição</Label>
            <Textarea
              id="b"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 min-h-28"
              placeholder="Conte sobre sua missão..."
            />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-full">
            Salvar alterações
          </Button>
        </form>
      </div>
    </div>
  );
}

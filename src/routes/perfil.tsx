import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-store";

export const Route = createFileRoute("/perfil")({
  component: AdopterProfile,
  head: () => ({ meta: [{ title: "Meu perfil · Adoção Pets" }] }),
});

function AdopterProfile() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");

  if (!user || user.role !== "adopter") {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Acesso restrito</h1>
          <p className="mt-2 text-muted-foreground">
            Faça login como adotante para acessar seu perfil.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="font-display text-4xl font-bold">Meu perfil</h1>
        <p className="mt-2 text-muted-foreground">
          Mantenha suas informações atualizadas para facilitar o contato com as ONGs.
        </p>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="mt-8 space-y-5 rounded-3xl bg-card p-6 shadow-card"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="city">Cidade</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ex: São Paulo, SP"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="bio">Sobre você</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Conte um pouco sobre sua experiência com pets, onde mora, rotina..."
              className="mt-1.5 min-h-28"
            />
          </div>
          <Button type="submit" size="lg" disabled className="w-full rounded-full">
            Salvar alterações
          </Button>
        </form>
      </div>
    </div>
  );
}

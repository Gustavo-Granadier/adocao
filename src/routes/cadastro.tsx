import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, type Role } from "@/lib/auth-store";

export const Route = createFileRoute("/cadastro")({
  component: RegisterPage,
  head: () => ({ meta: [{ title: "Cadastro · Adoção Pets" }] }),
});

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("adopter");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    register(name, email, password, role);
    toast.success("Cadastro realizado!");
    navigate({ to: role === "ong" ? "/ong" : "/pets" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto flex max-w-md flex-col px-6 py-16">
        <h1 className="font-display text-4xl font-bold">Criar conta</h1>
        <p className="mt-2 text-muted-foreground">
          Cadastre-se como adotante ou use o perfil de ONG para representar uma ONG ou protetor.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-full bg-secondary/60 p-1">
          {(["adopter", "ong"] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                role === r ? "bg-card shadow-card" : "text-muted-foreground"
              }`}
            >
              {r === "adopter" ? "Sou adotante" : "Sou ONG ou Protetor"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <Label htmlFor="name">{role === "ong" ? "Nome da ONG ou protetor" : "Seu nome"}</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
              required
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
              required
            />
          </div>
          <div>
            <Label htmlFor="pwd">Senha</Label>
            <Input
              id="pwd"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
              required
            />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-full">
            {role === "ong" ? "Criar acesso ONG/protetor" : "Criar conta"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}

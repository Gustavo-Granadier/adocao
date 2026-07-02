import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardCheck,
  Heart,
  Home,
  MessageCircle,
  PawPrint,
  Search,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { usePets } from "@/lib/pet-store";
import heroImg from "@/assets/hero-pets.jpg";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Adoção Pets - Encontre seu novo melhor amigo" },
      {
        name: "description",
        content:
          "Conheça pets disponíveis para adoção e encontre ONGs ou protetores que ajudam cães e gatos a chegarem a um novo lar.",
      },
    ],
  }),
});

const steps = [
  {
    title: "Explore os pets",
    description:
      "Veja cães e gatos disponíveis e filtre por espécie, porte, cidade e outros detalhes.",
    icon: Search,
  },
  {
    title: "Escolha um perfil",
    description:
      "Abra a ficha do pet para conhecer sua história, cuidados e organização responsável.",
    icon: ClipboardCheck,
  },
  {
    title: "Envie seu contato",
    description: "Faça login como adotante e envie uma solicitação para iniciar a conversa.",
    icon: MessageCircle,
  },
  {
    title: "Combine a adoção",
    description: "A ONG ou protetor acompanha o pedido e orienta os próximos passos com segurança.",
    icon: Home,
  },
];

function Index() {
  const pets = usePets("public");
  const availablePets = pets.filter((p) => p.status === "Disponível");
  const dogs = availablePets.filter((p) => p.species === "Cão");
  const cats = availablePets.filter((p) => p.species === "Gato");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-gradient-hero">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:grid-cols-[1fr_0.92fr] md:py-16">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-primary shadow-card">
                <PawPrint className="h-4 w-4" />
                Adoção responsável, do primeiro clique ao novo lar
              </div>
              <div className="space-y-4">
                <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">
                  Encontre um pet pronto para fazer parte da sua família.
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground">
                  Conheça cães e gatos acolhidos por ONGs e protetores, envie uma solicitação de
                  contato e acompanhe o caminho até a adoção.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-8 text-base shadow-soft">
                  <Link to="/pets">
                    Ver pets disponíveis <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                  <Link to="/cadastro">Sou ONG ou Protetor</Link>
                </Button>
              </div>

              <div className="grid gap-3 pt-2 text-sm text-muted-foreground sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <PawPrint className="h-4 w-4 text-primary" />
                  <span>
                    <strong className="text-foreground">{availablePets.length}</strong> pets
                    disponíveis
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <PawPrint className="h-4 w-4 text-primary" />
                  <span>
                    <strong className="text-foreground">{dogs.length}</strong> cães
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-primary" />
                  <span>
                    <strong className="text-foreground">{cats.length}</strong> gatos
                  </span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-background/40 blur-2xl" />
              <img
                src={heroImg}
                alt="Cachorro e gatinho juntos aguardando adoção"
                width={1536}
                height={1152}
                className="relative aspect-[4/3] w-full rounded-3xl object-cover shadow-soft"
              />
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-background py-14">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl font-bold tracking-tight">Como funciona</h2>
              <p className="text-muted-foreground">
                O processo conecta adotantes a ONGs e protetores de forma simples, com cada etapa
                organizada dentro do app.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.title}
                    className="rounded-3xl border border-border/70 bg-card p-5 shadow-card"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-card py-12">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Alguns pets que esperam por você
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Abra a listagem para ver filtros, detalhes e solicitar contato.
                </p>
              </div>
              <Button asChild variant="ghost" size="sm" className="w-fit rounded-full">
                <Link to="/pets">
                  Ver todos <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {availablePets.map((p) => (
                <Link
                  key={p.id}
                  to="/pets"
                  className="group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition-colors hover:bg-secondary/50"
                >
                  <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-border">
                    <img
                      src={p.image}
                      alt={`${p.name}, pet disponível para adoção`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <span className="text-sm font-medium">{p.name}</span>
                  <span className="text-xs text-muted-foreground">Ver perfil</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-gradient-soft py-14">
          <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-[1fr_auto] md:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight">
                ONG ou protetor? Publique pets e acompanhe solicitações.
              </h2>
              <p className="mt-3 text-muted-foreground">
                Use o acesso de ONG para gerenciar animais cadastrados, receber contatos de
                adotantes e manter seu perfil organizado.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-8 shadow-soft">
                <Link to="/cadastro">Cadastrar ONG ou Protetor</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                <Link to="/login">Entrar no painel</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto max-w-7xl px-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Adoção Pets · Feito com amor por quem ama pets.
        </div>
      </footer>
    </div>
  );
}

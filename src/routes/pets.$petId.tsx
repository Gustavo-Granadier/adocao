import {
  createFileRoute,
  Link,
  Outlet,
  useChildMatches,
  useNavigate,
} from "@tanstack/react-router";
import { ArrowLeft, Calendar, Heart, PawPrint, Ruler, UserRound } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { StateFlow } from "@/components/state-flow";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-store";
import { usePublicPet } from "@/lib/pet-store";
import { petStatusMeta } from "@/lib/status";

export const Route = createFileRoute("/pets/$petId")({
  component: PetDetail,
});

function PetDetail() {
  const { petId } = Route.useParams();
  const childMatches = useChildMatches();
  const pet = usePublicPet(petId);
  const { requests, user } = useAuth();
  const navigate = useNavigate();

  if (childMatches.length > 0) {
    return <Outlet />;
  }

  if (!pet) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <h1 className="font-display text-3xl font-bold">Pet não encontrado</h1>
          <p className="mt-2 text-muted-foreground">
            O cadastro pode ter sido atualizado ou o link informado não existe.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/pets">Ver todos</Link>
          </Button>
        </div>
      </div>
    );
  }

  const canRequest = pet.status === "Disponível";

  const handleAdopt = () => {
    if (!canRequest) {
      toast.info("Este pet não está disponível para novas solicitações.");
      return;
    }
    if (!user) {
      toast.info("Faça login como adotante para solicitar adoção.");
      navigate({ to: "/login" });
      return;
    }
    if (user.role !== "adopter") {
      toast.error("Apenas adotantes podem solicitar adoção.");
      return;
    }
    const hasActiveRequest = requests.some(
      (item) => item.petId === pet.id && !item.cancelled && item.status !== "Reprovado",
    );
    if (hasActiveRequest) {
      toast.info("Já existe uma solicitação ativa para este pet.");
      navigate({ to: "/minhas-solicitacoes" });
      return;
    }
    navigate({ to: "/pets/$petId/solicitar", params: { petId: pet.id } });
  };

  const attributes = [
    { label: "Espécie", value: pet.species, icon: PawPrint },
    { label: "Raça", value: pet.breed, icon: PawPrint },
    { label: "Porte", value: pet.size, icon: Ruler },
    { label: "Idade", value: pet.age, icon: Calendar },
    { label: "Sexo", value: pet.gender, icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link
          to="/pets"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>

        <div className="mt-6 grid items-start gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]">
          <div className="md:sticky md:top-24">
            <div className="overflow-hidden rounded-3xl shadow-card">
              <img
                src={pet.image}
                alt={pet.name}
                width={768}
                height={768}
                className="aspect-square w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge kind="pet" status={pet.status} />
              <span className="text-sm font-medium text-primary">
                {pet.species} · {pet.breed}
              </span>
            </div>

            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">
              {pet.name}
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {petStatusMeta[pet.status].summary}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {attributes.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="rounded-2xl bg-secondary/50 p-4">
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </p>
                    <p className="mt-1 font-medium">{item.value}</p>
                  </div>
                );
              })}
            </div>

            <section className="mt-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold">Sobre {pet.name}</h2>
              <p className="leading-relaxed text-foreground/80">{pet.bio}</p>
            </section>

            <StateFlow entity="pet" current={pet.status} className="mt-6" />

            <Button
              onClick={handleAdopt}
              size="lg"
              disabled={!canRequest}
              className="mt-8 rounded-full shadow-soft"
            >
              <Heart className="mr-2 h-4 w-4 fill-current" />
              {canRequest ? `Quero adotar ${pet.name}` : "Solicitação indisponível"}
            </Button>

            {!canRequest && (
              <p className="mt-3 text-sm text-muted-foreground">
                Apenas pets com status Disponível podem receber nova solicitação de adoção.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

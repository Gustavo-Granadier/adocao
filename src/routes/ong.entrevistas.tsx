import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, Clock3, Eye, Video } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { useAuth, type InterviewStatus, type InterviewType } from "@/lib/auth-store";
import { usePets } from "@/lib/pet-store";
import { interviewStatusOptions } from "@/lib/status";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ong/entrevistas")({
  component: OngInterviews,
  head: () => ({ meta: [{ title: "Entrevistas · Adoção Pets" }] }),
});

const ALL = "Todas" as const;

function OngInterviews() {
  const { cancelInterview, requests, user } = useAuth();
  const pets = usePets("all");
  const [filter, setFilter] = useState<InterviewStatus | typeof ALL>(ALL);

  const interviews = useMemo(
    () =>
      requests
        .filter((request) => request.interview && !request.cancelled)
        .map((request) => ({
          request,
          interview: request.interview!,
          pet: pets.find((item) => item.id === request.petId),
        }))
        .sort((a, b) =>
          `${b.interview.date}${b.interview.time}`.localeCompare(
            `${a.interview.date}${a.interview.time}`,
          ),
        ),
    [pets, requests],
  );

  if (!user || user.role !== "ong") {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Acesso restrito</h1>
          <p className="mt-2 text-muted-foreground">
            Entre como ONG ou Protetor para gerenciar entrevistas.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  const filtered =
    filter === ALL ? interviews : interviews.filter((item) => item.interview.status === filter);

  const countByStatus = (status: InterviewStatus) =>
    interviews.filter((item) => item.interview.status === status).length;

  const handleCancel = (requestId: string) => {
    const updated = cancelInterview(requestId);
    if (!updated) {
      toast.error("Não foi possível cancelar a entrevista.");
      return;
    }
    toast.success("Entrevista cancelada. Solicitação voltou para análise.");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold">Entrevistas</h1>
            <p className="mt-2 text-muted-foreground">
              Agende, remarque, cancele e registre o parecer das entrevistas e visitas.
            </p>
          </div>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/ong">Voltar ao painel</Link>
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <FilterChip active={filter === ALL} onClick={() => setFilter(ALL)}>
            Todas ({interviews.length})
          </FilterChip>
          {interviewStatusOptions.map((status) => (
            <FilterChip key={status} active={filter === status} onClick={() => setFilter(status)}>
              {status} ({countByStatus(status)})
            </FilterChip>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-gradient-soft p-12 text-center">
            <CalendarCheck className="mx-auto h-10 w-10 text-primary" />
            <p className="mt-3 font-medium">Nenhuma entrevista neste filtro.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              As entrevistas agendadas nas solicitações aparecem aqui.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {filtered.map(({ interview, pet, request }) => (
              <article key={request.id} className="rounded-3xl bg-card p-5 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-lg font-semibold">{pet?.name ?? "Pet"}</p>
                    <p className="text-sm text-muted-foreground">
                      {request.adopterName}
                      {pet ? ` · ${pet.species} · ${pet.breed}` : ""}
                    </p>
                  </div>
                  <StatusBadge kind="interview" status={interview.status} />
                </div>

                <div className="mt-4 grid gap-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-primary" />
                    {formatInterviewDateTime(interview.date, interview.time)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Video className="h-4 w-4 text-primary" />
                    {interviewTypeLabel(interview.type)}
                  </p>
                </div>

                {interview.result && (
                  <p className="mt-3 rounded-xl bg-secondary/40 px-4 py-2 text-sm">
                    <span className="font-medium">Resultado:</span>{" "}
                    {interview.result === "aprovado" ? "Aprovado" : "Reprovado"}
                    {interview.parecer ? ` — ${interview.parecer}` : ""}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  {request.status === "EmEntrevista" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="rounded-full text-destructive hover:text-destructive"
                      onClick={() => handleCancel(request.id)}
                    >
                      Cancelar
                    </Button>
                  )}
                  <Button asChild size="sm" className="rounded-full">
                    <Link to="/ong/solicitacoes/$requestId" params={{ requestId: request.id }}>
                      <Eye className="mr-1.5 h-3.5 w-3.5" />
                      {request.status === "EmEntrevista" ? "Remarcar / parecer" : "Abrir"}
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border bg-background text-muted-foreground hover:bg-secondary/50",
      )}
    >
      {children}
    </button>
  );
}

function formatInterviewDateTime(date: string, time: string) {
  const value = new Date(`${date}T${time}`);
  if (Number.isNaN(value.getTime())) return `${date} às ${time}`;

  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(value);
}

function interviewTypeLabel(type: InterviewType) {
  if (type === "online") return "Online";
  if (type === "visita") return "Visita domiciliar";
  return "Presencial";
}

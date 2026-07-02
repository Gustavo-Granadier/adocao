import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck, Check, PawPrint, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { StateFlow } from "@/components/state-flow";
import { StatusBadge } from "@/components/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  useAuth,
  type AdoptionRequest,
  type Interview,
  type InterviewType,
} from "@/lib/auth-store";
import { getPetById } from "@/lib/pet-store";
import { requestStatusMeta } from "@/lib/status";

export const Route = createFileRoute("/minhas-solicitacoes")({
  component: MyRequests,
  head: () => ({ meta: [{ title: "Minhas solicitações · Adoção Pets" }] }),
});

const isEditable = (request: AdoptionRequest) =>
  !request.cancelled && (request.status === "Pendente" || request.status === "Em Análise");
const isCancelable = (request: AdoptionRequest) =>
  !request.cancelled &&
  (request.status === "Pendente" ||
    request.status === "Em Análise" ||
    request.status === "EmEntrevista");

function MyRequests() {
  const { cancelRequest, confirmInterview, declineInterview, user, requests } = useAuth();

  if (!user || user.role !== "adopter") {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Acesso restrito</h1>
          <p className="mt-2 text-muted-foreground">
            Faça login como adotante para ver suas solicitações.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Protótipo com dados compartilhados: mostra todas as solicitações.
  const mine = requests;

  const handleConfirmInterview = (requestId: string) => {
    if (!confirmInterview(requestId)) {
      toast.error("Não foi possível confirmar a entrevista.");
      return;
    }
    toast.success("Entrevista confirmada.");
  };

  const handleDeclineInterview = (requestId: string) => {
    if (!declineInterview(requestId)) {
      toast.error("Não foi possível registrar a recusa.");
      return;
    }
    toast.success("Pedido de remarcação enviado à ONG.");
  };

  const handleCancelRequest = (requestId: string) => {
    if (!cancelRequest(requestId)) {
      toast.error("Não foi possível cancelar a solicitação.");
      return;
    }
    toast.success("Solicitação cancelada.");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-display text-4xl font-bold">Minhas solicitações</h1>
        <p className="mt-2 text-muted-foreground">
          Acompanhe o status, o andamento e as entrevistas dos pedidos enviados.
        </p>

        {mine.length === 0 ? (
          <div className="mt-12 rounded-3xl bg-gradient-soft p-12 text-center">
            <p className="text-muted-foreground">Você ainda não fez nenhuma solicitação.</p>
            <Button asChild className="mt-6 rounded-full">
              <Link to="/pets">Encontrar um pet</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {mine.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                onConfirmInterview={() => handleConfirmInterview(request.id)}
                onDeclineInterview={() => handleDeclineInterview(request.id)}
                onCancelRequest={() => handleCancelRequest(request.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RequestCard({
  onCancelRequest,
  onConfirmInterview,
  onDeclineInterview,
  request,
}: {
  onCancelRequest: () => void;
  onConfirmInterview: () => void;
  onDeclineInterview: () => void;
  request: AdoptionRequest;
}) {
  const pet = getPetById(request.petId);
  const meta = requestStatusMeta[request.status];
  const interviewOpen = request.interview?.status === "Aguardando confirmação";

  return (
    <article className="rounded-3xl bg-card p-5 shadow-card">
      <div className="grid gap-5 lg:grid-cols-[160px_1fr]">
        <div>
          <img
            src={pet?.image}
            alt={pet?.name ?? "Pet"}
            width={160}
            height={160}
            className="aspect-square w-full rounded-2xl object-cover"
          />
          <Button asChild variant="outline" className="mt-3 w-full rounded-full">
            <Link to="/pets/$petId" params={{ petId: request.petId }}>
              Ver pet
            </Link>
          </Button>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-bold">{pet?.name ?? "Pet"}</h2>
            {request.cancelled ? (
              <span className="rounded-full border border-muted bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
                Cancelada
              </span>
            ) : (
              <StatusBadge kind="request" status={request.status} />
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {request.cancelled ? "Você cancelou esta solicitação." : meta.summary}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PawPrint className="h-4 w-4 text-primary" />
              {[pet?.species, pet?.breed, pet?.size].filter(Boolean).join(" · ")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-4 w-4 text-primary" />
              Enviada em {formatDateTime(request.createdAt)}
            </span>
          </div>

          {!request.cancelled && (
            <StateFlow entity="adoption" current={request.status} className="mt-5" />
          )}

          <section className="mt-5 rounded-2xl border border-border bg-secondary/30 px-4 py-3 text-sm">
            <h3 className="font-display text-base font-semibold">Mensagem enviada</h3>
            <p className="mt-1 leading-relaxed text-foreground/80">{request.message}</p>
          </section>

          {request.interview && (
            <InterviewPanel
              interview={request.interview}
              canRespond={Boolean(interviewOpen) && !request.cancelled}
              onConfirm={onConfirmInterview}
              onDecline={onDeclineInterview}
            />
          )}

          {(isEditable(request) || isCancelable(request)) && (
            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border/60 pt-4">
              {isEditable(request) && (
                <Button asChild variant="outline" className="rounded-full">
                  <Link
                    to="/pets/$petId/solicitar"
                    params={{ petId: request.petId }}
                    search={{ edit: request.id }}
                  >
                    <Pencil className="mr-1.5 h-3.5 w-3.5" /> Editar
                  </Link>
                </Button>
              )}
              {isCancelable(request) && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      className="rounded-full text-destructive hover:text-destructive"
                    >
                      <X className="mr-1.5 h-3.5 w-3.5" /> Cancelar solicitação
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancelar solicitação?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta ação encerra o pedido de adoção de {pet?.name ?? "este pet"}. A ONG
                        será notificada e o pet continua disponível para outros adotantes.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Voltar</AlertDialogCancel>
                      <AlertDialogAction onClick={onCancelRequest}>
                        Cancelar solicitação
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function InterviewPanel({
  canRespond,
  interview,
  onConfirm,
  onDecline,
}: {
  canRespond: boolean;
  interview: Interview;
  onConfirm: () => void;
  onDecline: () => void;
}) {
  return (
    <section className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold">Entrevista</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatInterviewDateTime(interview.date, interview.time)} ·{" "}
            {interviewTypeLabel(interview.type)}
          </p>
        </div>
        <StatusBadge kind="interview" status={interview.status} />
      </div>

      {interview.parecer && (
        <p className="mt-3 rounded-xl bg-background/70 px-4 py-3 text-sm leading-relaxed">
          <span className="font-medium">Parecer:</span> {interview.parecer}
        </p>
      )}

      {canRespond && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={onConfirm} className="rounded-full">
            <Check className="mr-2 h-4 w-4" />
            Confirmar presença
          </Button>
          <Button onClick={onDecline} variant="outline" className="rounded-full">
            <X className="mr-2 h-4 w-4" />
            Não posso, pedir remarcação
          </Button>
        </div>
      )}
    </section>
  );
}

function formatDateTime(value?: string) {
  if (!value) return "Não informado";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function formatInterviewDateTime(date: string, time: string) {
  return formatDateTime(`${date}T${time}`);
}

function interviewTypeLabel(type: InterviewType) {
  if (type === "online") return "Online";
  if (type === "visita") return "Visita domiciliar";
  return "Presencial";
}

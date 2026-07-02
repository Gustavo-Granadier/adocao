import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  FileText,
  HeartHandshake,
  Send,
  UserRound,
  XCircle,
} from "lucide-react";
import type React from "react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { StateFlow } from "@/components/state-flow";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  useAuth,
  type AdoptionRequestDecision,
  type InterviewResult,
  type InterviewType,
} from "@/lib/auth-store";
import { usePets } from "@/lib/pet-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ong/solicitacoes/$requestId")({
  component: RequestAnalysisPage,
  head: () => ({
    meta: [{ title: "Analisar solicitação · Adoção Pets" }],
  }),
});

const decisionSchema = z
  .object({
    decision: z.enum(["approve", "reject", "interview"]),
    interviewDate: z.string().trim().optional(),
    interviewTime: z.string().trim().optional(),
    interviewType: z.enum(["online", "presencial", "visita"]).optional(),
  })
  .superRefine((values, ctx) => {
    if (values.decision === "interview") {
      if (!values.interviewDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Informe a data da entrevista.",
          path: ["interviewDate"],
        });
      }
      if (!values.interviewTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Informe o horário da entrevista.",
          path: ["interviewTime"],
        });
      }
      if (!values.interviewType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Escolha o tipo de entrevista.",
          path: ["interviewType"],
        });
      }
    }
  });

type DecisionFormValues = z.infer<typeof decisionSchema>;

const resultSchema = z.object({
  result: z.enum(["aprovado", "reprovado"], {
    required_error: "Escolha o resultado da entrevista.",
  }),
  parecer: z.string().trim().max(600, "Use até 600 caracteres.").optional(),
});

type ResultFormValues = z.infer<typeof resultSchema>;

const decisionOptions: Array<{
  value: AdoptionRequestDecision;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "approve",
    title: "Aprovar",
    description: "Marca a solicitação como Aprovado e reserva o animal.",
    icon: CheckCircle2,
  },
  {
    value: "interview",
    title: "Solicitar entrevista",
    description: "Avança para Em entrevista.",
    icon: CalendarCheck,
  },
  {
    value: "reject",
    title: "Recusar",
    description: "Encerra a solicitação como Reprovado.",
    icon: XCircle,
  },
];

function RequestAnalysisPage() {
  const { requestId } = Route.useParams();
  const {
    cancelInterview,
    concludeAdoption,
    finishInterview,
    requests,
    scheduleInterview,
    startAnalysis,
    updateRequestDecision,
    user,
  } = useAuth();
  const pets = usePets("all");
  const navigate = useNavigate();
  const request = requests.find((item) => item.id === requestId);
  const pet = request ? pets.find((item) => item.id === request.petId) : undefined;
  const decision = request ? decisionFromStatus(request.status) : "interview";
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
    setValue,
    watch,
  } = useForm<DecisionFormValues>({
    resolver: zodResolver(decisionSchema),
    defaultValues: {
      decision,
      interviewDate: request?.interview?.date ?? "",
      interviewTime: request?.interview?.time ?? "",
      interviewType: request?.interview?.type ?? "online",
    },
    mode: "onTouched",
  });
  const {
    formState: { errors: resultErrors, isSubmitting: isSubmittingResult },
    handleSubmit: handleSubmitResult,
    register: registerResult,
    reset: resetResult,
    setValue: setResultValue,
    watch: watchResult,
  } = useForm<ResultFormValues>({
    resolver: zodResolver(resultSchema),
    defaultValues: {
      result: request?.interview?.result,
      parecer: request?.interview?.parecer ?? "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (!request) return;

    reset({
      decision: decisionFromStatus(request.status),
      interviewDate: request.interview?.date ?? "",
      interviewTime: request.interview?.time ?? "",
      interviewType: request.interview?.type ?? "online",
    });
    resetResult({
      result: request.interview?.result,
      parecer: request.interview?.parecer ?? "",
    });
  }, [request, reset, resetResult]);

  // Evento "analisar": abrir uma solicitação Pendente a move para Em Análise.
  useEffect(() => {
    if (request?.status === "Pendente") {
      startAnalysis(request.id);
    }
  }, [request?.id, request?.status, startAnalysis]);

  if (!user || user.role !== "ong") {
    return (
      <PageState
        title="Acesso restrito"
        description="Entre como ONG ou Protetor para analisar solicitações."
        action={<Link to="/login">Entrar</Link>}
      />
    );
  }

  if (!request) {
    return (
      <PageState
        title="Solicitação não encontrada"
        description="O pedido pode ter sido removido ou o link informado não existe."
        action={<Link to="/ong">Voltar ao painel</Link>}
      />
    );
  }

  const submit = (values: DecisionFormValues) => {
    if (values.decision === "interview") {
      const scheduled = scheduleInterview(request.id, {
        date: values.interviewDate ?? "",
        time: values.interviewTime ?? "",
        type: values.interviewType ?? "online",
      });

      if (!scheduled) {
        toast.error("Não foi possível agendar a entrevista.");
        return;
      }

      toast.success(
        request.interview
          ? "Entrevista remarcada para confirmação do adotante."
          : "Entrevista agendada para confirmação do adotante.",
      );
      return;
    }

    const updated = updateRequestDecision(request.id, values.decision);

    if (!updated) {
      toast.error("Não foi possível atualizar a solicitação.");
      return;
    }

    toast.success(`Solicitação atualizada para ${updated.status}.`);
    navigate({ to: "/ong" });
  };

  const submitResult = (values: ResultFormValues) => {
    const updated = finishInterview(request.id, values);

    if (!updated) {
      toast.error("Não foi possível registrar o resultado.");
      return;
    }

    toast.success(
      values.result === "aprovado"
        ? "Entrevista aprovada e solicitação atualizada."
        : "Entrevista reprovada e solicitação recusada.",
    );
    navigate({ to: "/ong" });
  };

  const handleCancelInterview = () => {
    if (!cancelInterview(request.id)) {
      toast.error("Não foi possível cancelar a entrevista.");
      return;
    }
    toast.success("Entrevista cancelada. Solicitação voltou para análise.");
  };

  const handleConcludeAdoption = () => {
    if (!concludeAdoption(request.id)) {
      toast.error("Não foi possível concluir a adoção.");
      return;
    }
    toast.success("Adoção concluída. Animal marcado como Adotado.");
    navigate({ to: "/ong" });
  };

  const selectedDecision = watch("decision");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Link
          to="/ong"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar ao painel
        </Link>

        <section className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <StatusBadge kind="request" status={request.status} />
            <h1 className="mt-3 font-display text-4xl font-bold">Análise de solicitação</h1>
            <p className="mt-2 text-muted-foreground">
              Revise a solicitação de {request.adopterName} antes de definir o próximo passo.
            </p>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <div className="grid gap-3 rounded-3xl bg-card p-5 shadow-card">
              <StateFlow entity="adoption" current={request.status} />
              {pet && <StateFlow entity="pet" current={pet.status} />}
            </div>

            <section className="rounded-3xl bg-card p-5 shadow-card">
              <div className="grid gap-5 md:grid-cols-[180px_1fr]">
                <img
                  src={pet?.image}
                  alt={pet?.name ?? "Pet"}
                  width={180}
                  height={180}
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <div>
                  <SectionHeading icon={<HeartHandshake className="h-5 w-5" />} title="Animal" />
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Info label="Nome" value={pet?.name} />
                    <Info label="Espécie" value={pet?.species} />
                    <Info label="Raça" value={pet?.breed} />
                    <Info label="Porte" value={pet?.size} />
                    <Info label="Idade" value={pet?.age} />
                    <Info label="Sexo" value={pet?.gender} />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-card p-5 shadow-card">
              <SectionHeading icon={<UserRound className="h-5 w-5" />} title="Adotante" />
              <div className="mt-4">
                <Info label="Nome" value={request.adopterName} />
              </div>
            </section>

            <section className="rounded-3xl bg-card p-5 shadow-card">
              <SectionHeading icon={<FileText className="h-5 w-5" />} title="Mensagem" />
              <p className="mt-3 rounded-2xl bg-secondary/40 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                {request.message}
              </p>
            </section>
          </div>

          <aside className="h-fit rounded-3xl bg-card p-5 shadow-card lg:sticky lg:top-24">
            <SectionHeading icon={<Send className="h-5 w-5" />} title="Decisão" />
            <form onSubmit={handleSubmit(submit)} className="mt-5 space-y-5">
              <RadioGroup
                value={selectedDecision}
                onValueChange={(value) =>
                  setValue("decision", value as AdoptionRequestDecision, { shouldValidate: true })
                }
              >
                {decisionOptions.map((option) => {
                  const Icon = option.icon;

                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors",
                        selectedDecision === option.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-secondary/40",
                      )}
                    >
                      <RadioGroupItem value={option.value} className="mt-1" />
                      <span>
                        <span className="flex items-center gap-2 font-medium">
                          <Icon className="h-4 w-4 text-primary" />
                          {option.title}
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </RadioGroup>

              {selectedDecision === "interview" && (
                <div className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50 p-4">
                  <div>
                    <p className="font-display text-lg font-semibold">Agendamento</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Data, horário e tipo são obrigatórios para liberar a confirmação do adotante.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <DecisionField
                      id="interviewDate"
                      label="Data"
                      error={errors.interviewDate?.message}
                    >
                      <Input id="interviewDate" type="date" {...register("interviewDate")} />
                    </DecisionField>
                    <DecisionField
                      id="interviewTime"
                      label="Horário"
                      error={errors.interviewTime?.message}
                    >
                      <Input id="interviewTime" type="time" {...register("interviewTime")} />
                    </DecisionField>
                  </div>
                  <DecisionField
                    id="interviewType"
                    label="Tipo"
                    error={errors.interviewType?.message}
                  >
                    <select
                      id="interviewType"
                      {...register("interviewType")}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="online">Online</option>
                      <option value="presencial">Presencial</option>
                      <option value="visita">Visita domiciliar</option>
                    </select>
                  </DecisionField>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
                <Button asChild type="button" variant="ghost" className="rounded-full">
                  <Link to="/ong">Cancelar</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting} className="rounded-full shadow-soft">
                  Salvar decisão
                </Button>
              </div>
            </form>

            {request.status === "EmEntrevista" && request.interview && (
              <form
                onSubmit={handleSubmitResult(submitResult)}
                className="mt-6 space-y-5 border-t border-border pt-5"
              >
                <SectionHeading icon={<Send className="h-5 w-5" />} title="Resultado" />
                <div className="rounded-2xl bg-secondary/40 px-4 py-3 text-sm">
                  <p className="font-medium">Entrevista agendada</p>
                  <p className="mt-1 text-muted-foreground">
                    {formatInterviewDateTime(request.interview.date, request.interview.time)} ·{" "}
                    {interviewTypeLabel(request.interview.type)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge kind="interview" status={request.interview.status} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleCancelInterview}
                      className="rounded-full text-destructive hover:text-destructive"
                    >
                      Cancelar entrevista
                    </Button>
                  </div>
                </div>
                <RadioGroup
                  value={watchResult("result")}
                  onValueChange={(value) =>
                    setResultValue("result", value as InterviewResult, { shouldValidate: true })
                  }
                >
                  {[
                    { value: "aprovado", title: "Aprovar após entrevista" },
                    { value: "reprovado", title: "Reprovar após entrevista" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="flex cursor-pointer gap-3 rounded-2xl border border-border p-4 hover:bg-secondary/40"
                    >
                      <RadioGroupItem value={option.value} className="mt-1" />
                      <span className="font-medium">{option.title}</span>
                    </label>
                  ))}
                </RadioGroup>
                {resultErrors.result?.message && (
                  <p className="text-xs font-medium text-destructive">
                    {resultErrors.result.message}
                  </p>
                )}
                <DecisionField
                  id="resultParecer"
                  label="Parecer"
                  error={resultErrors.parecer?.message}
                >
                  <Textarea
                    id="resultParecer"
                    {...registerResult("parecer")}
                    className="min-h-24"
                    placeholder="Registre o parecer da entrevista."
                  />
                </DecisionField>
                <Button
                  type="submit"
                  disabled={isSubmittingResult}
                  className="w-full rounded-full shadow-soft"
                >
                  Registrar resultado
                </Button>
              </form>
            )}

            {request.status === "Aprovado" && (
              <div className="mt-6 space-y-3 border-t border-border pt-5">
                <SectionHeading icon={<CheckCircle2 className="h-5 w-5" />} title="Conclusão" />
                <p className="text-sm text-muted-foreground">
                  A adoção foi aprovada e o animal está Reservado. Conclua para marcá-lo como
                  Adotado.
                </p>
                <Button
                  type="button"
                  onClick={handleConcludeAdoption}
                  className="w-full rounded-full shadow-soft"
                >
                  Concluir adoção
                </Button>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

function PageState({
  action,
  description,
  title,
}: {
  action: React.ReactNode;
  description: string;
  title: string;
}) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        <Button asChild className="mt-6 rounded-full">
          {action}
        </Button>
      </div>
    </div>
  );
}

function SectionHeading({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-primary">{icon}</span>
      <h2 className="font-display text-xl font-bold">{title}</h2>
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-2xl bg-muted/40 px-4 py-3 text-sm">
      <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-foreground">{value || "Não informado"}</p>
    </div>
  );
}

function DecisionField({
  children,
  error,
  id,
  label,
}: {
  children: React.ReactNode;
  error?: string;
  id: string;
  label: string;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

function decisionFromStatus(status: string): AdoptionRequestDecision {
  if (status === "Aprovado") return "approve";
  if (status === "Reprovado") return "reject";
  if (status === "EmEntrevista") return "interview";
  return "interview";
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

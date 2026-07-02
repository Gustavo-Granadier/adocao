import type { AdoptionRequestStatus, InterviewStatus } from "@/lib/auth-store";
import type { PetStatus } from "@/lib/pets-data";

export type StatusKind = "pet" | "request" | "interview";
export type StatusValue = PetStatus | AdoptionRequestStatus | InterviewStatus;

type StatusMeta = {
  label: string;
  className: string;
  summary?: string;
};

// ---------------------------------------------------------------------------
// Animal — Diagrama de Estado da Classe Animal
// Disponível ⇄ EmTratamento ; Disponível → Reservado → Adotado
// ---------------------------------------------------------------------------
export const petStatusOptions = [
  "Disponível",
  "EmTratamento",
  "Reservado",
  "Adotado",
] as const satisfies readonly PetStatus[];

// Sequência principal da FSM para a visualização de estados (EmTratamento é desvio).
export const petStateOrder = [
  "Disponível",
  "Reservado",
  "Adotado",
] as const satisfies readonly PetStatus[];

// Transições permitidas (client → supplier) conforme o Diagrama de Estado.
export const petTransitions: Record<PetStatus, PetStatus[]> = {
  Disponível: ["Reservado", "EmTratamento"],
  EmTratamento: ["Disponível"],
  Reservado: ["Adotado", "Disponível"],
  Adotado: [],
};

// ---------------------------------------------------------------------------
// Adoção — Diagrama de Estado da Classe SolicitacaoAdocao
// Pendente → Em Análise → EmEntrevista → Aprovado | Reprovado
// (atalhos: Em Análise → Aprovado/Reprovado)
// ---------------------------------------------------------------------------
export const adoptionRequestStatusOptions = [
  "Pendente",
  "Em Análise",
  "EmEntrevista",
  "Aprovado",
  "Reprovado",
] as const satisfies readonly AdoptionRequestStatus[];

export const adoptionStateOrder = [
  "Pendente",
  "Em Análise",
  "EmEntrevista",
  "Aprovado",
] as const satisfies readonly AdoptionRequestStatus[];

export const adoptionTransitions: Record<AdoptionRequestStatus, AdoptionRequestStatus[]> = {
  Pendente: ["Em Análise"],
  "Em Análise": ["EmEntrevista", "Aprovado", "Reprovado"],
  EmEntrevista: ["Aprovado", "Reprovado"],
  Aprovado: [],
  Reprovado: [],
};

export const interviewStatusOptions = [
  "Aguardando confirmação",
  "Confirmada",
  "Realizada",
  "Aprovada",
  "Reprovada",
  "Cancelada",
] as const satisfies readonly InterviewStatus[];

export const petStatusMeta: Record<PetStatus, StatusMeta> = {
  Disponível: {
    label: "Disponível",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    summary: "Este pet está recebendo novas solicitações de adoção.",
  },
  EmTratamento: {
    label: "Em tratamento",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    summary: "O animal está em tratamento veterinário e temporariamente indisponível.",
  },
  Reservado: {
    label: "Reservado",
    className: "border-sky-200 bg-sky-50 text-sky-700",
    summary: "A adoção foi aprovada e o pet está reservado, aguardando a conclusão.",
  },
  Adotado: {
    label: "Adotado",
    className: "border-primary/20 bg-primary/10 text-primary",
    summary: "A adoção foi concluída. Este pet já encontrou um lar.",
  },
};

export const petStatusPluralLabels: Record<PetStatus, string> = {
  Disponível: "Disponíveis",
  EmTratamento: "Em tratamento",
  Reservado: "Reservados",
  Adotado: "Adotados",
};

export const requestStatusMeta: Record<AdoptionRequestStatus, StatusMeta> = {
  Pendente: {
    label: "Pendente",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    summary: "Solicitação enviada. Aguardando a ONG ou protetor iniciar a análise.",
  },
  "Em Análise": {
    label: "Em Análise",
    className: "border-sky-200 bg-sky-50 text-sky-700",
    summary: "A ONG ou protetor está avaliando suas informações.",
  },
  EmEntrevista: {
    label: "Em entrevista",
    className: "border-violet-200 bg-violet-50 text-violet-700",
    summary: "Há uma entrevista ou visita para combinar os próximos passos.",
  },
  Aprovado: {
    label: "Aprovado",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    summary: "Sua solicitação foi aprovada. Aguarde as orientações finais.",
  },
  Reprovado: {
    label: "Reprovado",
    className: "border-destructive/20 bg-destructive/10 text-destructive",
    summary: "A solicitação não avançou desta vez.",
  },
};

export const interviewStatusMeta: Record<InterviewStatus, StatusMeta> = {
  "Aguardando confirmação": {
    label: "Aguardando confirmação",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
  Confirmada: {
    label: "Confirmada",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Realizada: {
    label: "Realizada",
    className: "border-primary/20 bg-primary/10 text-primary",
  },
  Aprovada: {
    label: "Aprovada",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Reprovada: {
    label: "Reprovada",
    className: "border-destructive/20 bg-destructive/10 text-destructive",
  },
  Cancelada: {
    label: "Cancelada",
    className: "border-muted bg-muted text-muted-foreground",
  },
};

export const getStatusMeta = (kind: StatusKind, status: StatusValue): StatusMeta => {
  if (kind === "pet" && status in petStatusMeta) {
    return petStatusMeta[status as PetStatus];
  }

  if (kind === "request" && status in requestStatusMeta) {
    return requestStatusMeta[status as AdoptionRequestStatus];
  }

  if (kind === "interview" && status in interviewStatusMeta) {
    return interviewStatusMeta[status as InterviewStatus];
  }

  return {
    label: String(status),
    className: "border-muted bg-muted text-muted-foreground",
  };
};

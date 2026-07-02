import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getPetById, updatePetStatus } from "@/lib/pet-store";
import type { PetStatus } from "@/lib/pets-data";
import { adoptionRequestStatusOptions, interviewStatusOptions } from "@/lib/status";

export type Role = "adopter" | "ong";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

// Entidade Adocao — atributos conforme o Diagrama de Classe.
// Estados conforme o Diagrama de Estado da Classe SolicitacaoAdocao.
export type AdoptionRequestStatus =
  | "Pendente"
  | "Em Análise"
  | "EmEntrevista"
  | "Aprovado"
  | "Reprovado";
export type AdoptionRequestDecision = "approve" | "reject" | "interview";

export type InterviewType = "online" | "presencial" | "visita";
export type InterviewStatus =
  | "Aguardando confirmação"
  | "Confirmada"
  | "Realizada"
  | "Aprovada"
  | "Reprovada"
  | "Cancelada";
export type InterviewResult = "aprovado" | "reprovado";

// Entidade Entrevista — atributos conforme o Diagrama de Classe.
// dataAgendada = date + time ; tipo = type ; parecer ; resultado = result.
export type Interview = {
  id: string; // idEntrevista
  date: string; // dataAgendada (data)
  time: string; // dataAgendada (hora)
  type: InterviewType; // tipo
  parecer?: string; // parecer
  result?: InterviewResult; // resultado
  // Controle interno do ciclo de vida da entrevista (não é dado do diagrama):
  status: InterviewStatus;
  confirmedAt?: string;
  finishedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type AdoptionRequest = {
  id: string; // idSolicitacaoAdocao
  petId: string; // -> Animal
  adopterId: string; // -> Adotante
  adopterName: string; // extra de UI (nome do adotante, via associação com Adotante)
  message: string; // mensagem
  status: AdoptionRequestStatus; // status
  interview?: Interview; // -> Entrevista
  // Controle interno:
  cancelled?: boolean;
  createdAt: string; // dataSolicitacao
  updatedAt: string;
};

export type ScheduleInterviewInput = {
  date: string;
  time: string;
  type: InterviewType;
};

export type FinishInterviewInput = {
  result: InterviewResult;
  parecer?: string;
};

export type LocalNotificationType =
  | "new_request"
  | "request_status"
  | "interview_scheduled"
  | "interview_confirmed"
  | "interview_result";

export type LocalNotification = {
  id: string;
  type: LocalNotificationType;
  title: string;
  description: string;
  targetRole: Role;
  requestId?: string;
  petId?: string;
  readAt?: string;
  createdAt: string;
};

type CreateAdoptionRequestInput = {
  petId: string;
  adopterId: string;
  adopterName: string;
  message: string;
};

export type UpdateAdoptionRequestInput = {
  message: string;
};

type AuthCtx = {
  user: User | null;
  login: (email: string, password: string, role: Role) => void;
  register: (name: string, email: string, password: string, role: Role) => void;
  logout: () => void;
  requests: AdoptionRequest[];
  addRequest: (r: CreateAdoptionRequestInput) => AdoptionRequest;
  updateRequest: (requestId: string, input: UpdateAdoptionRequestInput) => AdoptionRequest | null;
  cancelRequest: (requestId: string) => AdoptionRequest | null;
  startAnalysis: (requestId: string) => AdoptionRequest | null;
  updateRequestDecision: (
    requestId: string,
    decision: AdoptionRequestDecision,
  ) => AdoptionRequest | null;
  concludeAdoption: (requestId: string) => AdoptionRequest | null;
  scheduleInterview: (requestId: string, input: ScheduleInterviewInput) => AdoptionRequest | null;
  cancelInterview: (requestId: string) => AdoptionRequest | null;
  confirmInterview: (requestId: string) => AdoptionRequest | null;
  declineInterview: (requestId: string) => AdoptionRequest | null;
  finishInterview: (requestId: string, input: FinishInterviewInput) => AdoptionRequest | null;
  notifications: LocalNotification[];
  unreadNotifications: LocalNotification[];
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);

const LS_USER = "pa_user";
const LS_REQS = "pa_requests";
const LS_NOTIFICATIONS = "pa_notifications";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object");

const optionalString = (value: unknown) => (typeof value === "string" ? value : undefined);

const petLabel = (petId: string) => getPetById(petId)?.name ?? "o pet";

// Compatibilidade com dados salvos antes do alinhamento com os diagramas.
const legacyStatusMap: Record<string, AdoptionRequestStatus> = {
  "Em análise": "Em Análise",
  "Aguardando entrevista": "EmEntrevista",
  Aprovada: "Aprovado",
  Recusada: "Reprovado",
};

const normalizeStatus = (status: unknown): AdoptionRequestStatus => {
  if (adoptionRequestStatusOptions.includes(status as AdoptionRequestStatus)) {
    return status as AdoptionRequestStatus;
  }
  if (typeof status === "string" && status in legacyStatusMap) {
    return legacyStatusMap[status];
  }
  return "Pendente";
};

const interviewTypes = ["online", "presencial", "visita"] as const;
const interviewResults = ["aprovado", "reprovado"] as const;

const normalizeInterview = (value: unknown): Interview | undefined => {
  if (!isRecord(value)) return undefined;

  const date = typeof value.date === "string" ? value.date : "";
  const time = typeof value.time === "string" ? value.time : "";
  if (!date || !time) return undefined;

  const type =
    typeof value.type === "string" && interviewTypes.includes(value.type as InterviewType)
      ? (value.type as InterviewType)
      : "presencial";
  const result =
    typeof value.result === "string" && interviewResults.includes(value.result as InterviewResult)
      ? (value.result as InterviewResult)
      : undefined;
  const status =
    typeof value.status === "string" &&
    interviewStatusOptions.includes(value.status as InterviewStatus)
      ? (value.status as InterviewStatus)
      : "Aguardando confirmação";
  const now = new Date().toISOString();

  return {
    id: typeof value.id === "string" ? value.id : crypto.randomUUID(),
    date,
    time,
    type,
    // aceita parecer novo ou os campos antigos (justification/notes).
    parecer:
      optionalString(value.parecer) ??
      optionalString(value.justification) ??
      optionalString(value.notes),
    result,
    status,
    confirmedAt: optionalString(value.confirmedAt),
    finishedAt: optionalString(value.finishedAt),
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
};

const normalizeStoredRequest = (request: unknown): AdoptionRequest | null => {
  if (!isRecord(request)) return null;
  if (typeof request.id !== "string" || typeof request.petId !== "string") return null;

  const createdAt =
    typeof request.createdAt === "string" ? request.createdAt : new Date().toISOString();

  return {
    id: request.id,
    petId: request.petId,
    adopterId: typeof request.adopterId === "string" ? request.adopterId : "",
    adopterName: typeof request.adopterName === "string" ? request.adopterName : "Adotante",
    message: typeof request.message === "string" ? request.message : "",
    status: normalizeStatus(request.status),
    interview: normalizeInterview(request.interview),
    cancelled: request.cancelled === true,
    createdAt,
    updatedAt: typeof request.updatedAt === "string" ? request.updatedAt : createdAt,
  };
};

const readStoredRequests = () => {
  const raw = localStorage.getItem(LS_REQS);
  if (!raw) return [];

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((request) => normalizeStoredRequest(request))
    .filter((request): request is AdoptionRequest => Boolean(request));
};

const notificationTypes = [
  "new_request",
  "request_status",
  "interview_scheduled",
  "interview_confirmed",
  "interview_result",
] as const satisfies readonly LocalNotificationType[];

const normalizeNotification = (notification: unknown): LocalNotification | null => {
  if (!isRecord(notification)) return null;

  const targetRole =
    notification.targetRole === "adopter" || notification.targetRole === "ong"
      ? notification.targetRole
      : undefined;

  if (
    typeof notification.id !== "string" ||
    typeof notification.title !== "string" ||
    typeof notification.description !== "string" ||
    typeof notification.createdAt !== "string" ||
    typeof notification.type !== "string" ||
    !notificationTypes.includes(notification.type as LocalNotificationType) ||
    !targetRole
  ) {
    return null;
  }

  return {
    id: notification.id,
    type: notification.type as LocalNotificationType,
    title: notification.title,
    description: notification.description,
    targetRole,
    requestId: optionalString(notification.requestId),
    petId: optionalString(notification.petId),
    readAt: optionalString(notification.readAt),
    createdAt: notification.createdAt,
  };
};

const readStoredNotifications = () => {
  const raw = localStorage.getItem(LS_NOTIFICATIONS);
  if (!raw) return [];

  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((notification) => normalizeNotification(notification))
    .filter((notification): notification is LocalNotification => Boolean(notification));
};

// Protótipo com dados compartilhados: filtra as notificações apenas pelo papel.
const notificationForUser = (notification: LocalNotification, user: User | null) => {
  if (!user) return false;
  return notification.targetRole === user.role;
};

const createNotification = (
  input: Omit<LocalNotification, "id" | "createdAt" | "readAt">,
  createdAt = new Date().toISOString(),
): LocalNotification => ({
  ...input,
  id: crypto.randomUUID(),
  createdAt,
});

const formatNotificationDateTime = (date: string, time: string) => {
  const value = new Date(`${date}T${time}`);
  if (Number.isNaN(value.getTime())) return `${date} às ${time}`;

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(value);
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<AdoptionRequest[]>([]);
  const [notifications, setNotifications] = useState<LocalNotification[]>([]);

  useEffect(() => {
    try {
      const u = localStorage.getItem(LS_USER);
      if (u) setUser(JSON.parse(u));
      setRequests(readStoredRequests());
      setNotifications(readStoredNotifications());
    } catch {
      setUser(null);
      setRequests([]);
      setNotifications([]);
    }
  }, []);

  const persistUser = (u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(LS_USER, JSON.stringify(u));
    else localStorage.removeItem(LS_USER);
  };

  const persistReqs = (r: AdoptionRequest[]) => {
    setRequests(r);
    localStorage.setItem(LS_REQS, JSON.stringify(r));
  };

  const persistNotifications = (items: LocalNotification[]) => {
    const nextItems = items.slice(0, 80);

    setNotifications(nextItems);
    localStorage.setItem(LS_NOTIFICATIONS, JSON.stringify(nextItems));
  };

  const addNotification = (notification: LocalNotification) => {
    setNotifications((current) => {
      const nextItems = [notification, ...current].slice(0, 80);

      localStorage.setItem(LS_NOTIFICATIONS, JSON.stringify(nextItems));
      return nextItems;
    });
  };

  const login: AuthCtx["login"] = (email, _password, role) => {
    persistUser({
      id: crypto.randomUUID(),
      name: email.split("@")[0],
      email,
      role,
    });
  };

  const register: AuthCtx["register"] = (name, email, _password, role) => {
    persistUser({ id: crypto.randomUUID(), name, email, role });
  };

  const logout = () => persistUser(null);

  // Adocao.registrar
  const addRequest: AuthCtx["addRequest"] = (r) => {
    const now = new Date().toISOString();
    const next: AdoptionRequest = {
      ...r,
      id: crypto.randomUUID(),
      status: "Pendente",
      createdAt: now,
      updatedAt: now,
    };
    // O Animal só sai de "Disponível" quando a adoção é aprovada.
    persistReqs([next, ...requests]);
    addNotification(
      createNotification(
        {
          type: "new_request",
          title: "Nova solicitação recebida",
          description: `${next.adopterName} enviou interesse por ${petLabel(next.petId)}.`,
          targetRole: "ong",
          requestId: next.id,
          petId: next.petId,
        },
        now,
      ),
    );

    return next;
  };

  const updateRequest: AuthCtx["updateRequest"] = (requestId, input) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || (request.status !== "Pendente" && request.status !== "Em Análise")) {
      return null;
    }

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = {
      ...request,
      message: input.message.trim(),
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "new_request",
          title: "Solicitação atualizada",
          description: `${nextRequest.adopterName} atualizou a mensagem da solicitação de ${petLabel(
            nextRequest.petId,
          )}.`,
          targetRole: "ong",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  const cancelRequest: AuthCtx["cancelRequest"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.cancelled) return null;
    if (
      request.status !== "Pendente" &&
      request.status !== "Em Análise" &&
      request.status !== "EmEntrevista"
    ) {
      return null;
    }

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = { ...request, cancelled: true, updatedAt: now };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "request_status",
          title: "Solicitação cancelada",
          description: `${nextRequest.adopterName} cancelou a solicitação de ${petLabel(
            nextRequest.petId,
          )}.`,
          targetRole: "ong",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  // Evento "analisar": abrir uma solicitação Pendente a move para Em Análise.
  const startAnalysis: AuthCtx["startAnalysis"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== "Pendente") return null;

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = { ...request, status: "Em Análise", updatedAt: now };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));

    return nextRequest;
  };

  // Adocao.aprovar / Adocao.recusar (direto, a partir de Em Análise).
  const updateRequestDecision: AuthCtx["updateRequestDecision"] = (requestId, decision) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request) return null;

    const now = new Date().toISOString();
    const statusByDecision: Record<AdoptionRequestDecision, AdoptionRequestStatus> = {
      approve: "Aprovado",
      reject: "Reprovado",
      interview: "EmEntrevista",
    };
    const petStatusByDecision: Record<AdoptionRequestDecision, PetStatus | undefined> = {
      approve: "Reservado",
      reject: "Disponível",
      interview: undefined,
    };

    const nextRequest: AdoptionRequest = {
      ...request,
      status: statusByDecision[decision],
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    const nextPetStatus = petStatusByDecision[decision];
    if (nextPetStatus) updatePetStatus(nextRequest.petId, nextPetStatus);
    addNotification(
      createNotification(
        {
          type: "request_status",
          title: `Solicitação ${nextRequest.status.toLowerCase()}`,
          description: `O pedido de adoção de ${petLabel(nextRequest.petId)} foi atualizado para ${
            nextRequest.status
          }.`,
          targetRole: "adopter",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  // Evento "concluir adoção": Animal Reservado -> Adotado.
  const concludeAdoption: AuthCtx["concludeAdoption"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== "Aprovado") return null;

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = { ...request, updatedAt: now };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    updatePetStatus(nextRequest.petId, "Adotado");
    addNotification(
      createNotification(
        {
          type: "request_status",
          title: "Adoção concluída",
          description: `A adoção de ${petLabel(nextRequest.petId)} foi concluída.`,
          targetRole: "adopter",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  // Entrevista: agendar (a partir de Em Análise) ou remarcar (já EmEntrevista).
  const scheduleInterview: AuthCtx["scheduleInterview"] = (requestId, input) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request || (request.status !== "Em Análise" && request.status !== "EmEntrevista")) {
      return null;
    }

    const isReschedule = Boolean(request.interview);
    const now = new Date().toISOString();
    const interview: Interview = {
      id: request.interview?.id ?? crypto.randomUUID(),
      date: input.date,
      time: input.time,
      type: input.type,
      parecer: undefined,
      result: undefined,
      status: "Aguardando confirmação",
      confirmedAt: undefined,
      finishedAt: undefined,
      createdAt: request.interview?.createdAt ?? now,
      updatedAt: now,
    };
    const nextRequest: AdoptionRequest = {
      ...request,
      status: "EmEntrevista",
      interview,
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "interview_scheduled",
          title: isReschedule ? "Entrevista remarcada" : "Entrevista agendada",
          description: `A entrevista sobre ${petLabel(nextRequest.petId)} foi ${
            isReschedule ? "remarcada" : "marcada"
          } para ${formatNotificationDateTime(interview.date, interview.time)}.`,
          targetRole: "adopter",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  const cancelInterview: AuthCtx["cancelInterview"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request?.interview || request.status !== "EmEntrevista") return null;

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = {
      ...request,
      status: "Em Análise",
      interview: { ...request.interview, status: "Cancelada", updatedAt: now },
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "interview_scheduled",
          title: "Entrevista cancelada",
          description: `A entrevista sobre ${petLabel(
            nextRequest.petId,
          )} foi cancelada. A solicitação voltou para análise.`,
          targetRole: "adopter",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  const confirmInterview: AuthCtx["confirmInterview"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request?.interview || request.status !== "EmEntrevista") return null;

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = {
      ...request,
      interview: { ...request.interview, status: "Confirmada", confirmedAt: now, updatedAt: now },
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "interview_confirmed",
          title: "Entrevista confirmada",
          description: `${nextRequest.adopterName} confirmou a entrevista sobre ${petLabel(
            nextRequest.petId,
          )}.`,
          targetRole: "ong",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  const declineInterview: AuthCtx["declineInterview"] = (requestId) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request?.interview || request.status !== "EmEntrevista") return null;

    const now = new Date().toISOString();
    const nextRequest: AdoptionRequest = {
      ...request,
      interview: {
        ...request.interview,
        status: "Aguardando confirmação",
        confirmedAt: undefined,
        updatedAt: now,
      },
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    addNotification(
      createNotification(
        {
          type: "interview_scheduled",
          title: "Adotante pediu remarcação",
          description: `${nextRequest.adopterName} não confirmou a entrevista de ${petLabel(
            nextRequest.petId,
          )}.`,
          targetRole: "ong",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  // Registrar parecer/resultado da entrevista -> aprova ou recusa a adoção.
  const finishInterview: AuthCtx["finishInterview"] = (requestId, input) => {
    const request = requests.find((item) => item.id === requestId);
    if (!request?.interview || request.status !== "EmEntrevista") return null;

    const now = new Date().toISOString();
    const approved = input.result === "aprovado";
    const nextRequest: AdoptionRequest = {
      ...request,
      status: approved ? "Aprovado" : "Reprovado",
      interview: {
        ...request.interview,
        status: approved ? "Aprovada" : "Reprovada",
        result: input.result,
        parecer: input.parecer?.trim() || undefined,
        finishedAt: now,
        updatedAt: now,
      },
      updatedAt: now,
    };
    persistReqs(requests.map((item) => (item.id === requestId ? nextRequest : item)));
    updatePetStatus(nextRequest.petId, approved ? "Reservado" : "Disponível");
    addNotification(
      createNotification(
        {
          type: "interview_result",
          title: approved ? "Entrevista aprovada" : "Entrevista reprovada",
          description: `O processo de ${petLabel(nextRequest.petId)} foi atualizado para ${
            nextRequest.status
          }.`,
          targetRole: "adopter",
          requestId: nextRequest.id,
          petId: nextRequest.petId,
        },
        now,
      ),
    );

    return nextRequest;
  };

  const relevantNotifications = notifications.filter((notification) =>
    notificationForUser(notification, user),
  );
  const unreadNotifications = relevantNotifications.filter((notification) => !notification.readAt);

  const markNotificationAsRead: AuthCtx["markNotificationAsRead"] = (notificationId) => {
    const now = new Date().toISOString();

    persistNotifications(
      notifications.map((notification) =>
        notification.id === notificationId && !notification.readAt
          ? { ...notification, readAt: now }
          : notification,
      ),
    );
  };

  const markAllNotificationsAsRead: AuthCtx["markAllNotificationsAsRead"] = () => {
    const now = new Date().toISOString();

    persistNotifications(
      notifications.map((notification) =>
        notificationForUser(notification, user) && !notification.readAt
          ? { ...notification, readAt: now }
          : notification,
      ),
    );
  };

  return (
    <Ctx.Provider
      value={{
        user,
        login,
        register,
        logout,
        requests,
        addRequest,
        updateRequest,
        cancelRequest,
        startAnalysis,
        updateRequestDecision,
        concludeAdoption,
        scheduleInterview,
        cancelInterview,
        confirmInterview,
        declineInterview,
        finishInterview,
        notifications: relevantNotifications,
        unreadNotifications,
        markNotificationAsRead,
        markAllNotificationsAsRead,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be inside AuthProvider");
  return v;
};

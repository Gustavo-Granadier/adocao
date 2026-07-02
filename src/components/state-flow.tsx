import { ChevronRight } from "lucide-react";
import type { AdoptionRequestStatus } from "@/lib/auth-store";
import type { PetStatus } from "@/lib/pets-data";
import {
  adoptionStateOrder,
  getStatusMeta,
  petStateOrder,
  petStatusMeta,
  requestStatusMeta,
  type StatusKind,
  type StatusValue,
} from "@/lib/status";
import { cn } from "@/lib/utils";

type StateFlowProps = {
  entity: "pet" | "adoption";
  current: PetStatus | AdoptionRequestStatus;
  className?: string;
};

type Branch = { status: string; afterIndex: number };

// Configuração por entidade: caminho principal + estados de ramo da FSM.
// `afterIndex` indica após qual passo do caminho principal o ramo ocorre.
const configByEntity = {
  pet: {
    kind: "pet" as StatusKind,
    title: "Situação do animal",
    mainOrder: petStateOrder as readonly PetStatus[],
    branches: [{ status: "EmTratamento", afterIndex: 0 }] as Branch[],
    labelOf: (status: string) => petStatusMeta[status as PetStatus]?.label ?? status,
  },
  adoption: {
    kind: "request" as StatusKind,
    title: "Andamento da solicitação",
    mainOrder: adoptionStateOrder as readonly AdoptionRequestStatus[],
    branches: [{ status: "Reprovado", afterIndex: 1 }] as Branch[],
    labelOf: (status: string) =>
      requestStatusMeta[status as AdoptionRequestStatus]?.label ?? status,
  },
} as const;

type StepState = "done" | "current" | "pending";

/**
 * Mostra a máquina de estados (Animal ou Adoção) modelada no Rational Rose,
 * destacando o estado atual. É apenas informativo — não dispara transições.
 * Quando o estado atual é um ramo (ex.: Reprovado, Em tratamento), a trilha
 * mostra os passos já percorridos e termina no estado atual destacado.
 */
export function StateFlow({ className, current, entity }: StateFlowProps) {
  const config = configByEntity[entity];
  const mainOrder = config.mainOrder as readonly string[];
  const currentIndex = mainOrder.indexOf(current);
  const activeBranch = config.branches.find((branch) => branch.status === current);

  const steps: Array<{ status: string; state: StepState }> = [];
  if (currentIndex >= 0) {
    mainOrder.forEach((status, index) =>
      steps.push({
        status,
        state: index === currentIndex ? "current" : index < currentIndex ? "done" : "pending",
      }),
    );
  } else if (activeBranch) {
    mainOrder
      .slice(0, activeBranch.afterIndex + 1)
      .forEach((status) => steps.push({ status, state: "done" }));
    steps.push({ status: current, state: "current" });
  } else {
    mainOrder.forEach((status, index) =>
      steps.push({ status, state: index === 0 ? "current" : "pending" }),
    );
  }

  return (
    <section className={cn("rounded-2xl border border-border/70 bg-muted/30 p-4", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {config.title}
      </p>

      <ol className="mt-3 flex flex-wrap items-center gap-2">
        {steps.map((step, index) => {
          const meta = getStatusMeta(config.kind, step.status as StatusValue);

          return (
            <li key={step.status} className="flex items-center gap-2">
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                  step.state === "current" && meta.className,
                  step.state === "done" && "border-primary/30 bg-primary/5 text-primary",
                  step.state === "pending" && "border-border bg-background text-muted-foreground",
                )}
                aria-current={step.state === "current" ? "step" : undefined}
              >
                {config.labelOf(step.status)}
              </span>
              {index < steps.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, FileText, HeartHandshake } from "lucide-react";
import type React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-store";
import { usePublicPet } from "@/lib/pet-store";

export const Route = createFileRoute("/pets/$petId/solicitar")({
  component: AdoptionRequestPage,
  validateSearch: (search: Record<string, unknown>) => ({
    edit: typeof search.edit === "string" ? search.edit : undefined,
  }),
  head: () => ({
    meta: [{ title: "Solicitar adoção · Adoção Pets" }],
  }),
});

const requestSchema = z.object({
  message: z.string().trim().min(20, "Conte um pouco mais sobre o motivo da adoção."),
});

type RequestFormValues = z.infer<typeof requestSchema>;

function AdoptionRequestPage() {
  const { petId } = Route.useParams();
  const { edit: editId } = Route.useSearch();
  const pet = usePublicPet(petId);
  const { addRequest, updateRequest, requests, user } = useAuth();
  const navigate = useNavigate();

  const editingRequest = editId ? requests.find((item) => item.id === editId) : undefined;
  const isEditing = Boolean(editingRequest);
  const canEdit =
    !editingRequest ||
    editingRequest.status === "Pendente" ||
    editingRequest.status === "Em Análise";

  // Protótipo compartilhado: impede mais de uma solicitação ativa para o mesmo pet.
  const existingActive =
    !isEditing && user
      ? requests.find(
          (item) => item.petId === petId && !item.cancelled && item.status !== "Reprovado",
        )
      : undefined;

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestSchema),
    defaultValues: { message: editingRequest?.message ?? "" },
    mode: "onTouched",
  });

  if (!pet) {
    return (
      <PageState
        title="Pet não encontrado"
        description="O cadastro pode ter sido atualizado ou o link informado não existe."
        action={<Link to="/pets">Ver pets disponíveis</Link>}
      />
    );
  }

  if (!user) {
    return (
      <PageState
        title="Entre para solicitar adoção"
        description="Faça login como adotante para preencher a solicitação."
        action={<Link to="/login">Entrar</Link>}
      />
    );
  }

  if (user.role !== "adopter") {
    return (
      <PageState
        title="Ação disponível para adotantes"
        description="Contas de ONG podem gerenciar pets e solicitações no painel."
        action={<Link to="/ong">Ir para o painel</Link>}
      />
    );
  }

  if (isEditing && !canEdit) {
    return (
      <PageState
        title="Edição indisponível"
        description="Só é possível editar a solicitação enquanto ela estiver Pendente ou Em Análise."
        action={<Link to="/minhas-solicitacoes">Ver minhas solicitações</Link>}
      />
    );
  }

  if (existingActive) {
    return (
      <PageState
        title="Você já tem uma solicitação para este pet"
        description="Acompanhe o andamento em Minhas solicitações."
        action={<Link to="/minhas-solicitacoes">Ver minhas solicitações</Link>}
      />
    );
  }

  if (!isEditing && pet.status !== "Disponível") {
    return (
      <PageState
        title="Solicitação indisponível"
        description="Apenas pets com status Disponível podem receber novas solicitações."
        action={
          <Link to="/pets/$petId" params={{ petId: pet.id }}>
            Ver detalhes do pet
          </Link>
        }
      />
    );
  }

  const submit = (values: RequestFormValues) => {
    if (isEditing && editingRequest) {
      updateRequest(editingRequest.id, { message: values.message.trim() });
      toast.success("Solicitação atualizada.");
      navigate({ to: "/minhas-solicitacoes" });
      return;
    }

    addRequest({
      petId: pet.id,
      adopterId: user.id,
      adopterName: user.name,
      message: values.message.trim(),
    });

    toast.success("Solicitação enviada com status Pendente.");
    navigate({ to: "/minhas-solicitacoes" });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Link
          to="/pets/$petId"
          params={{ petId: pet.id }}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar ao pet
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form
            onSubmit={handleSubmit(submit)}
            className="space-y-6 rounded-3xl bg-card p-6 shadow-card sm:p-8"
          >
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h1 className="font-display text-3xl font-bold">
                {isEditing ? "Editar solicitação" : "Solicitação de adoção"}
              </h1>
            </div>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Escreva uma mensagem para a ONG ou protetor contando por que deseja adotar {pet.name}{" "}
              e um pouco sobre sua rotina.
            </p>

            <div>
              <Label htmlFor="message">Mensagem</Label>
              <div className="mt-1.5">
                <Textarea
                  id="message"
                  {...register("message")}
                  className="min-h-40"
                  placeholder="Conte sua rotina, experiência com pets e por que deseja adotar."
                />
              </div>
              {errors.message && (
                <p className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.message.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <Button asChild type="button" variant="ghost" className="rounded-full">
                <Link to="/pets/$petId" params={{ petId: pet.id }}>
                  Cancelar
                </Link>
              </Button>
              <Button type="submit" disabled={isSubmitting} className="rounded-full shadow-soft">
                <HeartHandshake className="mr-2 h-4 w-4" />
                {isEditing ? "Salvar alterações" : "Enviar solicitação"}
              </Button>
            </div>
          </form>

          <aside className="h-fit rounded-2xl bg-card p-4 shadow-card lg:sticky lg:top-24">
            <img
              src={pet.image}
              alt={pet.name}
              width={360}
              height={260}
              className="aspect-[4/3] w-full rounded-xl object-cover"
            />
            <div className="mt-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">{pet.name}</h2>
              <StatusBadge kind="pet" status={pet.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {pet.species} · {pet.breed} · {pet.size}
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {isEditing
                ? "As alterações mantêm o status atual da solicitação."
                : "Após o envio, sua solicitação ficará como Pendente."}
            </p>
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

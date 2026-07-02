import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, HeartHandshake, Inbox, Pencil, Plus, Save, Trash2 } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-store";
import {
  defaultPetFormValues,
  petFormSchema,
  petToFormValues,
  setPetRemoved,
  updatePet,
  updatePetStatus,
  usePets,
  type PetFormValues,
} from "@/lib/pet-store";
import type { Pet, PetStatus } from "@/lib/pets-data";
import { petStatusOptions, petStatusPluralLabels } from "@/lib/status";

export const Route = createFileRoute("/ong/")({
  component: OngDashboard,
  head: () => ({ meta: [{ title: "Painel ONG ou Protetor · Adoção Pets" }] }),
});

const speciesOptions: Pet["species"][] = ["Cão", "Gato"];
const sizeOptions: Pet["size"][] = ["Pequeno", "Médio", "Grande"];
const genderOptions: Pet["gender"][] = ["Macho", "Fêmea"];

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(date));

function OngDashboard() {
  const { requests, user } = useAuth();
  const manageablePets = usePets("all");
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const petsById = useMemo(
    () => new Map(manageablePets.map((pet) => [pet.id, pet])),
    [manageablePets],
  );
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<PetFormValues>({
    resolver: zodResolver(petFormSchema),
    defaultValues: defaultPetFormValues,
  });

  if (!user || user.role !== "ong") {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Acesso restrito</h1>
          <p className="mt-2 text-muted-foreground">
            Entre como ONG ou Protetor para gerenciar adoções.
          </p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  const activePets = manageablePets.filter((pet) => !pet.removed);
  const removedPets = manageablePets.filter((pet) => pet.removed);
  const receivedRequests = requests.filter((request) => !request.cancelled);
  const pendingRequests = receivedRequests.filter(
    (request) => request.status === "Pendente" || request.status === "Em Análise",
  );
  const recentRequests = receivedRequests.slice(0, 6);
  const groupedPets = petStatusOptions.map((status) => ({
    status,
    pets: activePets.filter((pet) => pet.status === status),
  }));

  const openEdit = (pet: Pet) => {
    reset(petToFormValues(pet));
    setEditingPet(pet);
  };

  const submitEdit = (values: PetFormValues) => {
    if (!editingPet) return;

    updatePet(editingPet.id, values);
    setEditingPet(null);
    toast.success("Dados do pet atualizados.");
  };

  const changeStatus = (pet: Pet, status: PetStatus) => {
    updatePetStatus(pet.id, status);
    toast.success("Status atualizado.");
  };

  const removePet = (pet: Pet) => {
    setPetRemoved(pet.id, true);
    toast.success("Pet removido do catálogo público.");
  };

  const restorePet = (pet: Pet) => {
    setPetRemoved(pet.id, false);
    toast.success("Pet restaurado no catálogo.");
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <Badge className="rounded-full border-primary/20 bg-primary/10 text-primary">
              Área da ONG ou Protetor
            </Badge>
            <h1 className="mt-4 font-display text-4xl font-bold">Painel operacional</h1>
            <p className="mt-2 text-muted-foreground">
              Olá, {user.name}. Acompanhe animais, solicitações e próximas ações de adoção.
            </p>
          </div>
          <Button asChild className="rounded-full shadow-soft">
            <Link to="/ong/novo-pet">
              <Plus className="mr-1 h-4 w-4" /> Registrar pet
            </Link>
          </Button>
        </section>

        <section id="solicitacoes" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">Solicitações recebidas</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Analise a solicitação, aprove, recuse ou solicite entrevista.
              </p>
            </div>
            <Badge className="rounded-full border-amber-200 bg-amber-50 text-amber-700">
              {pendingRequests.length} pendentes
            </Badge>
          </div>

          {recentRequests.length === 0 ? (
            <div className="mt-5 rounded-3xl bg-card p-8 text-center shadow-card">
              <Inbox className="mx-auto h-9 w-9 text-muted-foreground" />
              <p className="mt-3 font-medium">Nenhuma solicitação recebida.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Quando um adotante enviar interesse, o resumo aparecerá aqui.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {recentRequests.map((request) => {
                const pet = petsById.get(request.petId);

                return (
                  <div key={request.id} className="rounded-2xl bg-card p-5 shadow-card">
                    <div className="flex gap-4">
                      <img
                        src={pet?.image}
                        alt={pet?.name ?? "Pet"}
                        width={72}
                        height={72}
                        className="h-[72px] w-[72px] rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-lg font-semibold">
                              {pet?.name ?? "Pet"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {request.adopterName} · {formatDate(request.createdAt)}
                            </p>
                          </div>
                          <StatusBadge kind="request" status={request.status} />
                        </div>
                        <blockquote className="mt-3 line-clamp-2 rounded-xl bg-secondary/40 px-4 py-3 text-sm leading-relaxed">
                          {request.message}
                        </blockquote>
                        <div className="mt-4 flex flex-wrap justify-end gap-2">
                          <Button asChild size="sm" className="rounded-full">
                            <Link
                              to="/ong/solicitacoes/$requestId"
                              params={{ requestId: request.id }}
                            >
                              <Eye className="mr-1.5 h-3.5 w-3.5" />
                              Analisar
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section id="animais" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">Animais por status</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Remover tira o animal do catálogo público.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {petStatusOptions.map((status) => (
                <StatusBadge key={status} kind="pet" status={status}>
                  {petStatusPluralLabels[status]}:{" "}
                  {activePets.filter((pet) => pet.status === status).length}
                </StatusBadge>
              ))}
            </div>
          </div>

          {activePets.length === 0 ? (
            <div className="mt-6 rounded-3xl bg-gradient-soft p-10 text-center">
              <HeartHandshake className="mx-auto h-10 w-10 text-primary" />
              <p className="mt-3 font-medium">Nenhum animal cadastrado.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Cadastre o primeiro pet para iniciar o fluxo de adoção.
              </p>
              <Button asChild className="mt-6 rounded-full">
                <Link to="/ong/novo-pet">Registrar pet</Link>
              </Button>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {groupedPets.map(({ pets, status }) => (
                <div key={status} className="rounded-3xl bg-card p-5 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">
                      {petStatusPluralLabels[status]}
                    </h3>
                    <StatusBadge kind="pet" status={status}>
                      {pets.length} {pets.length === 1 ? "animal" : "animais"}
                    </StatusBadge>
                  </div>

                  {pets.length === 0 ? (
                    <p className="mt-4 rounded-2xl bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
                      Nenhum animal neste status.
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-4 lg:grid-cols-2">
                      {pets.map((pet) => (
                        <div key={pet.id} className="rounded-2xl border border-border/70 p-4">
                          <div className="flex gap-4">
                            <img
                              src={pet.image}
                              alt={pet.name}
                              width={88}
                              height={88}
                              className="h-[88px] w-[88px] rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-display text-lg font-semibold">{pet.name}</p>
                                <StatusBadge kind="pet" status={pet.status} />
                              </div>
                              <p className="mt-1 text-sm text-muted-foreground">
                                {pet.species} · {pet.breed} · {pet.size}
                              </p>
                              <div className="mt-4 flex flex-wrap items-center gap-2">
                                <select
                                  value={pet.status}
                                  onChange={(event) =>
                                    changeStatus(pet, event.target.value as PetStatus)
                                  }
                                  className="h-9 rounded-full border border-input bg-background px-3 text-sm"
                                  aria-label={`Alterar status de ${pet.name}`}
                                >
                                  {petStatusOptions.map((option) => (
                                    <option key={option} value={option}>
                                      {option}
                                    </option>
                                  ))}
                                </select>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="rounded-full"
                                  onClick={() => openEdit(pet)}
                                >
                                  <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="rounded-full text-destructive hover:text-destructive"
                                  onClick={() => removePet(pet)}
                                >
                                  <Trash2 className="mr-1 h-3.5 w-3.5" /> Remover
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {removedPets.length > 0 && (
            <div className="mt-6 rounded-3xl bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-muted-foreground">
                  Removidos do catálogo
                </h3>
                <span className="rounded-full border border-muted bg-muted px-3 py-1 text-sm text-muted-foreground">
                  {removedPets.length} {removedPets.length === 1 ? "animal" : "animais"}
                </span>
              </div>
              <div className="mt-4 grid gap-3 lg:grid-cols-2">
                {removedPets.map((pet) => (
                  <div
                    key={pet.id}
                    className="flex items-center gap-3 rounded-2xl border border-dashed border-border/70 p-3"
                  >
                    <img
                      src={pet.image}
                      alt={pet.name}
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-xl object-cover opacity-70"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{pet.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {pet.species} · {pet.breed}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => restorePet(pet)}
                    >
                      Restaurar
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <Dialog open={!!editingPet} onOpenChange={(open) => !open && setEditingPet(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar animal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(submitEdit)} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="edit-name" label="Nome" error={errors.name?.message}>
                <Input id="edit-name" {...register("name")} className="mt-1.5" />
              </FormField>
              <FormField id="edit-breed" label="Raça" error={errors.breed?.message}>
                <Input id="edit-breed" {...register("breed")} className="mt-1.5" />
              </FormField>
              <FormSelect
                label="Espécie"
                registration={register("species")}
                options={speciesOptions}
                error={errors.species?.message}
              />
              <FormField id="edit-age" label="Idade" error={errors.age?.message}>
                <Input id="edit-age" {...register("age")} className="mt-1.5" />
              </FormField>
              <FormSelect
                label="Porte"
                registration={register("size")}
                options={sizeOptions}
                error={errors.size?.message}
              />
              <FormSelect
                label="Sexo"
                registration={register("gender")}
                options={genderOptions}
                error={errors.gender?.message}
              />
              <FormSelect
                label="Status"
                registration={register("status")}
                options={petStatusOptions}
                error={errors.status?.message}
              />
              <FormField id="edit-imageUrl" label="URL da foto" error={errors.imageUrl?.message}>
                <Input id="edit-imageUrl" {...register("imageUrl")} className="mt-1.5" />
              </FormField>
            </div>

            <FormField id="edit-bio" label="Descrição" error={errors.bio?.message}>
              <Textarea id="edit-bio" {...register("bio")} className="mt-1.5 min-h-24" />
            </FormField>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                className="rounded-full"
                onClick={() => setEditingPet(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting} className="rounded-full">
                <Save className="mr-2 h-4 w-4" />
                Salvar alterações
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FormField({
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
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

function FormSelect({
  error,
  label,
  options,
  registration,
}: {
  error?: string;
  label: string;
  options: readonly string[];
  registration: UseFormRegisterReturn;
}) {
  const id = `edit-pet-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        {...registration}
        className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

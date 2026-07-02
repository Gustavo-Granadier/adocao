import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Save } from "lucide-react";
import type React from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth-store";
import {
  createPet,
  defaultPetFormValues,
  petFormSchema,
  type PetFormValues,
} from "@/lib/pet-store";
import type { Pet } from "@/lib/pets-data";
import { petStatusOptions } from "@/lib/status";

export const Route = createFileRoute("/ong/novo-pet")({
  component: NewPet,
  head: () => ({ meta: [{ title: "Registrar pet · Adoção Pets" }] }),
});

const speciesOptions: Pet["species"][] = ["Cão", "Gato"];
const sizeOptions: Pet["size"][] = ["Pequeno", "Médio", "Grande"];
const genderOptions: Pet["gender"][] = ["Macho", "Fêmea"];

function NewPet() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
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
          <p className="mt-2 text-muted-foreground">Entre como ONG para registrar pets.</p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/login">Entrar</Link>
          </Button>
        </div>
      </div>
    );
  }

  const submit = (values: PetFormValues) => {
    const pet = createPet(values);

    toast.success("Pet cadastrado com sucesso.");
    navigate({ to: "/pets/$petId", params: { petId: pet.id } });
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Button asChild variant="ghost" className="mb-6 rounded-full px-0 hover:bg-transparent">
          <Link to="/ong">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar ao painel
          </Link>
        </Button>

        <div>
          <h1 className="font-display text-4xl font-bold">Registrar novo pet</h1>
          <p className="mt-2 text-muted-foreground">
            Preencha os dados do animal para abrir uma vaga de adoção.
          </p>
        </div>

        <form onSubmit={handleSubmit(submit)} className="mt-8 rounded-3xl bg-card p-6 shadow-card">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="name" label="Nome" error={errors.name?.message}>
              <Input id="name" {...register("name")} className="mt-1.5" />
            </FormField>
            <FormField id="breed" label="Raça" error={errors.breed?.message}>
              <Input
                id="breed"
                placeholder="SRD, Labrador..."
                {...register("breed")}
                className="mt-1.5"
              />
            </FormField>
            <FormSelect
              label="Espécie"
              registration={register("species")}
              options={speciesOptions}
              error={errors.species?.message}
            />
            <FormField id="age" label="Idade" error={errors.age?.message}>
              <Input id="age" placeholder="Ex: 2 anos" {...register("age")} className="mt-1.5" />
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
            <FormField id="imageUrl" label="URL da foto" error={errors.imageUrl?.message}>
              <Input
                id="imageUrl"
                placeholder="Opcional; se vazio, usamos uma foto mock"
                {...register("imageUrl")}
                className="mt-1.5"
              />
            </FormField>
          </div>

          <div className="mt-5">
            <FormField id="bio" label="Descrição" error={errors.bio?.message}>
              <Textarea id="bio" {...register("bio")} className="mt-1.5 min-h-28" />
            </FormField>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-full"
          >
            <Save className="mr-2 h-4 w-4" />
            Publicar para adoção
          </Button>
        </form>
      </div>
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
  const id = `new-pet-${label.toLowerCase().replace(/\s+/g, "-")}`;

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

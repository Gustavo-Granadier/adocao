import { useEffect, useState } from "react";
import { z } from "zod";
import { basePets, type Pet, type PetStatus } from "@/lib/pets-data";
import { petStatusOptions } from "@/lib/status";

const LS_PETS = "pa_pets";
const PETS_CHANGED_EVENT = "pa_pets_changed";

const species = ["Cão", "Gato"] as const satisfies readonly Pet["species"][];
const sizes = ["Pequeno", "Médio", "Grande"] as const satisfies readonly Pet["size"][];
const genders = ["Macho", "Fêmea"] as const satisfies readonly Pet["gender"][];

// Entidade Animal — atributos do Diagrama de Classe + foto/descrição (extras de UI).
const petSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  species: z.enum(species),
  breed: z.string(),
  size: z.enum(sizes),
  age: z.string(),
  gender: z.enum(genders),
  status: z.enum(petStatusOptions),
  image: z.string(),
  bio: z.string(),
  removed: z.boolean().optional(),
}) satisfies z.ZodType<Pet>;

// Compatibilidade com pets salvos antes do alinhamento com o Diagrama de Estado.
const legacyPetStatusMap: Record<string, { status: PetStatus; removed?: boolean }> = {
  "Em processo": { status: "Reservado" },
  Indisponível: { status: "EmTratamento" },
  Removido: { status: "Adotado", removed: true },
};

const migratePetRecord = (value: unknown): unknown => {
  if (!value || typeof value !== "object") return value;

  const record = value as Record<string, unknown>;
  const legacy = typeof record.status === "string" ? legacyPetStatusMap[record.status] : undefined;
  if (!legacy) return record;

  return { ...record, status: legacy.status, removed: legacy.removed ?? record.removed };
};

export type PetFormValues = {
  name: string;
  species: Pet["species"];
  breed: string;
  size: Pet["size"];
  age: string;
  gender: Pet["gender"];
  status: PetStatus;
  imageUrl: string;
  bio: string;
};

export const petFormSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do pet."),
  species: z.enum(species),
  breed: z.string().trim().min(2, "Informe a raça ou SRD."),
  size: z.enum(sizes),
  age: z.string().trim().min(1, "Informe a idade."),
  gender: z.enum(genders),
  status: z.enum(petStatusOptions),
  imageUrl: z.string().trim(),
  bio: z.string().trim().min(10, "Escreva uma breve descrição."),
}) satisfies z.ZodType<PetFormValues>;

export const defaultPetFormValues: PetFormValues = {
  name: "",
  species: "Cão",
  breed: "",
  size: "Médio",
  age: "",
  gender: "Macho",
  status: "Disponível",
  imageUrl: "",
  bio: "",
};

const fallbackImageBySpecies: Record<Pet["species"], string> = {
  Cão: basePets.find((pet) => pet.species === "Cão")?.image ?? basePets[0]?.image ?? "",
  Gato: basePets.find((pet) => pet.species === "Gato")?.image ?? basePets[0]?.image ?? "",
};

const notifyPetsChanged = () => {
  window.dispatchEvent(new Event(PETS_CHANGED_EVENT));
};

const readStoredPets = (): Pet[] => {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(LS_PETS);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    const migrated = Array.isArray(parsed) ? parsed.map(migratePetRecord) : parsed;
    const result = z.array(petSchema).safeParse(migrated);

    return result.success ? result.data : [];
  } catch {
    return [];
  }
};

const writeStoredPets = (pets: Pet[]) => {
  window.localStorage.setItem(LS_PETS, JSON.stringify(pets));
  notifyPetsChanged();
};

export const getAllPets = () => {
  const storedPets = readStoredPets();
  const storedById = new Map(storedPets.map((pet) => [pet.id, pet]));
  const mergedBasePets = basePets.map((pet) => storedById.get(pet.id) ?? pet);
  const localOnlyPets = storedPets.filter(
    (pet) => !basePets.some((basePet) => basePet.id === pet.id),
  );

  return [...mergedBasePets, ...localOnlyPets];
};

export const getPetById = (id: string) => getAllPets().find((pet) => pet.id === id);

export const getPublicPets = () =>
  getAllPets().filter((pet) => !pet.removed && pet.status === "Disponível");

export const getPublicPet = (id: string) => {
  const pet = getAllPets().find((item) => item.id === id);

  return pet?.removed ? undefined : pet;
};

export const petToFormValues = (pet: Pet): PetFormValues => ({
  name: pet.name,
  species: pet.species,
  breed: pet.breed,
  size: pet.size,
  age: pet.age,
  gender: pet.gender,
  status: pet.status,
  imageUrl: pet.image,
  bio: pet.bio,
});

const formValuesToPet = (values: PetFormValues, current?: Pet): Pet => {
  const image = values.imageUrl.trim() || fallbackImageBySpecies[values.species];

  return {
    id: current?.id ?? crypto.randomUUID(),
    name: values.name.trim(),
    species: values.species,
    breed: values.breed.trim(),
    size: values.size,
    age: values.age.trim(),
    gender: values.gender,
    status: values.status,
    image,
    bio: values.bio.trim(),
    removed: current?.removed ?? false,
  };
};

const upsertStoredPet = (pet: Pet) => {
  const storedPets = readStoredPets();
  const exists = storedPets.some((item) => item.id === pet.id);
  const nextPets = exists
    ? storedPets.map((item) => (item.id === pet.id ? pet : item))
    : [pet, ...storedPets];

  writeStoredPets(nextPets);
};

// Operações da entidade Animal: cadastrar / editar / atualizarStatus / remover.
export const createPet = (values: PetFormValues) => {
  const pet = formValuesToPet(values);
  upsertStoredPet(pet);

  return pet;
};

export const updatePet = (id: string, values: PetFormValues) => {
  const current = getAllPets().find((pet) => pet.id === id);
  if (!current) return undefined;

  const pet = formValuesToPet(values, current);
  upsertStoredPet(pet);

  return pet;
};

export const updatePetStatus = (id: string, status: PetStatus) => {
  const current = getAllPets().find((pet) => pet.id === id);
  if (!current) return undefined;

  const pet = { ...current, status };
  upsertStoredPet(pet);

  return pet;
};

// Soft-delete ("remover animal"), controle interno fora da FSM de status.
export const setPetRemoved = (id: string, removed: boolean) => {
  const current = getAllPets().find((pet) => pet.id === id);
  if (!current) return undefined;

  const pet = { ...current, removed };
  upsertStoredPet(pet);

  return pet;
};

export const usePets = (scope: "public" | "all" = "public") => {
  const [pets, setPets] = useState(() => (scope === "all" ? getAllPets() : getPublicPets()));

  useEffect(() => {
    const refresh = () => setPets(scope === "all" ? getAllPets() : getPublicPets());

    refresh();
    window.addEventListener(PETS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener(PETS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [scope]);

  return pets;
};

export const usePublicPet = (id: string) => {
  const [pet, setPet] = useState(() => getPublicPet(id));

  useEffect(() => {
    const refresh = () => setPet(getPublicPet(id));

    refresh();
    window.addEventListener(PETS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener(PETS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [id]);

  return pet;
};

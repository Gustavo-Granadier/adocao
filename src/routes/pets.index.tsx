import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PetCard } from "@/components/pet-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePets } from "@/lib/pet-store";
import type { Pet } from "@/lib/pets-data";

export const Route = createFileRoute("/pets/")({
  component: PetsList,
  head: () => ({
    meta: [
      { title: "Pets para adoção · Adoção Pets" },
      { name: "description", content: "Veja cães e gatos disponíveis para adoção." },
    ],
  }),
});

const ALL = "Todos";
const speciesFilters: Array<typeof ALL | Pet["species"]> = [ALL, "Cão", "Gato"];
const sizeFilters: Array<typeof ALL | Pet["size"]> = [ALL, "Pequeno", "Médio", "Grande"];
const genderFilters: Array<typeof ALL | Pet["gender"]> = [ALL, "Macho", "Fêmea"];

type Filters = {
  species: (typeof speciesFilters)[number];
  size: (typeof sizeFilters)[number];
  gender: (typeof genderFilters)[number];
};

const initialFilters: Filters = {
  species: ALL,
  size: ALL,
  gender: ALL,
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

function PetsList() {
  const pets = usePets("public");
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Filters>(initialFilters);

  const filtered = useMemo(() => {
    const query = normalize(q);

    return pets.filter((pet) => {
      const matchText =
        !query || normalize(pet.name).includes(query) || normalize(pet.breed).includes(query);
      const matchSpecies = filters.species === ALL || pet.species === filters.species;
      const matchSize = filters.size === ALL || pet.size === filters.size;
      const matchGender = filters.gender === ALL || pet.gender === filters.gender;

      return matchText && matchSpecies && matchSize && matchGender;
    });
  }, [filters, pets, q]);

  const hasActiveFilters =
    q.trim().length > 0 || Object.values(filters).some((value) => value !== ALL);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const clearFilters = () => {
    setQ("");
    setFilters(initialFilters);
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold md:text-5xl">Pets para adoção</h1>
            <p className="mt-2 text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "amigo encontrado" : "amigos encontrados"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-fit rounded-full"
            disabled={!hasActiveFilters}
            onClick={clearFilters}
          >
            Limpar filtros
          </Button>
        </div>

        <div className="mt-8 rounded-3xl bg-card p-4 shadow-card md:p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Filtros do catálogo
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Label htmlFor="pet-search">Busca</Label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="pet-search"
                  placeholder="Buscar por nome ou raça"
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  className="h-11 rounded-full bg-background pl-9"
                />
              </div>
            </div>

            <FilterSelect
              label="Espécie"
              value={filters.species}
              options={speciesFilters}
              onChange={(value) => updateFilter("species", value as Filters["species"])}
            />
            <FilterSelect
              label="Porte"
              value={filters.size}
              options={sizeFilters}
              onChange={(value) => updateFilter("size", value as Filters["size"])}
            />
            <FilterSelect
              label="Sexo"
              value={filters.gender}
              options={genderFilters}
              onChange={(value) => updateFilter("gender", value as Filters["gender"])}
            />
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-16 rounded-3xl bg-gradient-soft p-10 text-center">
            <h2 className="font-display text-2xl font-semibold">Nenhum pet encontrado</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Ajuste a busca ou limpe os filtros para ver outros cães e gatos do catálogo.
            </p>
            <Button type="button" className="mt-6 rounded-full" onClick={clearFilters}>
              Limpar filtros
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  const id = `filter-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="mt-1.5 h-11 rounded-full bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

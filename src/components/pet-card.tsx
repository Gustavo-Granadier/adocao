import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import type { Pet } from "@/lib/pets-data";

export function PetCard({ pet }: { pet: Pet }) {
  return (
    <Link
      to="/pets/$petId"
      params={{ petId: pet.id }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={pet.image}
          alt={pet.name}
          loading="lazy"
          width={768}
          height={768}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium backdrop-blur">
          {pet.species}
        </span>
        <StatusBadge className="absolute right-3 top-3" kind="pet" status={pet.status} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold">{pet.name}</h3>
          <span className="shrink-0 text-sm text-muted-foreground">{pet.age}</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {pet.breed} · {pet.size} · {pet.gender}
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-primary">
          Ver detalhes
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

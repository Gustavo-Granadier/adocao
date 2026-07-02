import pet1 from "@/assets/pet-1.jpg";
import pet2 from "@/assets/pet-2.jpg";
import pet3 from "@/assets/pet-3.jpg";
import pet4 from "@/assets/pet-4.jpg";
import pet5 from "@/assets/pet-5.jpg";
import pet6 from "@/assets/pet-6.jpg";

// Entidade Animal — atributos conforme o Diagrama de Classe (Rational Rose).
// Estados conforme o Diagrama de Estado da Classe Animal.
export type PetStatus = "Disponível" | "EmTratamento" | "Reservado" | "Adotado";

export type Pet = {
  id: string; // idAnimal
  name: string; // nome
  species: "Cão" | "Gato"; // especie
  breed: string; // raca
  size: "Pequeno" | "Médio" | "Grande"; // porte
  age: string; // idade
  gender: "Macho" | "Fêmea"; // sexo
  status: PetStatus; // status
  // Extras mantidos só para a interface (adicionar ao Diagrama de Classe):
  image: string; // foto
  bio: string; // descricao
  // Controle interno da operação "remover" (não é dado exibido).
  removed?: boolean;
};

export const basePets: Pet[] = [
  {
    id: "1",
    name: "Pipoca",
    species: "Cão",
    breed: "SRD",
    size: "Médio",
    age: "2 anos",
    gender: "Fêmea",
    status: "Disponível",
    image: pet1,
    bio: "Pipoca é cheia de energia, adora brincar de buscar e dormir no sofá.",
  },
  {
    id: "2",
    name: "Mia",
    species: "Gato",
    breed: "Tabby",
    size: "Pequeno",
    age: "8 meses",
    gender: "Fêmea",
    status: "Disponível",
    image: pet2,
    bio: "Mia é curiosa, brincalhona e ronrona o tempo todo.",
  },
  {
    id: "3",
    name: "Thor",
    species: "Cão",
    breed: "Labrador",
    size: "Grande",
    age: "4 anos",
    gender: "Macho",
    status: "Disponível",
    image: pet3,
    bio: "Thor é dócil, obediente e ama longas caminhadas.",
  },
  {
    id: "4",
    name: "Nina",
    species: "Cão",
    breed: "Maltês",
    size: "Pequeno",
    age: "5 meses",
    gender: "Fêmea",
    status: "Disponível",
    image: pet4,
    bio: "Nina é uma filhotinha doce que adora colo.",
  },
  {
    id: "5",
    name: "Simba",
    species: "Gato",
    breed: "SRD",
    size: "Médio",
    age: "3 anos",
    gender: "Macho",
    status: "Disponível",
    image: pet5,
    bio: "Simba é independente, mas adora um carinho na hora certa.",
  },
  {
    id: "6",
    name: "Bento",
    species: "Cão",
    breed: "Beagle",
    size: "Médio",
    age: "1 ano",
    gender: "Macho",
    status: "Disponível",
    image: pet6,
    bio: "Bento é farejador nato, brincalhão e cheio de personalidade.",
  },
  {
    id: "7",
    name: "Luna",
    species: "Gato",
    breed: "SRD",
    size: "Pequeno",
    age: "9 anos",
    gender: "Fêmea",
    status: "Disponível",
    image: pet2,
    bio: "Luna é uma gatinha sênior serena, acostumada com rotina calma.",
    // Exemplo do soft-delete (operação "remover"): fora do catálogo público.
    removed: true,
  },
];

export const pets: Pet[] = basePets.filter((pet) => !pet.removed);

export const getPet = (id: string) => basePets.find((pet) => pet.id === id);

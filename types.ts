export interface Pokemon {
  id: number;
  name: string;
  imageUrl: string;
  shinyImageUrl: string;
  types: string[];
  height: number; // in decimetres
  weight: number; // in hectograms
  abilities: string[];
  stats: {
    name: string;
    base_stat: number;
  }[];
}

export interface Evolution {
  id: number;
  name: string;
  imageUrl: string;
  evolutionDetails: string | null;
}

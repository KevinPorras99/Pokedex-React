import type { Pokemon, Evolution } from '../types';

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

const mapApiDataToPokemon = (apiData: any): Pokemon => {
  return {
    id: apiData.id,
    name: apiData.name.charAt(0).toUpperCase() + apiData.name.slice(1),
    imageUrl: apiData.sprites.other['official-artwork'].front_default,
    shinyImageUrl: apiData.sprites.other['official-artwork'].front_shiny,
    types: apiData.types.map((typeInfo: any) => typeInfo.type.name),
    height: apiData.height,
    weight: apiData.weight,
    abilities: apiData.abilities.map((abilityInfo: any) => abilityInfo.ability.name),
    stats: apiData.stats.map((statInfo: any) => ({
      name: statInfo.stat.name,
      base_stat: statInfo.base_stat,
    })),
  };
};

const getIdFromUrl = (url: string): number => {
  const parts = url.split('/').filter(part => part);
  return parseInt(parts[parts.length - 1], 10);
};

const formatEvolutionDetails = (details: any[]): string | null => {
  if (!details || details.length === 0) return null;

  const detail = details[0];
  const trigger = detail.trigger.name.replace('-', ' ');
  let condition = '';

  if (detail.min_level) {
    condition = `Lvl ${detail.min_level}`;
  } else if (detail.item) {
    condition = `Use ${detail.item.name.replace('-', ' ')}`;
  } else if (detail.min_happiness) {
    condition = `High Friendship`;
  } else if (trigger === 'trade') {
    condition = 'Trade';
  } else if (detail.held_item) {
    condition = `Trade holding ${detail.held_item.name.replace('-', ' ')}`;
  } else if (detail.known_move) {
    condition = `Knows ${detail.known_move.name.replace('-', ' ')}`;
  } else if (detail.location) {
     condition = `at ${detail.location.name.replace('-', ' ')}`;
  }

  if (detail.time_of_day) {
    condition += ` at ${detail.time_of_day}`;
  }
  
  return condition.charAt(0).toUpperCase() + condition.slice(1);
};


const traverseChain = (chain: any, evolutionList: Evolution[]) => {
    const id = getIdFromUrl(chain.species.url);
    const name = chain.species.name.charAt(0).toUpperCase() + chain.species.name.slice(1);

    evolutionList.push({
      id,
      name,
      imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
      evolutionDetails: formatEvolutionDetails(chain.evolution_details),
    });
    
    if (chain.evolves_to && chain.evolves_to.length > 0) {
        chain.evolves_to.forEach((evo: any) => traverseChain(evo, evolutionList));
    }
}


export const fetchEvolutionChain = async (pokemonId: number): Promise<Evolution[]> => {
  try {
    const speciesResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon-species/${pokemonId}/`);
    if (!speciesResponse.ok) {
      if (speciesResponse.status === 404) return [];
      throw new Error(`Failed to fetch pokemon species for ID ${pokemonId}`);
    }
    const speciesData = await speciesResponse.json();

    const evolutionChainUrl = speciesData.evolution_chain.url;
    const evolutionResponse = await fetch(evolutionChainUrl);
    if (!evolutionResponse.ok) throw new Error('Failed to fetch evolution chain');
    const evolutionData = await evolutionResponse.json();

    const evolutionList: Evolution[] = [];
    traverseChain(evolutionData.chain, evolutionList);
    
    // The base form's details are on the evolution object, not the species itself.
    // So the first element's `evolutionDetails` will be null, which is correct.
    return evolutionList;

  } catch (error) {
    console.error(`Error fetching evolution chain for Pokémon ID ${pokemonId}:`, error);
    return []; // Return empty array to prevent modal from breaking on error
  }
};


export const fetchPokemonList = async (): Promise<Pokemon[]> => {
  try {
    const countResponse = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=1`);
    if (!countResponse.ok) {
      throw new Error('Network response was not ok when fetching count');
    }
    const countData = await countResponse.json();
    const count = countData.count;
    
    const response = await fetch(`${POKEAPI_BASE_URL}/pokemon?limit=${count}`);
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data = await response.json();
    const results = data.results as { name: string; url: string }[];

    const allPokemon: (Pokemon | null)[] = [];
    const batchSize = 50; 

    for (let i = 0; i < results.length; i += batchSize) {
      const batchResults = results.slice(i, i + batchSize);
      
      const pokemonPromises = batchResults.map(async (p) => {
        try {
          const res = await fetch(p.url);
          if (!res.ok) {
            console.warn(`Failed to fetch details for ${p.name}, skipping.`);
            return null; 
          }
          const pokemonData = await res.json();
          if (!pokemonData.sprites?.other?.['official-artwork']?.front_default) {
              console.warn(`Official artwork not found for ${p.name}, skipping.`);
              return null;
          }
          return mapApiDataToPokemon(pokemonData);
        } catch (e) {
            console.error(`Error processing ${p.name}:`, e);
            return null;
        }
      });

      const batchPokemon = await Promise.all(pokemonPromises);
      allPokemon.push(...batchPokemon);
    }
    
    return allPokemon.filter((p): p is Pokemon => p !== null);
  } catch (error) {
    console.error("Error fetching Pokémon list:", error);
    throw error;
  }
};

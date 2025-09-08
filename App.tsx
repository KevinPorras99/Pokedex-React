import React, { useState, useEffect, useCallback } from 'react';
import { fetchPokemonList } from './services/pokeapi';
import type { Pokemon } from './types';
import Header from './components/Header';
import PokemonCard from './components/PokemonCard';
import PokemonDetailModal from './components/PokemonDetailModal';
import Loader from './components/Loader';
import SearchBar from './components/SearchBar';
import TypeFilter from './components/TypeFilter';
import TrainerBag from './components/TrainerBag';
import ScrollButtons from './components/ScrollsButtons';

const App: React.FC = () => {
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPokemon, setSelectedPokemon] = useState<Pokemon | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [team, setTeam] = useState<Pokemon[]>([]);

  useEffect(() => {
    const getPokemonData = async () => {
      try {
        setLoading(true);
        const pokemonData = await fetchPokemonList(); // Fetch all Pokémon
        setAllPokemon(pokemonData);
        setFilteredPokemon(pokemonData);
      } catch (err) {
        setError('Failed to fetch Pokémon data. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    getPokemonData();
  }, []);
  
  useEffect(() => {
    let filtered = allPokemon;

    // Filter by type
    if (selectedType) {
      filtered = filtered.filter(pokemon =>
        pokemon.types.includes(selectedType)
      );
    }
    
    // Filter by search term
    if (searchTerm) {
      const lowercasedFilter = searchTerm.toLowerCase();
      filtered = filtered.filter((pokemon) => {
        return (
          pokemon.name.toLowerCase().includes(lowercasedFilter) ||
          pokemon.id.toString().padStart(3, '0').includes(lowercasedFilter)
        );
      });
    }

    setFilteredPokemon(filtered);
  }, [searchTerm, selectedType, allPokemon]);


  const handlePokemonClick = useCallback((pokemon: Pokemon) => {
    setSelectedPokemon(pokemon);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedPokemon(null);
  }, []);

  const handleNavigate = useCallback((direction: 'prev' | 'next') => {
    if (!selectedPokemon) return;
    
    const currentIndex = filteredPokemon.findIndex(p => p.id === selectedPokemon.id);
    if (currentIndex === -1) return;

    let nextIndex;
    if (direction === 'next') {
      nextIndex = (currentIndex + 1) % filteredPokemon.length;
    } else {
      nextIndex = (currentIndex - 1 + filteredPokemon.length) % filteredPokemon.length;
    }
    
    setSelectedPokemon(filteredPokemon[nextIndex]);
  }, [selectedPokemon, filteredPokemon]);
  
  const handleAddToTeam = useCallback((pokemon: Pokemon) => {
    if (team.length < 6 && !team.some(p => p.id === pokemon.id)) {
      setTeam(prevTeam => [...prevTeam, pokemon]);
    }
  }, [team]);

  const handleRemoveFromTeam = useCallback((pokemonId: number) => {
    setTeam(prevTeam => prevTeam.filter(p => p.id !== pokemonId));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <TypeFilter selectedType={selectedType} onTypeChange={setSelectedType} />
        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader />
          </div>
        ) : error ? (
          <div className="text-center text-red-500 text-xl">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredPokemon.length > 0 ? (
              filteredPokemon.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} onCardClick={handlePokemonClick} />
              ))
            ) : (
              <p className="col-span-full text-center text-lg text-gray-500 dark:text-gray-400">
                No Pokémon found matching your search.
              </p>
            )}
          </div>
        )}
      </main>

      <TrainerBag team={team} onRemoveFromTeam={handleRemoveFromTeam} />
      <ScrollButtons />

      {selectedPokemon && (
        <PokemonDetailModal 
          pokemon={selectedPokemon} 
          onClose={handleCloseModal}
          pokemonList={filteredPokemon}
          onNavigate={handleNavigate}
          team={team}
          onAddToTeam={handleAddToTeam}
          onRemoveFromTeam={handleRemoveFromTeam}
        />
      )}
    </div>
  );
};

export default App;
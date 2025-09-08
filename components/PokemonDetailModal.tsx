import React, { useState, useEffect } from 'react';
import type { Pokemon, Evolution } from '../types';
import { TYPE_COLORS } from '../constants';
import { fetchEvolutionChain } from '../services/pokeapi';

interface PokemonDetailModalProps {
  pokemon: Pokemon;
  onClose: () => void;
  pokemonList: Pokemon[];
  onNavigate: (direction: 'prev' | 'next') => void;
  team: Pokemon[];
  onAddToTeam: (pokemon: Pokemon) => void;
  onRemoveFromTeam: (pokemonId: number) => void;
}

const StatBar: React.FC<{ statName: string; value: number }> = ({ statName, value }) => {
  const percentage = Math.min((value / 255) * 100, 100);
  const color =
    percentage < 33 ? 'bg-red-500' : percentage < 66 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="flex items-center w-full">
      <span className="w-1/3 capitalize text-sm font-semibold text-gray-600 dark:text-gray-400">{statName.replace('-', ' ')}</span>
      <div className="w-2/3 bg-gray-200 dark:bg-gray-700 rounded-full h-4">
        <div
          className={`h-4 rounded-full ${color} transition-all duration-500 ease-out flex items-center justify-end pr-2`}
          style={{ width: `${percentage}%` }}
        >
          <span className="text-xs font-bold text-white">{value}</span>
        </div>
      </div>
    </div>
  );
};

const PokemonDetailModal: React.FC<PokemonDetailModalProps> = ({ pokemon, onClose, pokemonList, onNavigate, team, onAddToTeam, onRemoveFromTeam }) => {
  const [isShiny, setIsShiny] = useState(false);
  const [evolutionChain, setEvolutionChain] = useState<Evolution[]>([]);
  const [loadingEvolution, setLoadingEvolution] = useState<boolean>(true);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const primaryType = pokemon.types[0];
  const bgColor = TYPE_COLORS[primaryType] ? TYPE_COLORS[primaryType].split(' ')[0] : 'bg-gray-400';
  
  const isPokemonInTeam = team.some(p => p.id === pokemon.id);
  const isTeamFull = team.length >= 6;
  
  useEffect(() => {
    // Trigger enter animation
    requestAnimationFrame(() => {
        setIsAnimating(true);
    });
  }, []);

  useEffect(() => {
    // Reset shiny state when pokemon changes
    setIsShiny(false);
    
    const getEvolutionChain = async () => {
      if (!pokemon) return;
      setLoadingEvolution(true);
      try {
        const chain = await fetchEvolutionChain(pokemon.id);
        setEvolutionChain(chain);
      } catch (error) {
        console.error('Failed to load evolution chain', error);
        setEvolutionChain([]);
      } finally {
        setLoadingEvolution(false);
      }
    };
    getEvolutionChain();
  }, [pokemon]);

  const handleClose = () => {
    setIsAnimating(false); // Trigger exit animation
    setTimeout(onClose, 300); // Wait for animation to finish before unmounting
  };

  return (
    <div
      className={`fixed inset-0 flex justify-center items-center z-50 p-4 transition-opacity duration-300 ease-in-out ${isAnimating ? 'bg-black bg-opacity-60' : 'bg-black bg-opacity-0'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-full relative flex flex-col md:flex-row transition-all duration-300 ease-in-out ${isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white z-20"
          aria-label="Close"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        {pokemonList.length > 1 && (
          <>
            <button
              onClick={() => onNavigate('prev')}
              className="absolute left-0 md:-left-4 top-1/2 -translate-y-1/2 z-20 bg-white/70 dark:bg-gray-900/70 hover:bg-white dark:hover:bg-gray-900 p-2 rounded-full shadow-lg transition"
              aria-label="Previous Pokémon"
            >
              <svg className="w-6 h-6 text-gray-800 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
            <button
              onClick={() => onNavigate('next')}
              className="absolute right-0 md:-right-4 top-1/2 -translate-y-1/2 z-20 bg-white/70 dark:bg-gray-900/70 hover:bg-white dark:hover:bg-gray-900 p-2 rounded-full shadow-lg transition"
              aria-label="Next Pokémon"
            >
              <svg className="w-6 h-6 text-gray-800 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
            </button>
          </>
        )}
        
        {/* Left Side (Image & Basic Info) */}
        <div className={`w-full md:w-1/2 p-6 ${bgColor} flex flex-col justify-center items-center rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none text-center flex-shrink-0`}>
            <span className="absolute top-4 left-4 text-xl font-bold text-white opacity-70">#{pokemon.id.toString().padStart(3, '0')}</span>
            <img src={isShiny ? pokemon.shinyImageUrl : pokemon.imageUrl} alt={pokemon.name} className="w-48 h-48 md:w-64 md:h-64 object-contain drop-shadow-2xl" />
            <h2 className="text-3xl md:text-4xl font-bold capitalize text-white mt-4">{pokemon.name.replace('-', ' ')}</h2>
            <div className="flex gap-2 mt-2">
                {pokemon.types.map((type) => (
                    <span key={type} className={`px-4 py-1 text-sm font-semibold rounded-full capitalize ${TYPE_COLORS[type] || 'bg-gray-200 text-gray-800'}`}>
                        {type}
                    </span>
                ))}
            </div>
            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={() => setIsShiny(prev => !prev)}
                className="px-4 py-2 bg-white/30 hover:bg-white/50 text-white font-semibold rounded-full flex items-center gap-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                aria-label={isShiny ? "Show regular form" : "Show shiny form"}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-300" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>{isShiny ? 'Regular' : 'Shiny'}</span>
              </button>
              <button
                onClick={() => {
                  if (isPokemonInTeam) {
                    onRemoveFromTeam(pokemon.id);
                  } else {
                    onAddToTeam(pokemon);
                  }
                }}
                disabled={!isPokemonInTeam && isTeamFull}
                className="px-4 py-2 bg-white/30 hover:bg-white/50 text-white font-semibold rounded-full flex items-center gap-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:bg-white/20 disabled:cursor-not-allowed disabled:hover:bg-white/20"
                aria-label={isPokemonInTeam ? "Remove from team" : "Add to team"}
              >
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Pokeball" className="w-5 h-5" />
                <span>{isPokemonInTeam ? 'Remove' : 'Add to Team'}</span>
              </button>
            </div>
        </div>

        {/* Right Side (Details & Stats) */}
        <div className="w-full md:w-1/2 p-6 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4 text-center mb-6">
                <div>
                    <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200">Height</h4>
                    <p className="text-gray-600 dark:text-gray-400">{(pokemon.height / 10).toFixed(1)} m</p>
                </div>
                <div>
                    <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200">Weight</h4>
                    <p className="text-gray-600 dark:text-gray-400">{(pokemon.weight / 10).toFixed(1)} kg</p>
                </div>
            </div>

            <div className="mb-6">
                <h3 className="font-bold text-xl mb-2 text-gray-800 dark:text-gray-200">Abilities</h3>
                <div className="flex flex-wrap gap-2">
                {pokemon.abilities.map((ability) => (
                    <span key={ability} className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-300 text-sm font-medium px-3 py-1 rounded-full capitalize">
                        {ability.replace('-', ' ')}
                    </span>
                ))}
                </div>
            </div>

            <div className="mb-6">
                <h3 className="font-bold text-xl mb-3 text-gray-800 dark:text-gray-200">Base Stats</h3>
                <div className="space-y-3">
                {pokemon.stats.map((stat) => (
                    <StatBar key={stat.name} statName={stat.name} value={stat.base_stat} />
                ))}
                </div>
            </div>

            <div>
                <h3 className="font-bold text-xl mb-3 text-gray-800 dark:text-gray-200">Evolution Chain</h3>
                {loadingEvolution ? (
                    <div className="flex justify-center items-center h-24">
                        <svg className="animate-spin h-8 w-8 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                ) : evolutionChain.length > 1 ? (
                    <div className="flex justify-center sm:justify-start items-center gap-1 flex-wrap">
                        {evolutionChain.map((evo, index) => (
                            <React.Fragment key={evo.id}>
                                {index > 0 && evo.evolutionDetails && (
                                    <div className="flex flex-col items-center text-center mx-1 w-16">
                                        <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">{evo.evolutionDetails}</span>
                                    </div>
                                )}
                                <div className="flex flex-col items-center text-center w-24">
                                    <div className={`p-2 rounded-full transition-all duration-300 ${pokemon.name.toLowerCase().startsWith(evo.name.toLowerCase().replace(' ', '-')) ? bgColor + ' bg-opacity-30' : 'bg-gray-200 dark:bg-gray-700'}`}>
                                        <img src={evo.imageUrl} alt={evo.name} className="w-20 h-20 object-contain" loading="lazy" />
                                    </div>
                                    <span className="mt-2 text-sm font-semibold capitalize dark:text-gray-300">{evo.name.replace('-', ' ')}</span>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-600 dark:text-gray-400 text-sm">This Pokémon does not evolve.</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PokemonDetailModal;
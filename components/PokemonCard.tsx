import React, { useState } from 'react';
import type { Pokemon } from '../types';
import { TYPE_COLORS } from '../constants';

interface PokemonCardProps {
  pokemon: Pokemon;
  onCardClick: (pokemon: Pokemon) => void;
}

const PokemonCard: React.FC<PokemonCardProps> = ({ pokemon, onCardClick }) => {
  const [isShiny, setIsShiny] = useState(false);

  const formattedId = `#${pokemon.id.toString().padStart(3, '0')}`;
  const primaryType = pokemon.types[0];
  const cardBgColor = TYPE_COLORS[primaryType] ? TYPE_COLORS[primaryType].split(' ')[0] : 'bg-gray-400';

  const handleToggleShiny = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShiny(prev => !prev);
  };

  return (
    <div
      className="relative group bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 ease-in-out transform hover:-translate-y-1 cursor-pointer overflow-hidden"
      onClick={() => onCardClick(pokemon)}
    >
      <button
        onClick={handleToggleShiny}
        className={`absolute top-3 left-3 z-10 p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-opacity-75 ${isShiny ? 'bg-yellow-400 text-white' : 'bg-white/60 text-yellow-500 hover:bg-white/90'}`}
        aria-label={isShiny ? "Show regular sprite" : "Show shiny sprite"}
        title={isShiny ? "Show regular sprite" : "Show shiny sprite"}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </button>

      <div className={`absolute top-0 right-0 px-2 py-1 text-xs font-bold text-white rounded-bl-lg ${cardBgColor}`}>
        {formattedId}
      </div>
      <div className="p-4 flex flex-col items-center">
        <div className="relative w-32 h-32 md:w-40 md:h-40">
           <div className={`absolute inset-0 rounded-full opacity-20 ${cardBgColor} blur-xl`}></div>
            <img
                src={isShiny ? pokemon.shinyImageUrl : pokemon.imageUrl}
                alt={pokemon.name}
                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
                loading="lazy"
            />
        </div>
        <h2 className="mt-4 text-xl font-bold capitalize text-center text-gray-800 dark:text-white">
          {pokemon.name}
        </h2>
        <div className="flex gap-2 mt-2">
          {pokemon.types.map((type) => (
            <span
              key={type}
              className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${TYPE_COLORS[type] || 'bg-gray-200 text-gray-800'}`}
            >
              {type}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PokemonCard;
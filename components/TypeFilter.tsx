import React from 'react';
import { POKEMON_TYPES, TYPE_COLORS } from '../constants';

interface TypeFilterProps {
  selectedType: string | null;
  onTypeChange: (type: string | null) => void;
}

const TypeFilter: React.FC<TypeFilterProps> = ({ selectedType, onTypeChange }) => {
  const types = ['all', ...POKEMON_TYPES];

  return (
    <div className="mb-6 flex justify-center">
      <div className="flex flex-wrap justify-center gap-2 p-2 rounded-xl bg-gray-200 dark:bg-gray-800/50">
        {types.map((type) => {
          const isSelected = type === 'all' ? selectedType === null : selectedType === type;
          
          let typeStyle = '';
          if (type === 'all') {
            typeStyle = isSelected
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600';
          } else {
            typeStyle = isSelected
              ? `${TYPE_COLORS[type]} shadow-lg`
              : `${TYPE_COLORS[type]} opacity-60 hover:opacity-100`;
          }
          
          return (
            <button
              key={type}
              onClick={() => onTypeChange(type === 'all' ? null : type)}
              title={type === 'all' ? 'Show All Pokémon' : `Filter by ${type.charAt(0).toUpperCase() + type.slice(1)} type`}
              className={`px-4 py-1.5 text-sm font-bold rounded-full capitalize cursor-pointer transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-900 focus:ring-blue-400 ${isSelected ? 'scale-110' : ''}`}
              aria-pressed={isSelected}
            >
              {type}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TypeFilter;
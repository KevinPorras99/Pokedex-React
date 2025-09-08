import React, { useState, useMemo } from 'react';
import type { Pokemon } from '../types';
import { TYPE_COLORS } from '../constants';

interface TrainerBagProps {
  team: Pokemon[];
  onRemoveFromTeam: (pokemonId: number) => void;
}

const StatBar: React.FC<{ statName: string; value: number; maxValue?: number }> = ({ statName, value, maxValue = 255 }) => {
  const percentage = Math.min((value / maxValue) * 100, 100);
  const color =
    percentage < 33 ? 'bg-red-500' : percentage < 66 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="flex items-center w-full" title={`${statName}: ${value}`}>
      <span className="w-1/3 capitalize text-sm font-semibold text-gray-600 dark:text-gray-400">{statName.replace('special-', 'Sp. ').replace('-', ' ')}</span>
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


const TrainerBag: React.FC<TrainerBagProps> = ({ team, onRemoveFromTeam }) => {
  const [isOpen, setIsOpen] = useState(false);

  const teamStats = useMemo(() => {
    if (team.length === 0) return null;
    
    const totals: { [key: string]: number } = { hp: 0, attack: 0, defense: 0, 'special-attack': 0, 'special-defense': 0, speed: 0 };
    const statKeys = Object.keys(totals);

    team.forEach(pokemon => {
      pokemon.stats.forEach(stat => {
        if (statKeys.includes(stat.name)) {
          totals[stat.name] += stat.base_stat;
        }
      });
    });

    const averages: { [key: string]: number } = {};
    for (const statName of statKeys) {
      averages[statName] = Math.round(totals[statName] / team.length);
    }
    
    const uniqueTypes = [...new Set(team.flatMap(p => p.types))];
    
    return { averages, uniqueTypes };
  }, [team]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-16 h-16 bg-white dark:bg-gray-800 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-500/50"
        aria-label="Open Trainer Bag"
      >
        <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Trainer Bag" className="w-10 h-10" />
        {team.length > 0 && (
          <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {team.length}
          </span>
        )}
      </button>

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ease-in-out ${isOpen ? 'bg-black bg-opacity-60' : 'bg-opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      >
        <div
          className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-100 dark:bg-gray-900 shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Trainer Bag</h2>
              <button onClick={() => setIsOpen(false)} aria-label="Close">
                <svg className="w-6 h-6 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <div className="flex-grow overflow-y-auto pr-2">
                <h3 className="font-bold text-xl mb-3 text-gray-800 dark:text-gray-200">My Team</h3>
                <div className="grid grid-cols-3 gap-4 mb-6">
                    {Array.from({ length: 6 }).map((_, index) => {
                        const pokemon = team[index];
                        return (
                            <div key={index} className="aspect-square flex flex-col items-center justify-center bg-white dark:bg-gray-800 rounded-lg p-2 shadow-md">
                                {pokemon ? (
                                    <div className="relative w-full h-full flex flex-col items-center justify-center text-center">
                                        <button onClick={() => onRemoveFromTeam(pokemon.id)} className="absolute top-0 right-0 p-0.5 bg-red-500 text-white rounded-full leading-none" aria-label={`Remove ${pokemon.name}`}>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                                        </button>
                                        <img src={pokemon.imageUrl} alt={pokemon.name} className="w-16 h-16 object-contain" />
                                        <span className="mt-1 text-xs font-semibold capitalize dark:text-gray-300">{pokemon.name}</span>
                                    </div>
                                ) : (
                                    <div className="w-full h-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center">
                                        <span className="text-gray-400 text-3xl font-light">+</span>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {teamStats ? (
                    <div>
                        <h3 className="font-bold text-xl mb-3 text-gray-800 dark:text-gray-200">Team Stats</h3>
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md">
                            <h4 className="font-semibold text-lg mb-3 text-gray-700 dark:text-gray-300">Average Base Stats</h4>
                            <div className="space-y-3 mb-4">
                                {Object.entries(teamStats.averages).map(([statName, value]) => (
                                    <StatBar key={statName} statName={statName} value={value} maxValue={160} />
                                ))}
                            </div>

                            <h4 className="font-semibold text-lg mb-2 text-gray-700 dark:text-gray-300">Team Types</h4>
                             <div className="flex flex-wrap gap-2">
                                {teamStats.uniqueTypes.map(type => (
                                    <span key={type} className={`px-3 py-1 text-xs font-semibold rounded-full capitalize ${TYPE_COLORS[type] || 'bg-gray-200 text-gray-800'}`}>
                                        {type}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-10">
                        <p className="text-gray-500 dark:text-gray-400">Add Pokémon to your team to see stats!</p>
                    </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TrainerBag;

import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-red-600 dark:bg-red-700 shadow-lg">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png" alt="Pokeball" className="w-10 h-10 mr-4" />
        <h1 className="text-3xl font-bold text-white tracking-wider">
          Pokédex
        </h1>
      </div>
    </header>
  );
};

export default Header;

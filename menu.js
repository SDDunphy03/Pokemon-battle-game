const list = document.getElementById('pokemonList');
const playButton = document.getElementById('playBtn');
const remainingCount = document.getElementById('remain');
const chosenPokemon = new Map();

const TOTAL_NUM_OF_POKEMON = 3;
let pokemonArr = [];

async function fetchPokemonData() {
  const apiUrl = 'api/get_pokemon.php';
  const response = await fetch(apiUrl);

  if (!response.ok) {
    console.error(`Fetch error - Status: ${response.status}`);
    list.innerHTML = `<p>Error loading Pokémon. Server might be down.</p>`;
    return [];
  }

  const data = await response.json();

  if (data.error) {
      console.error("API returned an error:", data.error);
      list.innerHTML = `<p>Error from Pokémon API: ${data.error}</p>`;
      return [];
  }
  return data;
}

function populatePokemon(pokemonArray) {
  list.innerHTML = '';
  if (!pokemonArray || pokemonArray.length === 0) {
    if (list.innerHTML === '') {
        list.innerHTML = '<p>No Pokémon available or failed to load. Check console for errors.</p>';
    }
    return;
  }
  pokemonArray.forEach(pokemon => {
    const li = document.createElement('li');
    li.textContent = pokemon.name;
    li.className = 'poke-item';
    Object.keys(pokemon).forEach(key => {
        li.dataset[key] = pokemon[key];
    });
    li.addEventListener('click', () => toggleSelectMenu(li, pokemon));
    list.appendChild(li);
  });
}

function toggleSelectMenu(li, pokemon) {
  const pokemonId = pokemon.id;

  if (chosenPokemon.has(pokemonId)) {
    chosenPokemon.delete(pokemonId);
    li.classList.remove('selected');
  } 
  else {
    if (chosenPokemon.size >= TOTAL_NUM_OF_POKEMON) return;
    chosenPokemon.set(pokemonId, pokemon);
    li.classList.add('selected');
  }

  UpdateSelectMenu();
}

function UpdateSelectMenu() {
  const selectedCount = chosenPokemon.size;
  playButton.disabled = selectedCount !== TOTAL_NUM_OF_POKEMON;
  remainingCount.textContent = (TOTAL_NUM_OF_POKEMON - selectedCount).toString();
}

playButton.addEventListener('click', () => {
  if (chosenPokemon.size === TOTAL_NUM_OF_POKEMON) {
    const storeTeam = Array.from(chosenPokemon.values());
    localStorage.setItem('playerTeam', JSON.stringify(storeTeam));

    if (pokemonArr && pokemonArr.length > 0) {
        localStorage.setItem('allPokemonData', JSON.stringify(pokemonArr));
    }

    window.location.href = 'game.html';
  } 
  else {
    alert(`Please select 3 Pokémon.`);
  }
});

async function startGame() {
  pokemonArr = await fetchPokemonData();
  populatePokemon(pokemonArr);
  UpdateSelectMenu();
}

startGame();

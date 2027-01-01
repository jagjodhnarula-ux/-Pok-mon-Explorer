
const pokemonContainer = document.getElementById("pokemonContainer");
const message = document.getElementById("message");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const loadMoreButton = document.getElementById("loadMore");

let pokemonList = [];
let offset = 0;
const limit = 30;
let loading = false;

// LOAD POKEMON FROM POKEAPI
async function loadPokemon() {
    if (loading) return;

    loading = true;
    loadMoreButton.disabled = true;
    message.textContent = "Loading Pokémon...";

    try {
        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        const details = await Promise.all(
            data.results.map(async (pokemon) => {
                const res = await fetch(pokemon.url);

                if (!res.ok) {
                    throw new Error("Pokémon details failed");
                }

                return await res.json();
            })
        );

        pokemonList = [...pokemonList, ...details];
        offset += limit;

        filterPokemon();

    } catch (error) {
        message.textContent = "Unable to load Pokémon. Please try again!";
        console.error(error);

    } finally {
        loading = false;
        loadMoreButton.disabled = false;
    }
}

// DISPLAY POKEMON CARDS
function displayPokemon(list) {
    pokemonContainer.innerHTML = "";

    if (list.length === 0) {
        pokemonContainer.innerHTML = "<p>No Pokémon found!</p>";
        return;
    }

    list.forEach((pokemon) => {

        const types = pokemon.types.map(
            item => item.type.name
        );

        const cardColor = types.find(type =>
            ["fire", "water", "flying", "electric",
             "poison", "rock", "grass"].includes(type)
        ) || "";

        const image =
            pokemon.sprites.other?.["official-artwork"]?.front_default ||
            pokemon.sprites.front_default;

        // POKEMON STATS
        const stats = {};

        pokemon.stats.forEach(item => {
            stats[item.stat.name] = item.base_stat;
        });

        // HEIGHT AND WEIGHT CONVERSION
        const height = (pokemon.height / 10).toFixed(1);
        const weight = (pokemon.weight / 10).toFixed(1);

        const card = document.createElement("div");
        card.className = `pokemon-card ${cardColor}`;

        card.innerHTML = `
            <img src="${image || ""}" alt="${pokemon.name}">

            <h2>${pokemon.name}</h2>

            <p>#${String(pokemon.id).padStart(3, "0")}</p>

            <div>
                ${types.map(type =>
                    `<span class="type">${type}</span>`
                ).join("")}
            </div>

            <div class="pokemon-info">
                <p>📏 Height: <span>${height} m</span></p>
                <p>⚖️ Weight: <span>${weight} kg</span></p>
                <p>❤️ HP: <span>${stats.hp}</span></p>
                <p>⚔️ Attack: <span>${stats.attack}</span></p>
                <p>🛡️ Defense: <span>${stats.defense}</span></p>
                <p>⚡ Speed: <span>${stats.speed}</span></p>
            </div>
        `;

        pokemonContainer.appendChild(card);
    });
}

// SEARCH AND FILTER
function filterPokemon() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedType = typeFilter.value;

    const filteredPokemon = pokemonList.filter(pokemon => {

        const matchesName = pokemon.name.includes(searchText);

        const matchesType =
            selectedType === "all" ||
            pokemon.types.some(item =>
                item.type.name === selectedType
            );

        return matchesName && matchesType;
    });

    displayPokemon(filteredPokemon);

    message.textContent =
        `${filteredPokemon.length} Pokémon found`;
}

// SEARCH BUTTON
document.getElementById("searchBtn").addEventListener(
    "click",
    filterPokemon
);

// LIVE SEARCH
searchInput.addEventListener("input", filterPokemon);

// TYPE FILTER
typeFilter.addEventListener("change", filterPokemon);

// LOAD MORE BUTTON
loadMoreButton.addEventListener("click", loadPokemon);

// START WEBSITE
loadPokemon();

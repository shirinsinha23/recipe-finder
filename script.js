const searchBtn = document.querySelector("#searchBtn");
const searchInput = document.querySelector("#searchInput");
const results = document.querySelector("#results");
const errorMessage = document.querySelector("#errorMessage");

const modal = document.querySelector("#recipeModal");
const modalBody = document.querySelector("#modalBody");
const closeModal = document.querySelector("#closeModal");

const favoritesList = document.querySelector("#favoritesList");
const historyList = document.querySelector("#historyList");
const themeToggle = document.querySelector("#themeToggle");

const API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

// ========== LOAD FROM LOCALSTORAGE ==========
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let searchHistory = JSON.parse(localStorage.getItem("history")) || [];

displayFavorites();
displayHistory();

// ========== THEME LOAD ==========
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

// ========== SEARCH ==========
searchBtn.addEventListener("click", () => {
    const query = searchInput.value.trim();
    if (query) {
        fetchRecipes(query);
        addToHistory(query);
    }
});

// ========== FETCH RECIPES ==========
async function fetchRecipes(query) {
    try {
        errorMessage.textContent = "";
        results.innerHTML = "Loading...";

        const response = await fetch(API_URL + query);
        const data = await response.json();

        if (data.meals) {
            displayRecipes(data.meals);
        } else {
            results.innerHTML = "";
            errorMessage.textContent = "No recipes found.";
        }
    } catch {
        errorMessage.textContent = "Network error.";
    }
}

// ========== DISPLAY RECIPES ==========
function displayRecipes(meals) {
    results.innerHTML = "";

    meals.forEach(meal => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <img src="${meal.strMealThumb}">
            <h4>${meal.strMeal}</h4>
            <button class="viewBtn" data-id="${meal.idMeal}">👀 View Recipe</button>
            <button class="favBtn" data-id="${meal.idMeal}">❤️ Favorite</button>
        `;

        results.appendChild(card);
    });
}

// ========== RESULTS EVENTS (VIEW + FAV) ==========
results.addEventListener("click", (e) => {
    if (e.target.classList.contains("viewBtn")) {
        showRecipeDetails(e.target.dataset.id);
    }

    if (e.target.classList.contains("favBtn")) {
        addToFavorites(e.target.dataset.id);
    }
});

// ========== MODAL ==========
closeModal.addEventListener("click", () => {
    modal.classList.add("hidden");
});

async function showRecipeDetails(id) {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals[0];

    modalBody.innerHTML = `
        <h2>${meal.strMeal}</h2>
        <img src="${meal.strMealThumb}" width="100%">
        <p>${meal.strInstructions}</p>
    `;

    modal.classList.remove("hidden");
}

// ========== ADD TO FAVORITES ==========
async function addToFavorites(id) {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
    const data = await res.json();
    const meal = data.meals[0];

    if (!favorites.find(item => item.idMeal === meal.idMeal)) {
        favorites.push(meal);
        localStorage.setItem("favorites", JSON.stringify(favorites));
        displayFavorites();
    }
}

// ========== REMOVE FROM FAVORITES ==========
function removeFavorite(id) {
    favorites = favorites.filter(meal => meal.idMeal !== id);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    displayFavorites();
}

// ========== DISPLAY FAVORITES ==========
function displayFavorites() {
    favoritesList.innerHTML = "";

    favorites.forEach(meal => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <img src="${meal.strMealThumb}">
            <h4>${meal.strMeal}</h4>
            <button class="removeFav" data-id="${meal.idMeal}">❌ Remove</button>
        `;

        favoritesList.appendChild(card);
    });
}

// ========== FAVORITES REMOVE EVENT ==========
favoritesList.addEventListener("click", (e) => {
    if (e.target.classList.contains("removeFav")) {
        removeFavorite(e.target.dataset.id);
    }
});

// ========== SEARCH HISTORY ==========
function addToHistory(query) {
    searchHistory.unshift(query);
    localStorage.setItem("history", JSON.stringify(searchHistory));
    displayHistory();
}

function displayHistory() {
    historyList.innerHTML = "";

    searchHistory.forEach(item => {
        const span = document.createElement("span");
        span.textContent = item;
        span.onclick = () => fetchRecipes(item);
        historyList.appendChild(span);
    });
}

// ========== THEME TOGGLE ==========
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const theme = document.body.classList.contains("dark-mode") ? "dark" : "light";
    localStorage.setItem("theme", theme);
});

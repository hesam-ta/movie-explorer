import { API_TOKEN } from "./config.js";
let moviesFromStorage = localStorage.getItem("favoriteMovies");
let currentFavoriteMovies = [];
let allGenres = [];
let similarCurrentMovies = [];

let favoriteMovies = [];
if (moviesFromStorage) {
  favoriteMovies = JSON.parse(moviesFromStorage);
}

fetchGenres();
renderFavoriteMovies(favoriteMovies);

document.getElementById("favorites-grid").addEventListener("click", (e) => {
  let favoriteMovies = getMoviesFromStorage();
  let movieCard = e.target.closest(".movie-card");

  if (e.target.classList.contains("remove-favorite-button")) {
    const movieId = e.target.dataset.movieId;

    favoriteMovies = favoriteMovies.filter((movie) => {
      return movie.id != movieId;
    });

    localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));

    renderFavoriteMovies(favoriteMovies);
  } else if (movieCard) {
    let selectedFavoriteMovie = currentFavoriteMovies.find((movie) => {
      return movie.id == movieCard.dataset.movieId;
    });
    showMovieDetails(selectedFavoriteMovie);
  }
});

document.getElementById("modal-close").addEventListener("click", () => {
  const movieModal = document.getElementById("movie-modal");
  movieModal.classList.remove("active");
});

document.getElementById("movie-modal").addEventListener("click", (e) => {
  if (e.target.classList.contains("movie-modal")) {
    const movieModal = document.getElementById("movie-modal");
    movieModal.classList.remove("active");
  }
});

document.addEventListener("keydown", (e) => {
  const movieModal = document.getElementById("movie-modal");
  if (movieModal.classList.contains("active")) {
    if (e.key === "Escape") {
      movieModal.classList.remove("active");
    }
  }
});

document.getElementById("similar-movies").addEventListener("click", (e) => {
  const movieCard = e.target.closest(".similar-movie-card");
  if (movieCard) {
    const selectedSimilarMovie = similarCurrentMovies.find((movie) => {
      return movie.id == movieCard.dataset.movieId;
    });

    showMovieDetails(selectedSimilarMovie);
  }
});

function getMoviesFromStorage() {
  const moviesFromStorage = localStorage.getItem("favoriteMovies");

  let favoriteMovies;
  if (!moviesFromStorage) {
    favoriteMovies = [];
  } else {
    favoriteMovies = JSON.parse(moviesFromStorage);
  }

  return favoriteMovies;
}

function renderFavoriteMovies(favoriteMovies) {
  document.getElementById("favorites-count").textContent =
    favoriteMovies.length;

  document.getElementById("favorites-grid").textContent = "";

  currentFavoriteMovies = favoriteMovies;

  if (favoriteMovies.length === 0) {
    document.getElementById("empty-state").hidden = false;
  } else {
    document.getElementById("empty-state").hidden = true;
    favoriteMovies.forEach((movie) => {
      let date;
      if (movie.release_date) {
        date = movie.release_date.split("-");
      } else {
        date = ["Unknown"];
      }

      let src;
      if (movie.poster_path) {
        src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
      } else {
        src =
          "https://pikfree.ir/wp-content/uploads/edd/2023/12/movie-background-collage-Top.jpg";
      }

      const div = document.createElement("div");
      div.setAttribute("data-movie-id", movie.id);
      div.className = "movie-card";
      div.innerHTML = `<img src="${src}" alt="${movie.title}" class="movie-poster" />

            <div class="movie-info">
              <h3 class="movie-title">${movie.title}</h3>

              <div class="movie-meta">
                <span class="movie-year">${date[0]}</span>
                <span class="movie-rating">★ ${movie.vote_average.toFixed(1)}</span>
              </div>

              <button class="remove-favorite-button" data-movie-id="${movie.id}">
                Remove from Favorites
              </button>
            </div>`;
      document.getElementById("favorites-grid").appendChild(div);
    });
  }
}

function fetchGenres() {
  fetch("https://api.themoviedb.org/3/genre/movie/list?language=en", {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
    },
  })
    .then((result) => {
      return result.json();
    })
    .then((data) => {
      allGenres = data.genres;
    })
    .catch((err) => {
      console.log(err);
    });
}

function fetchSimilarMovies(selectedMovie) {
  const similarMoviesContainer = document.getElementById("similar-movies");

  similarMoviesContainer.textContent = "Loading similar movies...";
  similarCurrentMovies = [];

  fetch(`https://api.themoviedb.org/3/movie/${selectedMovie.id}/similar`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_TOKEN}`,
    },
  })
    .then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("مشکلی پیش آمد");
      }
    })
    .then((data) => {
      renderSimilarMovies(data.results);
    })
    .catch((err) => {
      console.log(err);
    });
}

function renderSimilarMovies(movies) {
  document.getElementById("similar-movies").textContent = "";

  similarCurrentMovies = movies;

  if (movies.length === 0) {
    document.getElementById("similar-movies").textContent = "No Similar Movies";
  } else {
    movies.forEach((movie) => {
      const div = document.createElement("div");
      div.className = "similar-movie-card";

      div.setAttribute("data-movie-id", movie.id);

      let src;
      if (movie.poster_path) {
        src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
      } else {
        src =
          "https://pikfree.ir/wp-content/uploads/edd/2023/12/movie-background-collage-Top.jpg";
      }

      div.innerHTML = `<img
                    src="${src}"
                    alt="${movie.title}"
                  />

                  <div class="similar-movie-info">
                    <h4>${movie.title}</h4>
                    <span class="similar-movie-rating">★ ${movie.vote_average.toFixed(1)}</span>
                  </div>`;
      document.getElementById("similar-movies").appendChild(div);
    });
  }
}

function showMovieDetails(movie) {
  const movieModal = document.getElementById("movie-modal");
  movieModal.classList.add("active");

  movieModal.querySelector("#detail-poster").src =
    `https://image.tmdb.org/t/p/w500${movie.poster_path}`;

  movieModal.querySelector("#detail-title").textContent = movie.title;

  movieModal.querySelector("#detail-date").textContent = movie.release_date;

  movieModal.querySelector("#detail-rating").textContent = movie.vote_average;

  movieModal.querySelector("#detail-overview").textContent = movie.overview;

  let genresOfMovie = allGenres.filter((genre) => {
    return movie.genre_ids.includes(genre.id);
  });

  genresOfMovie = genresOfMovie.map((genre) => {
    return genre.name;
  });

  genresOfMovie = genresOfMovie.join(" _ ");

  movieModal.querySelector("#detail-genres").textContent = genresOfMovie;

  fetchSimilarMovies(movie);
}

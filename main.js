import { API_TOKEN } from "./config.js";
let currentPage = 1;
let totalPages = 1;
let prevPage = 1;
let currentSearchQuery = "";
let isLoading = false;
let currentMovies = [];
let currentSort = "popularity.desc";
let allMovies = [];
let currentGenre = "";
let allGenres = [];
let similarCurrentMovies = [];

fetchGenres();
document.getElementById("genre-filter").addEventListener("change", (e) => {
  currentGenre = e.target.value;

  applyFilters(currentGenre);
});

updateFavoritresCount();
fetchPopularMovies();

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (isLoading) {
    return;
  }
  const searchInput = document.getElementById("search-input").value.trim();

  if (searchInput === "") {
    console.log("لطفا یک مقدار معتبر وارد کنید");
  } else {
    currentPage = 1;
    currentSearchQuery = searchInput;
    fetchSearchMovies();
  }
});

document.getElementById("next-page").addEventListener("click", () => {
  if (isLoading) {
    return;
  }
  if (currentPage >= totalPages) {
    return;
  } else {
    prevPage = currentPage;
    currentPage += 1;
    if (currentSearchQuery !== "") {
      fetchSearchMovies();
    } else {
      fetchPopularMovies();
    }
  }
});

document.getElementById("prev-page").addEventListener("click", () => {
  if (isLoading) {
    return;
  }

  if (currentPage === 1) {
    return;
  } else {
    prevPage = currentPage;
    currentPage -= 1;
    if (currentSearchQuery !== "") {
      fetchSearchMovies();
    } else {
      fetchPopularMovies();
    }
  }
});

document.getElementById("movies-grid").addEventListener("click", (e) => {
  let favoriteButton = e.target.closest(".favorite-button");
  let movieCard = e.target.closest(".movie-card");

  let favoriteMovies = getMoviesFromStorage();
  if (favoriteButton) {
    const selectedMovie = currentMovies.find((movie) => {
      return movie.id == favoriteButton.dataset.movieId;
    });
    let isFavorite = favoriteMovies.some((favoriteMovie) => {
      return favoriteMovie.id == favoriteButton.dataset.movieId;
    });
    if (!isFavorite) {
      addMoviesToStorage(selectedMovie);
      favoriteButton.textContent = "Remove from Favorites";
      updateFavoritresCount();
    } else {
      favoriteMovies = favoriteMovies.filter((movie) => {
        return movie.id != favoriteButton.dataset.movieId;
      });
      localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));
      favoriteButton.textContent = "♡ Add to Favorites";
      updateFavoritresCount();
    }
  } else if (movieCard) {
    const selectedMovie = currentMovies.find((movie) => {
      return movie.id == movieCard.dataset.movieId;
    });

    showMovieDetails(selectedMovie);
  }
});

document.getElementById("sort-filter").addEventListener("change", (e) => {
  currentSort = e.target.value;

  applyFilters(currentGenre);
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

document.getElementById("similar-movies").addEventListener("click", (e) => {
  const movieCard = e.target.closest(".similar-movie-card");
  if (movieCard) {
    const selectedSimilarMovie = similarCurrentMovies.find((movie) => {
      return movie.id == movieCard.dataset.movieId;
    });

    showMovieDetails(selectedSimilarMovie);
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

function fetchPopularMovies() {
  isLoading = true;
  setLoading();

  fetch(`https://api.themoviedb.org/3/movie/popular?page=${currentPage}`, {
    method: "GET",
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
      console.log(data);

      currentPage = data.page;
      totalPages = data.total_pages;

      allMovies = data.results;

      applyFilters(currentGenre);
      updatePagination();
    })
    .catch((err) => {
      currentPage = prevPage;
      console.log(err);
    })
    .finally(() => {
      isLoading = false;
      setLoading();
    });
}

function fetchSearchMovies() {
  isLoading = true;
  setLoading();
  fetch(
    `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(currentSearchQuery)}&include_adult=false&language=en-US&page=${currentPage}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_TOKEN}`,
      },
    },
  )
    .then((res) => {
      if (res.ok) {
        return res.json();
      } else {
        throw new Error("مشکلی پیش آمد");
      }
    })
    .then((data) => {
      console.log(data);

      if (data.results.length === 0) {
        document.getElementById("movies-grid").innerHTML = "";
        const status = document.createElement("p");
        status.textContent = "Nothing Found";
        document.getElementById("movies-grid").appendChild(status);

        currentPage = 1;
        totalPages = 0;

        updatePagination();

        allMovies = [];
      } else {
        currentPage = data.page;
        totalPages = data.total_pages;

        allMovies = data.results;

        applyFilters(currentGenre);
        updatePagination();
      }
    })
    .catch((err) => {
      currentPage = prevPage;
      console.log(err);
    })
    .finally(() => {
      isLoading = false;
      setLoading();
    });
}

function renderMovies(data) {
  document.getElementById("movies-grid").innerHTML = "";

  currentMovies = data.results;

  let favoriteMovies = getMoviesFromStorage();

  currentMovies.forEach((movie) => {
    const isFavorite = favoriteMovies.some((favoriteMovie) => {
      return favoriteMovie.id == movie.id;
    });

    const btn = document.createElement("button");
    btn.setAttribute("data-movie-id", movie.id);
    btn.className = "favorite-button";

    if (!isFavorite) {
      btn.textContent = "♡ Add to Favorites";
    } else {
      btn.textContent = "Remove from Favorites";
    }

    const movieCard = document.createElement("div");
    movieCard.className = "movie-card";

    movieCard.setAttribute("data-movie-id", movie.id);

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

    movieCard.innerHTML = `
    <img
      src="${src}"
      alt="${movie.title}"
      class="movie-poster"
    />

    <div class="movie-info">
      <h3 class="movie-title">${movie.title}</h3>

      <div class="movie-meta">
        <span class="movie-year">${date[0]}</span>
        <span class="movie-rating">★ ${movie.vote_average.toFixed(1)}</span>
      </div>

    </div>
  `;

    movieCard.querySelector(".movie-info").appendChild(btn);

    document.getElementById("movies-grid").appendChild(movieCard);
  });
}

function updatePagination() {
  const prevBtn = document.getElementById("prev-page");
  const nextBtn = document.getElementById("next-page");

  if (isLoading === true) {
    prevBtn.disabled = true;
    nextBtn.disabled = true;
  } else if (totalPages === 0) {
    prevBtn.disabled = true;
    nextBtn.disabled = true;

    document.getElementById("page-info").textContent = "0 of 0";
  } else {
    prevBtn.disabled = currentPage === 1;

    nextBtn.disabled = currentPage >= totalPages;

    document.getElementById("page-info").textContent =
      `${currentPage} of ${totalPages}`;
  }
}

function setLoading() {
  const loading = document.getElementById("loading");
  if (isLoading) {
    loading.classList.add("active");

    document.getElementById("next-page").disabled = true;
    document.getElementById("prev-page").disabled = true;
  } else {
    loading.classList.remove("active");

    updatePagination();
  }
}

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

function addMoviesToStorage(selectedMovie) {
  let favoriteMovies = getMoviesFromStorage();

  const exists = favoriteMovies.some((movie) => {
    return movie.id == selectedMovie.id;
  });

  if (exists) {
    return;
  }

  favoriteMovies.push(selectedMovie);

  localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));
}

function updateFavoritresCount() {
  let favoriteMovies = getMoviesFromStorage();

  let favoriteMoviesCount = favoriteMovies.length;

  document.getElementById("favorites-count").textContent = favoriteMoviesCount;
}

function sortMovies(movies) {
  const sortedMovies = [...movies];
  if (currentSort === "vote_average.desc") {
    sortedMovies.sort((a, b) => {
      return b.vote_average - a.vote_average;
    });
  } else if (currentSort === "popularity.desc") {
    sortedMovies.sort((a, b) => {
      return b.popularity - a.popularity;
    });
  } else {
    sortedMovies.sort((a, b) => {
      if (!a.release_date) {
        return 1;
      } else if (!b.release_date) {
        return -1;
      } else {
        return (
          new Date(b.release_date).getTime() -
          new Date(a.release_date).getTime()
        );
      }
    });
  }

  return sortedMovies;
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

      data.genres.forEach((genre) => {
        let option = document.createElement("option");
        option.value = genre.id;
        option.textContent = genre.name;
        document.getElementById("genre-filter").appendChild(option);
      });
    })
    .catch((err) => {
      console.log(err);
    });
}

function applyFilters(currentGenre) {
  let currentMoviesByGenres;
  if (currentGenre === "") {
    currentMoviesByGenres = allMovies;
  } else {
    currentMoviesByGenres = allMovies.filter((movie) => {
      return movie.genre_ids.includes(Number(currentGenre));
    });
  }

  renderMovies({ results: sortMovies(currentMoviesByGenres) });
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

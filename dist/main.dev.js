"use strict";

var _config = require("./config.js");

function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _nonIterableSpread(); }

function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance"); }

function _iterableToArray(iter) { if (Symbol.iterator in Object(iter) || Object.prototype.toString.call(iter) === "[object Arguments]") return Array.from(iter); }

function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = new Array(arr.length); i < arr.length; i++) { arr2[i] = arr[i]; } return arr2; } }

var currentPage = 1;
var totalPages = 1;
var prevPage = 1;
var currentSearchQuery = "";
var isLoading = false;
var currentMovies = [];
var currentSort = "popularity.desc";
var allMovies = [];
var currentGenre = "";
var allGenres = [];
var similarCurrentMovies = [];
fetchGenres();
document.getElementById("genre-filter").addEventListener("change", function (e) {
  currentGenre = e.target.value;
  applyFilters(currentGenre);
});
updateFavoritresCount();
fetchPopularMovies();
document.getElementById("search-form").addEventListener("submit", function (e) {
  e.preventDefault();

  if (isLoading) {
    return;
  }

  var searchInput = document.getElementById("search-input").value.trim();

  if (searchInput === "") {
    console.log("لطفا یک مقدار معتبر وارد کنید");
  } else {
    currentPage = 1;
    currentSearchQuery = searchInput;
    fetchSearchMovies();
  }
});
document.getElementById("next-page").addEventListener("click", function () {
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
document.getElementById("prev-page").addEventListener("click", function () {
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
document.getElementById("movies-grid").addEventListener("click", function (e) {
  var favoriteButton = e.target.closest(".favorite-button");
  var movieCard = e.target.closest(".movie-card");
  var favoriteMovies = getMoviesFromStorage();

  if (favoriteButton) {
    var selectedMovie = currentMovies.find(function (movie) {
      return movie.id == favoriteButton.dataset.movieId;
    });
    var isFavorite = favoriteMovies.some(function (favoriteMovie) {
      return favoriteMovie.id == favoriteButton.dataset.movieId;
    });

    if (!isFavorite) {
      addMoviesToStorage(selectedMovie);
      favoriteButton.textContent = "Remove from Favorites";
      updateFavoritresCount();
    } else {
      favoriteMovies = favoriteMovies.filter(function (movie) {
        return movie.id != favoriteButton.dataset.movieId;
      });
      localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));
      favoriteButton.textContent = "♡ Add to Favorites";
      updateFavoritresCount();
    }
  } else if (movieCard) {
    var _selectedMovie = currentMovies.find(function (movie) {
      return movie.id == movieCard.dataset.movieId;
    });

    showMovieDetails(_selectedMovie);
  }
});
document.getElementById("sort-filter").addEventListener("change", function (e) {
  currentSort = e.target.value;
  applyFilters(currentGenre);
});
document.getElementById("modal-close").addEventListener("click", function () {
  var movieModal = document.getElementById("movie-modal");
  movieModal.classList.remove("active");
});
document.getElementById("movie-modal").addEventListener("click", function (e) {
  if (e.target.classList.contains("movie-modal")) {
    var movieModal = document.getElementById("movie-modal");
    movieModal.classList.remove("active");
  }
});
document.getElementById("similar-movies").addEventListener("click", function (e) {
  var movieCard = e.target.closest(".similar-movie-card");

  if (movieCard) {
    var selectedSimilarMovie = similarCurrentMovies.find(function (movie) {
      return movie.id == movieCard.dataset.movieId;
    });
    showMovieDetails(selectedSimilarMovie);
  }
});
document.addEventListener("keydown", function (e) {
  var movieModal = document.getElementById("movie-modal");

  if (movieModal.classList.contains("active")) {
    if (e.key === "Escape") {
      movieModal.classList.remove("active");
    }
  }
});

function fetchPopularMovies() {
  isLoading = true;
  setLoading();
  fetch("https://api.themoviedb.org/3/movie/popular?page=".concat(currentPage), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer ".concat(_config.API_TOKEN)
    }
  }).then(function (res) {
    if (res.ok) {
      return res.json();
    } else {
      throw new Error("مشکلی پیش آمد");
    }
  }).then(function (data) {
    console.log(data);
    currentPage = data.page;
    totalPages = data.total_pages;
    allMovies = data.results;
    applyFilters(currentGenre);
    updatePagination();
  })["catch"](function (err) {
    currentPage = prevPage;
    console.log(err);
  })["finally"](function () {
    isLoading = false;
    setLoading();
  });
}

function fetchSearchMovies() {
  isLoading = true;
  setLoading();
  fetch("https://api.themoviedb.org/3/search/movie?query=".concat(encodeURIComponent(currentSearchQuery), "&include_adult=false&language=en-US&page=").concat(currentPage), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer ".concat(_config.API_TOKEN)
    }
  }).then(function (res) {
    if (res.ok) {
      return res.json();
    } else {
      throw new Error("مشکلی پیش آمد");
    }
  }).then(function (data) {
    console.log(data);

    if (data.results.length === 0) {
      document.getElementById("movies-grid").innerHTML = "";
      var status = document.createElement("p");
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
  })["catch"](function (err) {
    currentPage = prevPage;
    console.log(err);
  })["finally"](function () {
    isLoading = false;
    setLoading();
  });
}

function renderMovies(data) {
  document.getElementById("movies-grid").innerHTML = "";
  currentMovies = data.results;
  var favoriteMovies = getMoviesFromStorage();
  currentMovies.forEach(function (movie) {
    var isFavorite = favoriteMovies.some(function (favoriteMovie) {
      return favoriteMovie.id == movie.id;
    });
    var btn = document.createElement("button");
    btn.setAttribute("data-movie-id", movie.id);
    btn.className = "favorite-button";

    if (!isFavorite) {
      btn.textContent = "♡ Add to Favorites";
    } else {
      btn.textContent = "Remove from Favorites";
    }

    var movieCard = document.createElement("div");
    movieCard.className = "movie-card";
    movieCard.setAttribute("data-movie-id", movie.id);
    var date;

    if (movie.release_date) {
      date = movie.release_date.split("-");
    } else {
      date = ["Unknown"];
    }

    var src;

    if (movie.poster_path) {
      src = "https://image.tmdb.org/t/p/w500".concat(movie.poster_path);
    } else {
      src = "https://pikfree.ir/wp-content/uploads/edd/2023/12/movie-background-collage-Top.jpg";
    }

    movieCard.innerHTML = "\n    <img\n      src=\"".concat(src, "\"\n      alt=\"").concat(movie.title, "\"\n      class=\"movie-poster\"\n    />\n\n    <div class=\"movie-info\">\n      <h3 class=\"movie-title\">").concat(movie.title, "</h3>\n\n      <div class=\"movie-meta\">\n        <span class=\"movie-year\">").concat(date[0], "</span>\n        <span class=\"movie-rating\">\u2605 ").concat(movie.vote_average.toFixed(1), "</span>\n      </div>\n\n    </div>\n  ");
    movieCard.querySelector(".movie-info").appendChild(btn);
    document.getElementById("movies-grid").appendChild(movieCard);
  });
}

function updatePagination() {
  var prevBtn = document.getElementById("prev-page");
  var nextBtn = document.getElementById("next-page");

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
    document.getElementById("page-info").textContent = "".concat(currentPage, " of ").concat(totalPages);
  }
}

function setLoading() {
  var loading = document.getElementById("loading");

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
  var moviesFromStorage = localStorage.getItem("favoriteMovies");
  var favoriteMovies;

  if (!moviesFromStorage) {
    favoriteMovies = [];
  } else {
    favoriteMovies = JSON.parse(moviesFromStorage);
  }

  return favoriteMovies;
}

function addMoviesToStorage(selectedMovie) {
  var favoriteMovies = getMoviesFromStorage();
  var exists = favoriteMovies.some(function (movie) {
    return movie.id == selectedMovie.id;
  });

  if (exists) {
    return;
  }

  favoriteMovies.push(selectedMovie);
  localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));
}

function updateFavoritresCount() {
  var favoriteMovies = getMoviesFromStorage();
  var favoriteMoviesCount = favoriteMovies.length;
  document.getElementById("favorites-count").textContent = favoriteMoviesCount;
}

function sortMovies(movies) {
  var sortedMovies = _toConsumableArray(movies);

  if (currentSort === "vote_average.desc") {
    sortedMovies.sort(function (a, b) {
      return b.vote_average - a.vote_average;
    });
  } else if (currentSort === "popularity.desc") {
    sortedMovies.sort(function (a, b) {
      return b.popularity - a.popularity;
    });
  } else {
    sortedMovies.sort(function (a, b) {
      if (!a.release_date) {
        return 1;
      } else if (!b.release_date) {
        return -1;
      } else {
        return new Date(b.release_date).getTime() - new Date(a.release_date).getTime();
      }
    });
  }

  return sortedMovies;
}

function fetchGenres() {
  fetch("https://api.themoviedb.org/3/genre/movie/list?language=en", {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer ".concat(_config.API_TOKEN)
    }
  }).then(function (result) {
    return result.json();
  }).then(function (data) {
    allGenres = data.genres;
    data.genres.forEach(function (genre) {
      var option = document.createElement("option");
      option.value = genre.id;
      option.textContent = genre.name;
      document.getElementById("genre-filter").appendChild(option);
    });
  })["catch"](function (err) {
    console.log(err);
  });
}

function applyFilters(currentGenre) {
  var currentMoviesByGenres;

  if (currentGenre === "") {
    currentMoviesByGenres = allMovies;
  } else {
    currentMoviesByGenres = allMovies.filter(function (movie) {
      return movie.genre_ids.includes(Number(currentGenre));
    });
  }

  renderMovies({
    results: sortMovies(currentMoviesByGenres)
  });
}

function fetchSimilarMovies(selectedMovie) {
  var similarMoviesContainer = document.getElementById("similar-movies");
  similarMoviesContainer.textContent = "Loading similar movies...";
  similarCurrentMovies = [];
  fetch("https://api.themoviedb.org/3/movie/".concat(selectedMovie.id, "/similar"), {
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer ".concat(_config.API_TOKEN)
    }
  }).then(function (res) {
    if (res.ok) {
      return res.json();
    } else {
      throw new Error("مشکلی پیش آمد");
    }
  }).then(function (data) {
    renderSimilarMovies(data.results);
  })["catch"](function (err) {
    console.log(err);
  });
}

function renderSimilarMovies(movies) {
  document.getElementById("similar-movies").textContent = "";
  similarCurrentMovies = movies;

  if (movies.length === 0) {
    document.getElementById("similar-movies").textContent = "No Similar Movies";
  } else {
    movies.forEach(function (movie) {
      var div = document.createElement("div");
      div.className = "similar-movie-card";
      div.setAttribute("data-movie-id", movie.id);
      var src;

      if (movie.poster_path) {
        src = "https://image.tmdb.org/t/p/w500".concat(movie.poster_path);
      } else {
        src = "https://pikfree.ir/wp-content/uploads/edd/2023/12/movie-background-collage-Top.jpg";
      }

      div.innerHTML = "<img\n                    src=\"".concat(src, "\"\n                    alt=\"").concat(movie.title, "\"\n                  />\n\n                  <div class=\"similar-movie-info\">\n                    <h4>").concat(movie.title, "</h4>\n                    <span class=\"similar-movie-rating\">\u2605 ").concat(movie.vote_average.toFixed(1), "</span>\n                  </div>");
      document.getElementById("similar-movies").appendChild(div);
    });
  }
}

function showMovieDetails(movie) {
  var movieModal = document.getElementById("movie-modal");
  movieModal.classList.add("active");
  movieModal.querySelector("#detail-poster").src = "https://image.tmdb.org/t/p/w500".concat(movie.poster_path);
  movieModal.querySelector("#detail-title").textContent = movie.title;
  movieModal.querySelector("#detail-date").textContent = movie.release_date;
  movieModal.querySelector("#detail-rating").textContent = movie.vote_average;
  movieModal.querySelector("#detail-overview").textContent = movie.overview;
  var genresOfMovie = allGenres.filter(function (genre) {
    return movie.genre_ids.includes(genre.id);
  });
  genresOfMovie = genresOfMovie.map(function (genre) {
    return genre.name;
  });
  genresOfMovie = genresOfMovie.join(" _ ");
  movieModal.querySelector("#detail-genres").textContent = genresOfMovie;
  fetchSimilarMovies(movie);
}
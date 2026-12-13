"use strict";

var _config = require("./config.js");

var moviesFromStorage = localStorage.getItem("favoriteMovies");
var currentFavoriteMovies = [];
var allGenres = [];
var similarCurrentMovies = [];
var favoriteMovies = [];

if (moviesFromStorage) {
  favoriteMovies = JSON.parse(moviesFromStorage);
}

fetchGenres();
renderFavoriteMovies(favoriteMovies);
document.getElementById("favorites-grid").addEventListener("click", function (e) {
  var favoriteMovies = getMoviesFromStorage();
  var movieCard = e.target.closest(".movie-card");

  if (e.target.classList.contains("remove-favorite-button")) {
    var movieId = e.target.dataset.movieId;
    favoriteMovies = favoriteMovies.filter(function (movie) {
      return movie.id != movieId;
    });
    localStorage.setItem("favoriteMovies", JSON.stringify(favoriteMovies));
    renderFavoriteMovies(favoriteMovies);
  } else if (movieCard) {
    var selectedFavoriteMovie = currentFavoriteMovies.find(function (movie) {
      return movie.id == movieCard.dataset.movieId;
    });
    showMovieDetails(selectedFavoriteMovie);
  }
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
document.addEventListener("keydown", function (e) {
  var movieModal = document.getElementById("movie-modal");

  if (movieModal.classList.contains("active")) {
    if (e.key === "Escape") {
      movieModal.classList.remove("active");
    }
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

function renderFavoriteMovies(favoriteMovies) {
  document.getElementById("favorites-count").textContent = favoriteMovies.length;
  document.getElementById("favorites-grid").textContent = "";
  currentFavoriteMovies = favoriteMovies;

  if (favoriteMovies.length === 0) {
    document.getElementById("empty-state").hidden = false;
  } else {
    document.getElementById("empty-state").hidden = true;
    favoriteMovies.forEach(function (movie) {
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

      var div = document.createElement("div");
      div.setAttribute("data-movie-id", movie.id);
      div.className = "movie-card";
      div.innerHTML = "<img src=\"".concat(src, "\" alt=\"").concat(movie.title, "\" class=\"movie-poster\" />\n\n            <div class=\"movie-info\">\n              <h3 class=\"movie-title\">").concat(movie.title, "</h3>\n\n              <div class=\"movie-meta\">\n                <span class=\"movie-year\">").concat(date[0], "</span>\n                <span class=\"movie-rating\">\u2605 ").concat(movie.vote_average.toFixed(1), "</span>\n              </div>\n\n              <button class=\"remove-favorite-button\" data-movie-id=\"").concat(movie.id, "\">\n                Remove from Favorites\n              </button>\n            </div>");
      document.getElementById("favorites-grid").appendChild(div);
    });
  }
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
  })["catch"](function (err) {
    console.log(err);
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
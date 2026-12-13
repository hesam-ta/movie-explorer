# Movie Explorer 🎬

A movie discovery web application built with **Vanilla JavaScript**, **HTML**, and **CSS**, powered by the [TMDB API](https://www.themoviedb.org/).

Movie Explorer allows users to discover popular movies, search for their favorite titles, explore different genres, and manage a personal list of favorite movies.

## ✨ Features

- **Discover Movies:** Browse popular movies using real-time data from TMDB.
- **Movie Search:** Search for movies by title.
- **Genre Filtering:** Filter movies by their genres.
- **Sorting:** Sort movies by popularity, rating, and release date.
- **Pagination:** Navigate through multiple pages of movie results.
- **Movie Favorites:** Add and remove movies from your favorites list.
- **Persistent Storage:** Save favorite movies using the browser's Local Storage.
- **Favorites Page:** View and manage your saved movies on a dedicated page.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- TMDB API
- Fetch API
- JavaScript Modules
- Browser Local Storage

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/movie-explorer.git
```

### 2. Navigate to the Project Directory

```bash
cd movie-explorer
```

### 3. Configure the TMDB API

This project requires a TMDB API Read Access Token.

- Create an account on [TMDB](https://www.themoviedb.org/).
- Get your API Read Access Token from your TMDB account settings.
- Create a `config.js` file in the project's root directory.
- Add the following code and replace the placeholder with your token:

```javascript
export const API_TOKEN = "YOUR_TMDB_API_READ_ACCESS_TOKEN";
```

You can also use `config.example.js` as a reference.

**Note:** Never commit your actual API credentials to a public repository.

### 4. Run the Application

Open the project using a local development server, such as the **Live Server** extension in Visual Studio Code.

Since the project uses JavaScript modules, running it through a local HTTP server is recommended instead of opening the HTML file directly.

## 📂 Project Structure

The project uses a simple structure with separate HTML, CSS, and JavaScript files.

- `index.html` – Main movie discovery page.
- `favorites.html` – User's favorite movies page.
- `main.js` – Main application logic.
- `config.js` – Local API configuration (not included in the repository).
- `config.example.js` – Example API configuration.

## 🎥 API & Data Attribution

Movie data and images are provided by [The Movie Database (TMDB)](https://www.themoviedb.org/).

This product uses the TMDB API but is not endorsed or certified by TMDB.

## 📌 Future Improvements

- Improve the movie details experience.
- Enhance the user interface and overall user experience.
- Add more advanced movie discovery and filtering options.

## 📄 License

This project's source code is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

Movie data, images, and TMDB branding are subject to their respective terms and policies.

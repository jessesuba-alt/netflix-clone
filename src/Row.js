import React, { useState, useEffect } from 'react';
import axios from './axios';
import './Row.css';
import YouTube from 'react-youtube';
import movieTrailer from 'movie-trailer';

const base_url = "https://image.tmdb.org/t/p/original/";

function Row({ title, fetchUrl, isLargeRow }) {
    const [movies, setMovies] = useState([]);
    const [trailerUrl, setTrailerUrl] = useState("");

    useEffect(() => {
        async function fetchData() {
            try {
                const request = await axios.get(fetchUrl);
                setMovies(request.data.results);
                return request;
            } catch (error) {
                console.error("Could not fetch data", error);
            }
        }
        fetchData();
    }, [fetchUrl]); 

    const handleClick = (movie) => {
        if (trailerUrl) {
            setTrailerUrl("");
        } else {
            // Updated search to include title and original_name for better accuracy
            const movieName = movie?.title || movie?.name || movie?.original_name || "";
            
            movieTrailer(movieName)
                .then((url) => {
                    if (url) {
                        const urlParams = new URLSearchParams(new URL(url).search);
                        // This grabs the "v" parameter from the YouTube URL (the video ID)
                        setTrailerUrl(urlParams.get("v"));
                    } else {
                        console.log("No trailer found for: " + movieName);
                    }
                })
                .catch((error) => console.log("Trailer Error:", error));
        }
    };

    const opts = {
        height: "390",
        width: "100%",
        playerVars: {
            // https://developers.google.com/youtube/player_parameters
            autoplay: 1,
        },
    };  

    return (
        <div className="row">
            <h2>{title}</h2>

            <div className="row__posters">
                {movies.map((movie) => (
                    ((isLargeRow && movie.poster_path) || (!isLargeRow && movie.backdrop_path)) && (
                        <img
                            key={movie.id}
                            onClick={() => handleClick(movie)}
                            className={`row__poster ${isLargeRow ? "row__posterLarge" : ""}`}
                            src={`${base_url}${
                                isLargeRow ? movie.poster_path : movie.backdrop_path
                            }`}
                            alt={movie?.title || movie?.name || movie?.original_name}
                        />
                    )
                ))}
            </div>
            
            {/* The prop MUST be videoId (not video) for react-youtube to work */}
            {trailerUrl && <YouTube videoId={trailerUrl} opts={opts} />}
        </div>
    );
}

export default Row;
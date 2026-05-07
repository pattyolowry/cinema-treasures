import {
  TmdbMovieDetails,
  TmdbSearchResults,
  TmdbMovieCredits,
  TmdbReleaseResults,
} from "../types";
import config from "../utils/config";
import axios from "axios";
import { externalApiRequestsTotal } from "./metricService";

const baseUrl = "https://api.themoviedb.org/3";

const apiConfig = {
  headers: { Authorization: `Bearer ${config.TMDB_API_KEY}` },
};

const searchMovie = async (text: string) => {
  const endpoint = `/search/movie?query=${encodeURIComponent(text)}`;
  return await sendRequest(endpoint, "/search/movie");
};

const getMovieDetails = async (id: string) => {
  const endpoint = `/movie/${id}`;
  return await sendRequest(endpoint, "/movie/:id");
};

const getMovieCredits = async (id: string) => {
  const { data } = await axios.get<TmdbMovieCredits>(
    `${baseUrl}/movie/${id}/credits`,
    apiConfig,
  );

  return data;
};

const getReleaseDates = async (id: string) => {
  const { data } = await axios.get<TmdbReleaseResults>(
    `${baseUrl}/movie/${id}/release_dates`,
    apiConfig,
  );

  return data;
};

async function sendRequest(endpoint: string, label: string) {
  try {
    const response = await axios.get<
      | TmdbSearchResults
      | TmdbMovieDetails
      | TmdbMovieCredits
      | TmdbReleaseResults
    >(`${baseUrl}${endpoint}`, apiConfig);

    externalApiRequestsTotal.inc({
      service: "tmdb",
      endpoint: label,
      status_code: response.status,
    });

    return response.data;
  } catch (error) {
    let statusCode;
    if (axios.isAxiosError(error)) {
      statusCode = error.response?.status;
    } else {
      statusCode = "500";
    }
    externalApiRequestsTotal.inc({
      service: "tmdb",
      endpoint: label,
      status_code: statusCode,
    });

    console.log("error fetching tmdb data");
    return { error: "error fetching tmdb data" };
  }
}

export default {
  searchMovie,
  getMovieDetails,
  getMovieCredits,
  getReleaseDates,
};

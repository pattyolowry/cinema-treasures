import {
  TmdbMovieDetails,
  TmdbSearchResults,
  TmdbMovieCredits,
  TmdbReleaseResults,
} from "../types";
import config from "../utils/config";
import axios from "axios";
import {
  externalApiRequestsTotal,
  externalApiRequestsDuration,
} from "./metricService";
import { logger } from "../utils/logger";

const baseUrl = "https://api.themoviedb.org/3";

const apiConfig = {
  headers: { Authorization: `Bearer ${config.TMDB_API_KEY}` },
};

const searchMovie = async (text: string) => {
  const endpoint = `/search/movie?query=${encodeURIComponent(text)}`;
  return await sendRequest<TmdbSearchResults>(endpoint, "/search/movie");
};

const getMovieDetails = async (id: string) => {
  const endpoint = `/movie/${id}`;
  return await sendRequest<TmdbMovieDetails>(endpoint, "/movie/:id");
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

async function sendRequest<T>(endpoint: string, label: string) {
  const start = process.hrtime.bigint();
  try {
    const response = await axios.get<T>(`${baseUrl}${endpoint}`, apiConfig);

    const labels = {
      service: "tmdb",
      endpoint: label,
      status_code: response.status,
    };

    externalApiRequestsTotal.inc(labels);

    // Record request duration in seconds from nanoseconds
    const durationNs = process.hrtime.bigint() - start;
    const durationSec = Number(durationNs) / 1e9;
    externalApiRequestsDuration.observe(labels, durationSec);

    return response.data;
  } catch (err) {
    let statusCode;
    if (axios.isAxiosError(err)) {
      statusCode = err.response?.status;
    } else {
      statusCode = "500";
    }

    const labels = {
      service: "tmdb",
      endpoint: label,
      status_code: statusCode,
    };
    externalApiRequestsTotal.inc(labels);

    // Record request duration in seconds from nanoseconds
    const durationNs = process.hrtime.bigint() - start;
    const durationSec = Number(durationNs) / 1e9;
    externalApiRequestsDuration.observe(labels, durationSec);

    logger.error({ err }, "error fetching tmdb data");
    return { error: "error fetching tmdb data" };
  }
}

export default {
  searchMovie,
  getMovieDetails,
  getMovieCredits,
  getReleaseDates,
};

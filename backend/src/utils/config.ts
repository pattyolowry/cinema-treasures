import "dotenv/config";

const PORT = process.env.PORT || 3003;
const METRICS_PORT = process.env.METRICS_PORT || 9091;
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const AWS_REGION = process.env.AWS_REGION;
const SQS_QUEUE_URL = process.env.SQS_QUEUE_URL;
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL;
const OMDB_API_KEY = process.env.OMDB_API_KEY;
const METRICS_API_TOKEN = process.env.METRICS_API_TOKEN;
const LOKI_HOST = process.env.LOKI_HOST;
const LOKI_USERNAME = process.env.LOKI_USERNAME;
const LOKI_TOKEN = process.env.LOKI_TOKEN;

const MONGODB_URI =
  process.env.NODE_ENV === "test"
    ? process.env.TEST_MONGODB_URI
    : process.env.MONGODB_URI;

const JWT_SECRET =
  process.env.NODE_ENV === "test"
    ? process.env.TEST_JWT_SECRET
    : process.env.JWT_SECRET;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI environment variable is not defined");
}

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is not defined");
}

export default {
  MONGODB_URI,
  PORT,
  METRICS_PORT,
  JWT_SECRET,
  TMDB_API_KEY,
  AWS_REGION,
  SQS_QUEUE_URL,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY,
  SUPPORT_EMAIL,
  OMDB_API_KEY,
  METRICS_API_TOKEN,
  LOKI_HOST,
  LOKI_USERNAME,
  LOKI_TOKEN,
};

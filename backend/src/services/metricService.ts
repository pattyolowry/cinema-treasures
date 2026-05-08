import client from "prom-client";

// Create a registry to hold all metrics
export const register = new client.Registry();

// Add default Node.js metrics
client.collectDefaultMetrics({
  register,
  prefix: "nodejs_",
  gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
});

// HTTP Requests Counter
export const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// HTTP Request Duration
export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

// External API Requests Counter
export const externalApiRequestsTotal = new client.Counter({
  name: "external_api_requests_total",
  help: "Total number of external API requests",
  labelNames: ["service", "endpoint", "status_code"],
  registers: [register],
});

// External API Requests Duration
export const externalApiRequestsDuration = new client.Histogram({
  name: "external_api_request_duration_seconds",
  help: "External API request duration in seconds",
  labelNames: ["service", "endpoint", "status_code"],
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

// MongoDB Operations Counter
export const dbOperationsTotal = new client.Counter({
  name: "db_operations_total",
  help: "Total number of MongoDB operations",
  labelNames: ["operation", "collection", "status"],
  registers: [register],
});

// MongoDB Operation Duration
export const dbOperationsDuration = new client.Histogram({
  name: "db_operations_duration_seconds",
  help: "MongoDB operation duration in seconds",
  labelNames: ["operation", "collection", "status"],
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

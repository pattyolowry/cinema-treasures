import config from "./utils/config";
import app from "./utils/app";
import { metricsApp } from "./utils/app";
import connectToDatabase from "./utils/db";

const start = async () => {
  try {
    await connectToDatabase(config.MONGODB_URI);
    app.listen(config.PORT as number, "0.0.0.0", () => {
      console.log(`Server running on port ${config.PORT}`);
    });
    metricsApp.listen(config.METRICS_PORT as number, "0.0.0.0", () => {
      console.log(`Metrics server running on port ${config.METRICS_PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

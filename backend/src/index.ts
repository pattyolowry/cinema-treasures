import connectToDatabase from "./utils/db";
import config from "./utils/config";
import app from "./utils/app";
import { logger } from "./utils/logger";

const start = async () => {
  try {
    await connectToDatabase(config.MONGODB_URI);
    app.listen(config.PORT as number, "0.0.0.0", () => {
      logger.info(`Server running on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error({ err });
    process.exit(1);
  }
};

start().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});

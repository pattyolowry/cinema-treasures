import mongoose from "mongoose";
import { mongooseMetricsPlugin } from "./mongooseMetrics";
import { logger } from "./logger";

mongoose.plugin(mongooseMetricsPlugin);

const connectToDatabase = async (uri: string) => {
  try {
    await mongoose.connect(uri);
    logger.info("connected to MongoDB");
  } catch (err: unknown) {
    logger.error({ err }, "error connection to MongoDB:");
  }
};

export default connectToDatabase;

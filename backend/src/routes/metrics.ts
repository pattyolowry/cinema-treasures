import express from "express";
import { register } from "../services/metricService";
import middleware from "../utils/middleware";
import config from "../utils/config";

const router = express.Router();

router.get("/", middleware.tokenExtractor, async (req, res) => {
  if (req.token !== config.METRICS_API_TOKEN) {
    return res.status(401).end();
  }

  res.set("Content-Type", register.contentType); // Required content type
  return res.end(await register.metrics()); // Return all registered metrics
});

export default router;

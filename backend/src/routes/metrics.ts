import express from "express";
import { register } from "../services/metricService";

const router = express.Router();

router.get("/", async (_req, res) => {
  res.set("Content-Type", register.contentType); // Required content type
  res.end(await register.metrics()); // Return all registered metrics
});

export default router;

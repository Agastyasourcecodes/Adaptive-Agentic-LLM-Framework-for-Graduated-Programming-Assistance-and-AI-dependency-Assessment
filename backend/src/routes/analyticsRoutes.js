import express from "express";
import * as analyticsController from "../controllers/analyticsController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);

/** GET /api/analytics/dashboard */
router.get("/dashboard", async (req, res) => {
  try {
    const data = await analyticsController.getDashboard(req.user.id);
    res.json(data);
  } catch (err) {
    console.error("[analytics/dashboard] error:", err);
    res.status(500).json({ error: "Failed to load dashboard data." });
  }
});

/**
 * GET /api/analytics/problems
 * Per-problem H / I / R / T / ADS breakdown + the original problem statement
 * for every attempt on record, most recent first.
 */
router.get("/problems", async (req, res) => {
  try {
    const data = await analyticsController.getProblemMetrics(req.user.id);
    res.json(data);
  } catch (err) {
    console.error("[analytics/problems] error:", err);
    res.status(500).json({ error: "Failed to load problem metrics." });
  }
});

/**
 * GET /api/analytics/problems/:id
 * Same breakdown for a single attempt, for an expanded/detail view.
 */
router.get("/problems/:id", async (req, res) => {
  try {
    const data = await analyticsController.getProblemMetricById(req.user.id, req.params.id);
    if (!data) return res.status(404).json({ error: "Problem attempt not found." });
    res.json(data);
  } catch (err) {
    console.error("[analytics/problems/:id] error:", err);
    res.status(500).json({ error: "Failed to load problem detail." });
  }
});

export default router;

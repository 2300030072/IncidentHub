import { Router } from "express";
import {
  createIncident,
  deleteIncident,
  getIncident,
  incidentStats,
  listIncidents,
  updateIncident,
} from "../controllers/incidentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/stats", incidentStats);
router.route("/").get(listIncidents).post(createIncident);
router
  .route("/:id")
  .get(getIncident)
  .put(updateIncident)
  .delete(deleteIncident);
export default router;

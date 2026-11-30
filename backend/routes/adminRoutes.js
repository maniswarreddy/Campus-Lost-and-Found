import express from "express";
import {
    getAllClaims,
    updateClaimStatus
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import admin from "../middleware/adminMiddleware.js";

const router = express.Router();

// View all claims (Admin only)
router.get("/claims", protect, admin, getAllClaims);

// Approve or reject a claim (Admin only)
router.patch("/claims/:id", protect, admin, updateClaimStatus);

export default router;
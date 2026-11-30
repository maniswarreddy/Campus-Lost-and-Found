
import express from "express";

import {
    createClaim,
    getMyClaims
} from "../controllers/claimController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit a claim (login required)
router.post("/", protect, createClaim);

// View my claims (login required)
router.get("/my-claims", protect, getMyClaims);

export default router;


import express from "express";

import {
    createItem,
    getAllItems,
    getItemById
} from "../controllers/itemController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all items (public)
router.get("/", getAllItems);

// Get single item (public)
router.get("/:id", getItemById);

// Report lost or found item (login required)
router.post("/", protect, createItem);

export default router;


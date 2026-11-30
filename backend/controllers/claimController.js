
import Claim from "../models/Claim.js";
import Item from "../models/Item.js";

// SUBMIT A CLAIM
export const createClaim = async (req, res) => {
    try {
        const { itemId, message } = req.body;

        if (!itemId || !message) {
            return res.status(400).json({
                success: false,
                message: "Please provide item ID and claim message"
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        if (item.type !== "found") {
            return res.status(400).json({
                success: false,
                message: "You can only claim found items"
            });
        }

        if (item.reportedBy.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot claim your own item"
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimedBy: req.user._id,
            status: "pending"
        });

        if (existingClaim) {
            return res.status(409).json({
                success: false,
                message: "You already submitted a claim for this item"
            });
        }

        const claim = await Claim.create({
            item: itemId,
            claimedBy: req.user._id,
            message
        });

        res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to submit claim",
            error: error.message
        });
    }
};

// GET LOGGED-IN USER'S CLAIMS
export const getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user._id
        })
        .populate("item")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch claims",
            error: error.message
        });
    }
};

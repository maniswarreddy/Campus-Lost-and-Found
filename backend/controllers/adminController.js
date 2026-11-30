
import Claim from "../models/Claim.js";
import Item from "../models/Item.js";

// VIEW ALL CLAIMS
export const getAllClaims = async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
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

// APPROVE OR REJECT CLAIM
export const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim not found"
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This claim has already been processed"
            });
        }

        if (status === "approved") {
            const item = await Item.findById(claim.item);

            if (!item || item.status !== "active") {
                return res.status(400).json({
                    success: false,
                    message: "Item is not available for approval"
                });
            }

            item.status = "claimed";
            await item.save();
        }

        claim.status = status;
        await claim.save();

        res.status(200).json({
            success: true,
            message: `Claim ${status} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update claim",
            error: error.message
        });
    }
};

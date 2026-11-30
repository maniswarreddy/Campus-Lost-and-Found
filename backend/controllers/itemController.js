
import Item from "../models/Item.js";

// CREATE LOST OR FOUND ITEM
export const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            location,
            date,
            type
        } = req.body;

        if (!title || !description || !category ||
            !location || !date || !type) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (!["lost", "found"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be lost or found"
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            location,
            date,
            type,
            reportedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to report item",
            error: error.message
        });
    }
};

// // GET ALL ITEMS WITH SEARCH AND FILTER
export const getAllItems = async (req, res) => {
    try {
        const { search, category, type, sort } = req.query;

        let filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ];
        }

        if (category) {
            filter.category = category;
        }

        if (type) {
            filter.type = type;
        }

        let itemsQuery = Item.find(filter)
            .populate("reportedBy", "name email");

        if (sort === "oldest") {
            itemsQuery = itemsQuery.sort({ date: 1 });
        } else {
            itemsQuery = itemsQuery.sort({ date: -1 });
        }

        const items = await itemsQuery;

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch items",
            error: error.message
        });
    }
};

// GET SINGLE ITEM
export const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name email");

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid item ID",
            error: error.message
        });
    }
};

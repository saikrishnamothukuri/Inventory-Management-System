const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema(
    {
        ProductName: {
            type: String,
            required: true,
        },
        ProductPrice: {
            type: Number,
            required: true,
        },
        ProductBarcode: {
            type: Number,
            required: true,
        },
        CurrentStock: {
            type: Number,
            required: true,
            default: 0,
        },
        MinStock: {
            type: Number,
            required: true,
            default: 10,
        },
        SupplierContact: {
            type: String,
            default: "",
        },
        ContactedSupplier: {
            type: Boolean,
            default: false,
        },
        ContactedAt: {
            type: Date,
            default: null,
        },
    });

const Products = mongoose.model("Products", ProductSchema)
module.exports = Products;

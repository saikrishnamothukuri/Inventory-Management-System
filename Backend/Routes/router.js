const express = require('express');
const router = express.Router();
const products = require('../Models/Products');

//Inserting(Creating) Data:
router.post("/insertproduct", async (req, res) => {
    const { ProductName, ProductPrice, ProductBarcode, CurrentStock, MinStock, SupplierContact } = req.body;

    try {
        const pre = await products.findOne({ ProductBarcode: ProductBarcode })
        console.log(pre);

        if (pre) {
            res.status(422).json("Product is already added.")
        }
        else {
            const addProduct = new products({ 
                ProductName, 
                ProductPrice, 
                ProductBarcode,
                CurrentStock: CurrentStock ?? 0,
                MinStock: MinStock ?? 10,
                SupplierContact: SupplierContact ?? ""
            })

            await addProduct.save();
            res.status(201).json(addProduct)
            console.log(addProduct)
        }
    }
    catch (err) {
        console.log(err)
    }
})

//Getting(Reading) Data:
router.get('/products', async (req, res) => {

    try {
        const getProducts = await products.find({})
        console.log(getProducts);
        res.status(201).json(getProducts);
    }
    catch (err) {
        console.log(err);
    }
})

//Getting(Reading) individual Data:
router.get('/products/:id', async (req, res) => {

    try {
        const getProduct = await products.findById(req.params.id);
        console.log(getProduct);
        res.status(201).json(getProduct);
    }
    catch (err) {
        console.log(err);
    }
})

//Editing(Updating) Data:
router.put('/updateproduct/:id', async (req, res) => {
    const { ProductName, ProductPrice, ProductBarcode, CurrentStock, MinStock, SupplierContact } = req.body;

    try {
        const updateProducts = await products.findByIdAndUpdate(req.params.id, { 
            ProductName, 
            ProductPrice, 
            ProductBarcode,
            CurrentStock,
            MinStock,
            SupplierContact
        }, { new: true });
        console.log("Data Updated");
        res.status(201).json(updateProducts);
    }
    catch (err) {
        console.log(err);
    }
})

//Deleting Data:
router.delete('/deleteproduct/:id', async (req, res) => {

    try {
        const deleteProduct = await products.findByIdAndDelete(req.params.id);
        console.log("Data Deleted");
        res.status(201).json(deleteProduct);
    }
    catch (err) {
        console.log(err);
    }
})

//Mark as contacted supplier:
router.put('/markcontacted/:id', async (req, res) => {
    try {
        const updateProduct = await products.findByIdAndUpdate(req.params.id, { 
            ContactedSupplier: true,
            ContactedAt: new Date()
        }, { new: true });
        console.log("Marked as contacted");
        res.status(201).json(updateProduct);
    }
    catch (err) {
        console.log(err);
    }
})

//Mark as not contacted supplier:
router.put('/marknotcontacted/:id', async (req, res) => {
    try {
        const updateProduct = await products.findByIdAndUpdate(req.params.id, { 
            ContactedSupplier: false,
            ContactedAt: null
        }, { new: true });
        console.log("Marked as not contacted");
        res.status(201).json(updateProduct);
    }
    catch (err) {
        console.log(err);
    }
})


module.exports = router;
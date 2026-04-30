import React, { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'

export default function Products() {

    useEffect(() => {
        getProducts();
    }, [])

    const [productData, setProductData] = useState([]);
    const [showLowStockOnly, setShowLowStockOnly] = useState(false);

    const getProducts = async (e) => {

        try {
            const res = await fetch("http://localhost:3001/products", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const data = await res.json();

            if (res.status === 201) {
                console.log("Data Retrieved.");
                setProductData(data);
            }
            else {
                console.log("Something went wrong. Please try again.");
            }
        } catch (err) {
            console.log(err);
        }
    }

    const deleteProduct = async (id) => {

        const response = await fetch(`http://localhost:3001/deleteproduct/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const deletedata = await response.json();
        console.log(deletedata);

        if (response.status === 422 || !deletedata) {
            console.log("Error");
        } else {
            console.log("Product deleted");
            getProducts();
        }

    }

    const markContacted = async (id, contacted) => {
        const endpoint = contacted ? 'marknotcontacted' : 'markcontacted';
        try {
            const response = await fetch(`http://localhost:3001/${endpoint}/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const result = await response.json();
            if (response.status === 201) {
                console.log(`Marked as ${contacted ? 'not ' : ''}contacted`);
                getProducts();
            } else {
                console.log("Something went wrong. Please try again.");
            }
        } catch (err) {
            console.log(err);
        }
    }

    const isLowStock = (product) => {
        const currentStock = product.CurrentStock ?? 0;
        const minStock = product.MinStock ?? 10;
        return currentStock <= minStock;
    }

    const filteredProducts = showLowStockOnly 
        ? productData.filter(product => isLowStock(product))
        : productData;

    const lowStockCount = productData.filter(product => isLowStock(product)).length;

    const formatContactedDate = (date) => {
        if (!date) return "";
        return new Date(date).toLocaleString();
    }

    return (
        <>
            <div className='container-fluid p-5'>
                <div className='d-flex justify-content-between align-items-center mb-4'>
                    <h1>Products Inventory</h1>
                    <div className='add_button'>
                        <NavLink to="/insertproduct" className='btn btn-primary fs-5'> + Add New Product</NavLink>
                    </div>
                </div>

                <div className='mb-3 d-flex align-items-center gap-3'>
                    <button 
                        className={`btn ${showLowStockOnly ? 'btn-danger' : 'btn-outline-danger'} fs-5`}
                        onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                    >
                        {showLowStockOnly ? 'Show All Products' : `Show Low Stock Only (${lowStockCount})`}
                    </button>
                    {lowStockCount > 0 && (
                        <span className='text-danger fs-5 fw-bold'>
                            <i className="fa-solid fa-triangle-exclamation me-2"></i>
                            {lowStockCount} item{lowStockCount > 1 ? 's' : ''} need{lowStockCount === 1 ? 's' : ''} restocking
                        </span>
                    )}
                </div>

                <div className="overflow-auto mt-3" style={{ maxHeight: "38rem" }}>
                    <table className="table table-striped table-hover mt-3 fs-5">
                        <thead>
                            <tr className="tr_color">
                                <th scope="col">#</th>
                                <th scope="col">Status</th>
                                <th scope="col">Product Name</th>
                                <th scope="col">Price</th>
                                <th scope="col">Current Stock</th>
                                <th scope="col">Min Stock</th>
                                <th scope="col">Supplier</th>
                                <th scope="col">Contacted</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                filteredProducts.map((element, id) => {
                                    const lowStock = isLowStock(element);
                                    return (
                                        <tr key={element._id} className={lowStock ? 'table-warning' : ''}>
                                            <th scope="row">{id + 1}</th>
                                            <td>
                                                {lowStock ? (
                                                    <span className="badge bg-danger" title="Low Stock - Needs Restocking">
                                                        <i className="fa-solid fa-exclamation-circle me-1"></i>
                                                        Restock
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-success" title="Stock Level OK">
                                                        <i className="fa-solid fa-check-circle me-1"></i>
                                                        OK
                                                    </span>
                                                )}
                                            </td>
                                            <td className={lowStock ? 'fw-bold text-danger' : ''}>{element.ProductName}</td>
                                            <td>${element.ProductPrice}</td>
                                            <td className={lowStock ? 'fw-bold text-danger' : ''}>
                                                {element.CurrentStock ?? 0}
                                            </td>
                                            <td>{element.MinStock ?? 10}</td>
                                            <td>
                                                {element.SupplierContact || (
                                                    <span className="text-muted fst-italic">Not set</span>
                                                )}
                                            </td>
                                            <td>
                                                {element.ContactedSupplier ? (
                                                    <span className="text-info" title={`Contacted at: ${formatContactedDate(element.ContactedAt)}`}>
                                                        <i className="fa-solid fa-phone me-1"></i>
                                                        Yes
                                                    </span>
                                                ) : (
                                                    <span className="text-muted">No</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <NavLink to={`/updateproduct/${element._id}`} className="btn btn-primary btn-sm" title="Edit">
                                                        <i className="fa-solid fa-pen-to-square"></i>
                                                    </NavLink>
                                                    {lowStock && (
                                                        <button 
                                                            className={`btn ${element.ContactedSupplier ? 'btn-outline-info' : 'btn-info'} btn-sm`} 
                                                            onClick={() => markContacted(element._id, element.ContactedSupplier)}
                                                            title={element.ContactedSupplier ? 'Mark as Not Contacted' : 'Mark as Contacted Supplier'}
                                                        >
                                                            {element.ContactedSupplier ? (
                                                                <><i className="fa-solid fa-undo me-1"></i>Undo</>
                                                            ) : (
                                                                <><i className="fa-solid fa-phone me-1"></i>Contacted</>
                                                            )}
                                                        </button>
                                                    )}
                                                    <button 
                                                        className="btn btn-danger btn-sm" 
                                                        onClick={() => deleteProduct(element._id)}
                                                        title="Delete"
                                                    >
                                                        <i className="fa-solid fa-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })
                            }
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan="9" className="text-center text-muted py-5">
                                        {showLowStockOnly ? (
                                            <div>
                                                <i className="fa-solid fa-check-circle fa-3x mb-3 text-success"></i>
                                                <p className="fs-4">Great! No products need restocking.</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <i className="fa-solid fa-box-open fa-3x mb-3 text-muted"></i>
                                                <p className="fs-4">No products found. Add your first product!</p>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>

        </>
    )
}

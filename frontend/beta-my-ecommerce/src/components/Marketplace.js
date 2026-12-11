import React, { useState, useEffect } from "react";
import styles from '../modules/Marketplace.module.css';
import { Link } from "react-router-dom";
import AddItem from "./AddItem";

// PRODUCT COMPONENT
import Product from './Product';

// SEARCH BAR COMPONENT
import Searchbar from './Searchbar';

// TO STYLE ERRORS
import StatusResult from './StatusResult';

function Marketplace () {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [products, setProducts] = useState([]);
    const [loading_state, setLoadingState] = useState(true);
    const [error, setError] = useState('');

    // Stores what the user types into the search bar
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/products`);

                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                } else {
                    throw new Error('Failed to fetch products');
                }
            } catch (error) {
                setError('We couldn\'t load the products. Please try again later.');
            } finally {
                setLoadingState(false);
            }
        };

        fetchProducts();
    }, [API_URL]);

    // Loading
    if (loading_state) {
        return (
            <StatusResult
                type="loading"
                message="Loading our gaming collection..."
            />
        );
    }

    // Error
    if (error) {
        return (
            <StatusResult
                type="error"
                message={error}
            />
        );
    }

    // Empty products
    if (products.length === 0) {
        return (
            <StatusResult
                type="empty"
                message="No products are available at the moment."
            />
        );
    }

    // Filter products according to the search term
    const filteredProducts = products.filter((product) => {
        const search = searchTerm.toLowerCase().trim();

        return (
            product.name?.toLowerCase().includes(search) ||
            product.category?.toLowerCase().includes(search) ||
            product.description?.toLowerCase().includes(search)
        );
    });

    return (

        <div className={styles.marketplacePage}>
            {/* Search bar stays above the product collection */}
            <Searchbar
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
            />

            <div className={styles.productList}>
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                        <Product product={product} key={product.id} />
                    ))
                ) : (
                    <StatusResult
                        type="empty"
                        message="No products match your search."
                    />
                )}
            </div>

            <Link to='/add-item' className={styles.addItemButton}>
                Add Item
            </Link>
        </div>
    )
};

export default Marketplace;

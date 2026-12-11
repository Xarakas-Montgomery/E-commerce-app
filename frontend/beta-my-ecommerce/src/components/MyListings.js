import React, { useState, useEffect, Fragment } from "react";
import { Link, useLocation } from "react-router-dom";

import styles from '../modules/MyListings.module.css'
import StatusResult from "./StatusResult";

import Product from "./Product";

function MyListings () {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const location = useLocation();

    useEffect(() => {

        const fetchMyProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/products/my-listings`, {
                    credentials: 'include'
                })

                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                } else {
                    throw new Error(`Something went wrong. Try again!`)
                }

            } catch (error) {
                setError(error.message)
            } finally {
                setIsLoading(false);
            }
        }

        fetchMyProducts();
    }, [])

        // Loading
    if (isLoading) {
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
                message="No products to view at the moment."
            />
        );
    }

    return (
        <div className={styles.myListingsContainer}>

            <h1>My Listings</h1>
            <p className={styles.subtitle}>Manage your gaming collection</p>

            {location.state?.message && (
                <StatusResult
                    type="success"
                    message={location.state.message}
                />
            )}

            <div className={styles.listingsGrid}>
                {products.map(
                    product => <Fragment key={product.id}>
                        <div className={styles.listingCard}>
                            <Product product={product}/>
                            <Link
                                to={`/edit-item/${product.id}`}
                                className={styles.editButton}
                            >
                                Edit Item
                            </Link>
                        </div>
                    </Fragment>
                )}
            </div>
        </div>
    )

};

export default MyListings;

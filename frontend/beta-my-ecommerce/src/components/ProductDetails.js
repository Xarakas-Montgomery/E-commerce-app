import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import styles from '../modules/ProductDetails.module.css';
//STYLING ERRORS
import StatusResult from './StatusResult';

function ProductDetails() {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [cartMessage, setCartMessage] = useState('');
    const [error, setError] = useState('');
    const [loading_state, setLoadingState] = useState(true);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`${API_URL}/products/${id}`);

                if (response.ok) {
                    const data = await response.json();
                    setProduct(data);
                } else {
                    throw new Error('Failed to fetch product');
                }

            } catch (error) {
                console.error('Error fetching product:', error);
                setError('Failed to load product. Please try again.');
            } finally {
                setLoadingState(false);
            }
        };

        fetchProduct();
    }, [id, API_URL]);

    if (loading_state) {
        return <StatusResult type="loading" message="Loading product details..." />;
    }

    if (error) {
        return <StatusResult type="error" message={error} />;
    }

    if (product === null) {
        return <StatusResult type="empty" message="We couldn't find this product." />;
    }

    const handleAddToCart = async () => {

        let carts = [];

        try {
            const fetchCart = await fetch(`${API_URL}/carts`, {
                credentials: 'include'
            });

            if (fetchCart.status === 401) {
                navigate('/login', { replace: true });
                return;
            }

            if (fetchCart.ok) {
                carts = await fetchCart.json();
            } else {
                throw new Error('Fetch failed.');
            }

            let cart_id;

            if (carts.length) {
                cart_id = carts[0].id;
            } else {
                const newCart = await fetch(`${API_URL}/carts`, {
                    method: 'POST',
                    credentials: 'include'
                });

                if (newCart.status === 401) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (newCart.ok) {
                    carts = await newCart.json();
                    cart_id = carts.id;
                } else {
                    throw new Error('Creation failed.');
                }
            }

            const addItemResponse = await fetch(`${API_URL}/cart_items`, {
                method: 'POST',
                credentials: 'include',
                body: JSON.stringify({
                    cart_id: cart_id,
                    product_id: product.id,
                    quantity: 1
                }),
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (addItemResponse.status === 401) {
                navigate('/login', { replace: true });
                return;
            }

            if (addItemResponse.ok) {
                await addItemResponse.json();
                setCartMessage('Product added to cart!');
            } else {
                console.error('Failed to add item to cart');
                setCartMessage('Failed to add product to cart. Please try again.');
            }

        } catch (error) {
            console.error('Error adding item to cart:', error);
            setCartMessage('Something went wrong. Please try again.');
        }
    };

    return (
        <main className={styles.productDetails}>

            {/* Product image */}
            <div className={styles.imageContainer}>
                <img
                    src={product.image_url}
                    className={styles.productImage}
                />
            </div>

            {/* Product information */}
            <section className={styles.productInfo}>

                <p className={styles.productCategory}>
                    {product.category}
                </p>

                <h1 className={styles.productName}>
                    {product.name}
                </h1>

                <p className={styles.productPrice}>
                    €{Number(product.price).toFixed(2)}
                </p>

                <p className={styles.productDescription}>
                    {product.description}
                </p>

                <button
                    className={styles.addToCartButton}
                    onClick={handleAddToCart}
                >
                    Add to Cart
                </button>

                {cartMessage && (
                    <p className={styles.cartMessage}>
                        {cartMessage}
                    </p>
                )}

            </section>

        </main>
    );
}

export default ProductDetails;

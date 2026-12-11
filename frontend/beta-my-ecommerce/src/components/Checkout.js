import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import stripePromise from '../config/stripe';
import Payment from './Payment'
import CartSummary from './CartSummary';

//TO STYLE ERRORS
import StatusResult from './StatusResult';
import styles from '../modules/Checkout.module.css';

function Checkout() {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [client_secret, setClient_secret] = useState();
    const [cart_items, setCart_items] = useState([]);
    const [loading_state, setLoading_state] = useState(true);
    const [cartError, setCartError] = useState('');
    const [error, setError] = useState('');

    const location = useLocation();
    const navigate = useNavigate();
    const cart_id = location.state?.cart_id;

        useEffect(() => {

            //Using the same fetching logic used in Cart.js 
            const fetchCartItems = async () => {

                if (!cart_id) {
                    setCartError('Cart information is missing. Please return to your cart.');
                    setLoading_state(false);
                    return;
                }

                try {
                    const response = await fetch(
                        `${API_URL}/cart_items?cart_id=${cart_id}`,
                        { credentials: 'include' }
                    );

                    if (response.status === 401) {
                        navigate('/login', { replace: true });
                        return;
                    }

                    if (!response.ok) {
                        throw new Error('Failed to fetch cart items.');
                    }

                    const data = await response.json();
                    setCart_items(data);

                } catch (error) {
                    console.error('Error fetching cart items:', error);
                    setError('Failed to load cart items. Please try again.');

                } finally {
                    setLoading_state(false);
                }
            };

            fetchCartItems();

    }, [cart_id]);

    // CREATE THE ORDER AND STRIPE PAYMENT INTENT
        const handleCheckout = async () => {
            try {

                setError('');

                const response = await fetch(`${API_URL}/carts/${cart_id}/checkout`, {
                    method: 'POST',
                    credentials: 'include'
                })

                if (response.status === 401) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (response.ok) {
                    const data = await response.json()
                    setClient_secret(data.client_secret);
                } else {
                    throw new Error('Checkout failed.');
                }
            } catch (error) {
                    console.error('Error during checkout:', error);
                    setError('Checkout failed. Please try again.');
            }
        }

    // SHOW LOADING MESSAGE
    if (loading_state) {
        return (
            <div className={styles.checkoutStatus}>
                <StatusResult
                    type="loading"
                    message="Preparing your checkout..."
                />
            </div>
        );
    }

    //SHOW CART ERROR
    if (cartError) {
        return (
            <div className={styles.checkoutStatus}>
                <StatusResult
                    type="error"
                    message={cartError}
                />
            </div>
        );
    }

    // SHOW ERROR IF FETCHING CART ITEMS FAILED
    if (error && cart_items.length === 0) {
        return (
            <div className={styles.checkoutStatus}>
                <StatusResult
                    type="error"
                    message={error}
                />
            </div>
        );
    }

    // CHECK IF CART IS EMPTY
    if (cart_items.length === 0) {
        return (
            <div className={styles.checkoutStatus}>
                <StatusResult
                    type="empty"
                    message="Your cart is empty. Add some products before proceeding to checkout."
                />
            </div>
        );
    }

    return (
        <div className={styles.checkoutPage}>

            <div className={styles.checkoutContainer}>

                <h1 className={styles.checkoutTitle}>Checkout</h1>

                <div className={styles.checkoutSummary}>
                    <CartSummary cart_items={cart_items} />
                </div>

                {error && (
                    <div className={styles.checkoutError}>
                        <StatusResult
                            type="error"
                            message={error}
                        />
                    </div>
                )}

                {!client_secret && (
                    <button
                        className={styles.checkoutButton}
                        onClick={handleCheckout}
                    >
                        Proceed with the payment.
                    </button>
                )}

                {client_secret && (
                    <div className={styles.paymentContainer}>
                        <Elements
                            stripe={stripePromise}
                            options={{ clientSecret: client_secret }}
                        >
                            <Payment />
                        </Elements>
                    </div>
                )}

            </div>

        </div>
    );
}

export default Checkout;

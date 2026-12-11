import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../modules/OrderHistory.module.css';

//TO STYLE ERRORS
import StatusResult from './StatusResult';

function OrderHistory () {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    // Initialising it on an empty array because the backend returns rows as an array.
    const [orders, setOrders] = useState([]);
    const [loading_state, setLoading_state] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect (() => {

        const fetchOrders = async () => {

            try {
                const response = await fetch(`${API_URL}/orders`, {
                    credentials: 'include'
                });

                if (response.status === 401) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (!response.ok) {
                    throw new Error ('Not found.');
                }

                const data = await response.json();
                setOrders(data);

            } catch (error) {
                console.error('Error fetching orders:', error);
                setError('Failed to load orders. Please try again.');
            } finally {
                setLoading_state(false);
            }
        };

        fetchOrders();

    }, [navigate, API_URL]);

    // SHOW LOADING MESSAGE
    if (loading_state) {
        return (
            <StatusResult
                type="loading"
                message="Loading your order history..."
            />
        );
    }

    // SHOW ERROR MESSAGES IF ANY
    if (error) {
        return (
            <StatusResult
                type="error"
                message={error}
            />
        );
    }

    // CHECK IF THERE ARE ANY ORDERS
    if (orders.length === 0) {
        return (
            <StatusResult
                type="empty"
                message="You haven't purchased anything yet. Your orders will appear here."
            />
        );
    }

    // Group order details so each order is displayed only once.
    const grouping = orders.reduce((acc, curr) => {

        if (curr["Order ID"] in acc) {
            acc[curr["Order ID"]].push(curr);
        } else {
            acc[curr["Order ID"]] = [curr];
        }

        return acc;

    }, {});

    const groupToArray = Object.entries(grouping);

    return (
        <main className={styles.orderHistoryPage}>

            <div className={styles.orderHistoryContainer}>

                <h1 className={styles.pageTitle}>ORDER HISTORY</h1>

                <p className={styles.pageDescription}>
                    Track your purchases and revisit your gaming gear.
                </p>

                <div className={styles.ordersList}>

                    {groupToArray.map((element) => {

                        const [id, products] = element;

                        return (
                            <section className={styles.orderCard} key={id}>

                                <div className={styles.orderHeader}>
                                    <h2 className={styles.orderTitle}>
                                        Order #{id}
                                    </h2>

                                    <span className={styles.orderStatus}>
                                        {products[0].status}
                                    </span>
                                </div>

                                <div className={styles.orderDetails}>
                                    <p>
                                        <span>Date:</span> {products[0].Date}
                                    </p>

                                    <p>
                                        <span>Total:</span> €{products[0].total_price}
                                    </p>
                                </div>

                                <div className={styles.productsList}>

                                    {products.map((product) => {

                                        return (
                                            <div
                                                className={styles.product}
                                                key={product["Product ID"]}
                                            >

                                                <img
                                                    className={styles.productImage}
                                                    src={product.image_url}
                                                    
                                                />

                                                <div className={styles.productInfo}>
                                                    <h3>{product.name}</h3>

                                                    <p>
                                                        Quantity: {product.quantity}
                                                    </p>

                                                    <p>
                                                        Price: €{product.unit_price}
                                                    </p>
                                                </div>

                                            </div>
                                        );
                                    })}

                                </div>

                            </section>
                        );
                    })}

                </div>

            </div>

        </main>
    );
}

export default OrderHistory;

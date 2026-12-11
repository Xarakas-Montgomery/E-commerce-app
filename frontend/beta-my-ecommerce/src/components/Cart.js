import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CartSummary from './CartSummary';
import styles from '../modules/Cart.module.css';
//TO STYLE ERRORS
import StatusResult from './StatusResult';

function Cart() {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [cart_items, setCart_items] = useState([]);
    const [cart_id, setCart_id] = useState();
    const [loading_state, setLoading_state] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleToCheckout = () => {
        navigate('/checkout', {
            state: { cart_id: cart_id }
        });
    };

    useEffect(() => {

        const loadCheckout = async () => {

            // FIRST REQUEST: Retrieve the user's cart
            const fetchCart = async () => {
                try {
                    const response = await fetch(`${API_URL}/carts`, {
                        credentials: 'include'
                    });

                    if (response.status === 401) {
                        navigate('/login', { replace: true });
                        return false;
                    }

                    if (response.ok) {
                        const data = await response.json();

                        if (!data.length) {
                            throw new Error('No cart found.');
                        }

                        const cartId = data[0].id;
                        setCart_id(cartId);
                        return data[0].id;

                    } else {
                        throw new Error('Failed to fetch the cart.');
                    }

                } catch (error) {
                    console.error('Error fetching cart:', error);
                    setError('Failed to load cart. Please try again.');
                    return false;
                }
            };

            // SECOND REQUEST: Retrieve the products inside the cart
            const fetchCartItems = async (cartId) => {

                const response = await fetch(
                    `${API_URL}/cart_items?cart_id=${cartId}`,
                    { credentials: 'include' }
                );

                if (response.status === 401) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (response.ok) {
                    const data = await response.json();
                    setCart_items(data);
                } else {
                    throw new Error("Failed to fetch cart items.");
                }
            };

            // EXECUTE BOTH REQUESTS IN SEQUENCE
            try {
                const cartId = await fetchCart();
                if (!cartId) return;

                await fetchCartItems(cartId);

            } catch (error) {
                console.error('Error fetching cart items:', error);
                setError('Failed to load cart items. Please try again.');

            } finally {
                setLoading_state(false);
            }
        };

        loadCheckout();

    }, []);

    // Increase quantity function
    const handleIncreaseQty = async (item) => {
        const newQuantity = Number(item["Qty."]) + 1;

        try {

            const response = await fetch(
                `${API_URL}/cart_items/${cart_id}/${item["Product number"]}`,
                {
                    method: 'PUT',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ quantity: newQuantity })
                }
            );

            if (response.status === 401) {
                navigate('/login', { replace: true });
                return;
            }

            if (!response.ok) {
                throw new Error('Something went wrong');
            }

            // Update only the matching product in the existing array.
            setCart_items(prevItems => prevItems.map((element) => {
                if (element["Product number"] === item["Product number"]) {
                    return {
                        ...element,
                        "Qty.": newQuantity
                    };
                }

                return element;
            }));

        } catch (error) {
            console.error('Error:', error);
            setError('Error with increasing the quantity. Please try again.');
        }
    };

    // Decrease quantity function
    const handleDecreaseQty = async (item) => {
        const newQuantity = Number(item["Qty."]) - 1;

        try {
            let response;

            // If quantity reaches 0, remove the item from the cart.
            if (newQuantity === 0) {
                response = await fetch(
                    `${API_URL}/cart_items/${cart_id}/${item["Product number"]}`,
                    {
                        method: 'DELETE',
                        credentials: 'include'
                    }
                );

            } else {
                // Otherwise, update the item's quantity.
                response = await fetch(
                    `${API_URL}/cart_items/${cart_id}/${item["Product number"]}`,
                    {
                        method: 'PUT',
                        credentials: 'include',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ quantity: newQuantity })
                    }
                );
            }

            if (response.status === 401) {
                navigate('/login', { replace: true });
                return;
            }

            // Check whether the backend operation was successful.
            if (!response.ok) {
                throw new Error('Something went wrong');
            }

            // Remove the product if its quantity reaches 0.
            if (newQuantity === 0) {
                setCart_items(prevItems =>
                    prevItems.filter(element =>
                        element["Product number"] !== item["Product number"]
                    )
                );

            } else {
                // Otherwise, update its quantity in the cart.
                setCart_items(prevItems => prevItems.map(element => {
                    if (element["Product number"] === item["Product number"]) {
                        return {
                            ...element,
                            "Qty.": newQuantity
                        };
                    }

                    return element;
                }));
            }

        } catch (error) {
            console.error('Error:', error);
            setError('Error with decreasing the quantity. Please try again.');
        }
    };

    // Removing an item function
    const handleToRemove = async (item) => {
        try {
            const response = await fetch(
                `${API_URL}/cart_items/${cart_id}/${item["Product number"]}`,
                {
                    method: 'DELETE',
                    credentials: 'include'
                }
            );

            if (response.status === 401) {
                navigate('/login', { replace: true });
                return;
            }

            if (!response.ok) {
                throw new Error('Something went wrong');
            }

            setCart_items(prevItems => prevItems.filter(
                element => element["Product number"] !== item["Product number"]
            ));

        } catch (error) {
            console.error('Error:', error);
            setError('Error with removing the item. Please try again.');
        }
    };

    // SHOW LOADING MESSAGE
    if (loading_state) {
        return (
            <StatusResult
                type="loading"
                message="Loading your shopping cart..."
            />
        );
    }

    // SHOW ERROR MESSAGES
    if (error) {
        return (
            <StatusResult
                type="error"
                message={error}
            />
        );
    }

    // CHECK IF THE CART HAS ANY ITEMS
    if (cart_items.length === 0) {
        return (
            <main className={styles.cartPage}>
                <div className={styles.cartContainer}>

                    <StatusResult
                        type="empty"
                        message="Your cart is empty. Add some products to get started."
                    />
                </div>
            </main>
        );
    }

    return (
        <main className={styles.cartPage}>
            <div className={styles.cartContainer}>

                <h1 className={styles.cartTitle}>YOUR CART</h1>

                <CartSummary
                    cart_items={cart_items}
                    onIncrease={handleIncreaseQty}
                    onDecrease={handleDecreaseQty}
                    onRemove={handleToRemove}
                />

                <button
                    className={styles.checkoutButton}
                    onClick={handleToCheckout}
                >
                    Proceed with the payment.
                </button>

            </div>
        </main>
    );
}

export default Cart;


import React from 'react';
import styles from '../modules/CartSummary.module.css';

function CartSummary({ cart_items, onIncrease, onDecrease, onRemove }) {

    // Calculate the total price of all products in the cart.
    const total = cart_items.reduce((accumulator, item) => {
        return accumulator + (Number(item["Qty."]) * Number(item.Price));
    }, 0);

    return (
        <div className={styles.summary}>

            <h2 className={styles.summaryTitle}>Order Summary</h2>

            {cart_items.map(item => {

                const quantity = Number(item["Qty."]);
                const price = Number(item.Price);
                const subtotal = quantity * price;

                return (
                    <div
                        className={`${styles.productCard} ${!item.image_url ? styles.noImage : ''}`}
                        key={item["Product number"]}>

                        {/* Product image - only render the space when an image exists */}
                        {item.image_url && (
                            <img
                                className={styles.productImage}
                                src={item.image_url}
                                alt={item.Name}
                            />
                        )}

                        {/* Product information and controls */}
                        <div className={styles.productInfo}>

                            <h3 className={styles.productName}>
                                {item.Name}
                            </h3>

                            <p className={styles.productText}>
                                Product number: {item["Product number"]}
                            </p>

                            {/* Show quantity controls only when handlers are provided */}
                            {onIncrease && onDecrease && onRemove && (
                                <div className={styles.quantityControls}>

                                    <button
                                        className={styles.quantityButton}
                                        onClick={() => onIncrease(item)}
                                    >
                                        +
                                    </button>

                                    <p className={styles.quantity}>
                                        Quantity: {quantity}
                                    </p>

                                    <button
                                        className={styles.quantityButton}
                                        onClick={() => onDecrease(item)}
                                    >
                                        -
                                    </button>

                                    <button
                                        className={styles.removeButton}
                                        onClick={() => onRemove(item)}
                                    >
                                        Remove Item
                                    </button>

                                </div>
                            )}

                            <p className={styles.price}>
                                Price: €{price.toFixed(2)}
                            </p>

                            <p className={styles.subtotal}>
                                Subtotal: €{subtotal.toFixed(2)}
                            </p>

                        </div>

                    </div>
                );
            })}

            {/* Final cart total */}
            <h3 className={styles.total}>
                Total: €{total.toFixed(2)}
            </h3>

        </div>
    );
}

export default CartSummary;


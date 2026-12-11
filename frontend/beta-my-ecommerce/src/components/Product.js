import React from "react";
import { Link } from 'react-router-dom';
import styles from '../modules/Product.module.css';


function Product ({product}) {



    return (
        <Link
            to={`/products/${product.id}`}
            className={styles.productCard}
        >

            {/* Main product image */}
            <div className={styles.productImageContainer}>
                {product.image_url && (
                    <img
                        src={product.image_url}
                        className={styles.productImage}
                        alt={product.name}
                    />
                )}
            </div>

            {/* Product information */}
            <div className={styles.productInfo}>

                <p className={styles.productCategory}>
                    {product.category}
                </p>

                <h2 className={styles.productName}>
                    {product.name}
                </h2>

                <p className={styles.productPrice}>
                    €{Number(product.price).toFixed(2)}
                </p>

            </div>
        </Link>
    );
}

export default Product;
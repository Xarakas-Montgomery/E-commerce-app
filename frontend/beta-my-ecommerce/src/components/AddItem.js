import React, { useState } from "react";
import StatusResult from "./StatusResult";

import styles from "../modules/AddItem.module.css";

function AddItem () {
//FOR DEPLYOMENT
const API_URL = process.env.REACT_APP_API_URL;

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [missingFields, setMissingFields] = useState([]);
    const [stock_quantity, setStock_quantity] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (event) => {

        event.preventDefault();
        setError('');
        setIsLoading(true);
        setSuccess('');

        // Identify which mandatory fields are empty
        const missing = [];

        // .trim() is a JavaScript string method that removes whitespace from the beginning and end of a string
        if (!name.trim()) missing.push('name');
        if (!price) missing.push('price');
        if (!category.trim()) missing.push('category');
        if (!stock_quantity) missing.push('stock_quantity');

        // Save missing fields in React state
        setMissingFields(missing);

        // Stop submission if any mandatory fields are missing
        if (missing.length > 0) {
            setIsLoading(false);
            return;
        }

        try {

            // FormData allows us to send text fields and image files together
            const productData = new FormData();

            productData.append('name', name);
            productData.append('price', Number(price));
            productData.append('description', description);
            productData.append('category', category);
            productData.append('stock_quantity', Number(stock_quantity));
            productData.append('product_type', 'physical');

            // Add the selected image only if the user has chosen one
            if (imageFile) {
                productData.append('image', imageFile);
            }

            const response = await fetch(`${API_URL}/products`, {
                method: 'POST',
                credentials: 'include',
                body: productData
                // Do not set Content-Type manually when using FormData.
                // The browser adds the correct multipart boundary automatically.
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message);
            }

            await response.json();
            setSuccess(`Product added successfully!`);
            setIsLoading(false);

            // Setting the state variables again to empty values when item has successfully been added to Marketplace.
            setName('');
            setPrice('');
            setDescription('');
            setCategory('');
            setImageFile(null);
            setStock_quantity('');

            // Clear the selected file from the actual file input
            event.target.reset();

            // Clear any previous missing-field highlights
            setMissingFields([]);

        } catch (error) {
            setError(error.message);
            setIsLoading(false);
        }

    };

    return (
        <div className={styles.addItemContainer}>
            <h3 className={styles.addItemTitle}>Add a Product</h3>

            {isLoading ? (<StatusResult type="loading" message="Adding your item..." />)

            : <form onSubmit={handleSubmit} className={styles.addItemForm}>

                    <label htmlFor='name'>Name
                        <input
                            type='text'
                            name='name'
                            id='name'
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className={missingFields.includes("name") ? styles.missingField : ""}
                        />
                    </label>

                    <label htmlFor='description'>Description
                        <textarea
                            name='description'
                            id='description'
                            value={description}
                            rows="3"
                            onChange={(event) => setDescription(event.target.value)}
                        />
                    </label>

                    <label htmlFor='price'>Price
                        <input
                            type='number'
                            name='price'
                            id='price'
                            value={price}
                            // This allows prices such as €1.50 but prevents zero and negative values through browser validation.
                            min="0.01"
                            step="0.01"
                            onChange={(event) => setPrice(event.target.value)}
                            className={missingFields.includes("price") ? styles.missingField : ""}
                        />
                    </label>

                    <label htmlFor='category'>Category
                        <input
                            type='text'
                            name='category'
                            id='category'
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            className={missingFields.includes("category") ? styles.missingField : ""}
                        />
                    </label>

                    <label htmlFor='picture'>Picture
                        <input
                            type='file'
                            name='image'
                            id='picture'
                            accept="image/*"
                            onChange={(event) => setImageFile(event.target.files[0] || null)}
                        />
                    </label>

                    <label htmlFor='quantity'>Quantity
                        <input
                            type='number'
                            name='stock'
                            id='quantity'
                            value={stock_quantity}
                            // This ensures the quantity is a positive whole number
                            min="1"
                            step="1"
                            onChange={(event) => setStock_quantity(event.target.value)}
                            className={missingFields.includes("stock_quantity") ? styles.missingField : ""}
                        />
                    </label>

                    {missingFields.length > 0 && (
                        <p className={styles.validationMessage}>
                            Please complete all mandatory fields.
                        </p>
                    )}

                    <button type='submit' disabled={isLoading} className={styles.addItemSubmit}>
                        Add Product
                    </button>

                </form>}


                {error && <StatusResult type="error" message={error} />}
                {success && <StatusResult type="success" message={success} />}

        </div>
    );
}

export default AddItem;

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from '../modules/UpdateItem.module.css'

import StatusResult from "./StatusResult";

function UpdateItem () {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [stock_quantity, setStock_quantity] = useState('');

    const [product, setProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { id } = useParams();
    const navigate = useNavigate();


    useEffect(() => {

        const fetchProduct = async () => {

            try {
                const response = await fetch(`${API_URL}/products/${id}`, {
                    credentials: 'include'
                });

                if (response.ok) {
                    const data = await response.json();
                    setProduct(data);

                    setName(data.name);
                    setPrice(data.price);
                    setDescription(data.description);
                    setCategory(data.category);
                    setStock_quantity(data.stock_quantity);

                } else {
                    throw new Error('Failed to fetch product');
                }

            } catch (error) {
                console.error('Error fetching product:', error);
                setError('Failed to load product. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {

            // FormData allows us to send text fields and image files together
            const productData = new FormData();

            productData.append('name', name);
            productData.append('price', Number(price));
            productData.append('description', description);
            productData.append('category', category);
            productData.append('stock_quantity', Number(stock_quantity));
            productData.append('product_type', product.product_type);
            productData.append('available_from', product.available_from || '');
            productData.append('available_until', product.available_until || '');

            // Add a new image only if the user has selected one
            // If no image is selected, the backend preserves the existing image
            if (imageFile) {
                productData.append('image', imageFile);
            }

            const response = await fetch(`${API_URL}/products/${id}`, {
                method: 'PUT',
                credentials: 'include',
                body: productData
                // Do not set Content-Type manually when using FormData.
                // The browser adds the correct multipart boundary automatically.
            });

            if (response.ok) {
                await response.json();
                setSuccess(`Product updated successfully!`);

                //Note the syntax using state property
                navigate('/my-listings', {
                    state: { message: 'Product updated successfully!' }
                });

            } else {
                const errorData = await response.json();
                throw new Error(errorData.message)
            }

        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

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
    if (!product) {
        return (
            <StatusResult
                type="empty"
                message="No products to view at the moment."
            />
        );
    }

    return (
        <div className={styles.updateItemContainer}>

            <h1>Update Item</h1>
            <p className={styles.subtitle}>Edit your product details</p>

            <form onSubmit={handleSubmit} className={styles.addItemForm}>

                    <label htmlFor='name'>Name
                        <input
                            type='text'
                            name='name'
                            id='name'
                            value={name}
                            onChange={(event) => setName(event.target.value)}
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
        //This allows prices such as €1.50 but prevents zero and negative values through browser validation.
                            min="0.01"
                            step="0.01"
                            onChange={(event) => setPrice(event.target.value)}
                        />
                    </label>

                    <label htmlFor='category'>Category
                        <input
                            type='text'
                            name='category'
                            id='category'
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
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
                //This ensures the quantity is a positive whole number
                            min="1"
                            step="1"
                            onChange={(event) => setStock_quantity(event.target.value)}
                        />
                     </label>

                    <button type='submit'>Save Changes</button>
            </form>
        </div>
    )
}

export default UpdateItem;

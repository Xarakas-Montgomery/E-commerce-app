import React from "react";
import { Link } from "react-router-dom";
import styles from "../modules/Profile.module.css";

function Profile ({ user, handleLogout }) {

    return (
        <div className={styles.profileContainer}>
            <h1>My Profile</h1>
            <h2>Welcome, <span>{user.username}</span>!</h2>

            <Link to='/order-history'>My Orders</Link>
            <Link to='/my-listings'>My Items</Link>
            <Link to='/add-item'>Add Item</Link>
            <button onClick={handleLogout}>Logout</button>
        </div>
    )
};

export default Profile;
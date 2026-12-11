import React from "react";
import styles from "../modules/Searchbar.module.css";

function Searchbar({ searchTerm, onSearchChange }) {

    return (
        <div className={styles.searchBarContainer}>
            <div className={styles.searchInputWrapper}>
                <span className={styles.searchIcon}>⌕</span>

                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(event) => onSearchChange(event.target.value)}
                    aria-label="Search products"
                />
            </div>
        </div>
    );
}

export default Searchbar;
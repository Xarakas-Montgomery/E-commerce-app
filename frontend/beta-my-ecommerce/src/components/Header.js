import React from "react";
import styles from '../modules/Header.module.css';

function Header () {
    return (
        <header id="site-header" className={styles.header}>
            <div className={styles.brand}>
                <h1 className={styles.title}>
                    <span className={styles.mainName}>
                        VIRTUAL
                    </span>
                    <span className={styles.subtitle}>
                        Experience
                    </span>
                </h1>
            </div>
        </header>
    )
};

export default Header;

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "../modules/Navbar.module.css";

function Navbar({ user, onLogout }) {
  const [showBrand, setShowBrand] = useState(false);

  // Watch the main Header and show the small logo when it leaves the screen.
  useEffect(() => {
    const header = document.getElementById("site-header");

    if (!header) return;

    const observer = new IntersectionObserver(([entry]) => {
      setShowBrand(!entry.isIntersecting);
    });

    observer.observe(header);

    return () => observer.disconnect();
  }, []);

  return (
    <nav className={styles.navbar}>

      {showBrand && (
        <Link to="/" className={styles.navBrand}>
          <h1 className={styles.navTitle}>
            <span className={styles.navMainName}>VIRTUAL</span>
            <span className={styles.navSubtitle}>Experience</span>
          </h1>
        </Link>
      )}

      <ul className={styles.navList}>
        <li>
          <Link to="/" className={styles.navLink}>Home</Link>
        </li>

        <li>
          <Link to="/products" className={styles.navLink}>Marketplace</Link>
        </li>

        <li>
          <Link to="/cart" className={styles.navLink}>Cart</Link>
        </li>

        <li>
          <Link to="/order-history" className={styles.navLink}>My Orders</Link>
        </li>
      </ul>

      <div className={styles.authArea}>
        {user ? (
          <>
            <Link to='/profile' className={styles.profileLink}>Hi {user.username}!</Link>
            <button
              onClick={onLogout}
              className={styles.loginButton}
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className={styles.loginButton}
          >
            Login
          </Link>
        )}
      </div>

    </nav>
  );
}

export default Navbar;




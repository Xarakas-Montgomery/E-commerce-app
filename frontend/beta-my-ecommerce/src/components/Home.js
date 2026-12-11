import React from "react";
import { Link } from "react-router-dom";
import styles from '../modules/Home.module.css'



function Home () {

    return (
        <main className={styles.home}>
            <section className={styles.hero}>

                <span className={styles.eyebrow}>
                YOUR NEXT LEVEL STARTS HERE
                </span>

                <h2 className={styles.title}>
                WELCOME TO OUR
                <span> GAMING STORE</span>
                </h2>

                <p className={styles.description}>
                Discover your next favourite gear.
                Explore our collection and level up your gaming experience.
                </p>

                <Link to="/products" className={styles.exploreButton}>
                EXPLORE PRODUCTS
                <span className={styles.arrow}>→</span>
                </Link>

            </section>
        </main>
  );

};

export default Home;
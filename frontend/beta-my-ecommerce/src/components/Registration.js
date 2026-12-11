import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../modules/Registration.module.css';

//TO STYLE ERRORS
import StatusResult from './StatusResult';

function Registration() {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;

    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();

        try {
            const response = await fetch(`${API_URL}/users/register`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    e_mail: email,
                    username: username,
                    password: password
                })
            });

            if (response.ok) {
                navigate('/');
            } else {
                const data = await response.json();
                setError(data.message);
            }

        } catch (error) {
            setError('Something went wrong. Please try again.');
        }
    }

    return (
        // Main container: centres the registration card on the page
        <main className={styles.registerPage}>

            {/* Card containing the entire registration form */}
            <section className={styles.registerCard}>

                <h1 className={styles.registerTitle}>REGISTER</h1>

                <p className={styles.registerDescription}>
                    Create your account and level up your gaming experience.
                </p>

                <form className={styles.registerForm} onSubmit={handleSubmit}>

                    {/* Email field */}
                    <label className={styles.registerLabel} htmlFor='email'>
                        Email
                        <input
                            className={styles.registerInput}
                            type='email'
                            name='e_mail'
                            id='email'
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                    </label>

                    {/* Username field */}
                    <label className={styles.registerLabel} htmlFor='username'>
                        Username
                        <input
                            className={styles.registerInput}
                            type='text'
                            name='username'
                            id='username'
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                        />
                    </label>

                    {/* Password field */}
                    <label className={styles.registerLabel} htmlFor='password'>
                        Password
                        <input
                            className={styles.registerInput}
                            type='password'
                            name='password'
                            id='password'
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </label>

                    <button className={styles.registerButton} type='submit'>
                        Register
                    </button>

                    {/* Displays the existing registration error, if any */}
                        {error && (
                            <StatusResult
                                type="error"
                                message={error}
                            />
                        )}

                </form>

                {/* Link for users who already have an account */}
                <p className={styles.loginPrompt}>
                    Already have an account?{' '}
                    <Link className={styles.loginLink} to='/login'>
                        Login
                    </Link>
                </p>

            </section>

        </main>
    );
}

export default Registration;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from '../modules/Login.module.css';

//TO STYLE ERRORS
import StatusResult from './StatusResult';

function Login({ fetchUser }) {
    //FOR DEPLYOMENT
    const API_URL = process.env.REACT_APP_API_URL;


    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        console.log('Password length:', password.length);

        try {
            //Initiating the Loading and Error state for a better expierence. 
            setError('');
            setIsLoading(true);

            const response = await fetch(`${API_URL}/users/login`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    login: username,
                    password: password
                })
            });

            if (response.ok) {
                await fetchUser();
                navigate('/');
            } else {
                const data = await response.json();
                setError(data.message);
            }

        } catch (error) {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className={styles.loginPage}>

            {/* Card containing the login form */}
            <section className={styles.loginCard}>

                <h1 className={styles.loginTitle}>LOGIN</h1>

                <p className={styles.loginDescription}>
                    Welcome back. Ready to level up?
                </p>

                <form className={styles.loginForm} onSubmit={handleSubmit}>

                    {/* Username or email field */}
                    <label className={styles.loginLabel} htmlFor='username'>
                        Username or Email

                        <input
                            className={styles.loginInput}
                            type='text'
                            name='username'
                            id='username'
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                        />
                    </label>

                    {/* Password field */}
                    <label className={styles.loginLabel} htmlFor='password'>
                        Password

                        <input
                            className={styles.loginInput}
                            type='password'
                            name='password'
                            id='password'
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                        />
                    </label>

                    <button className={styles.loginButton} type='submit' disabled={isLoading}>
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>

                    {/* Displays login errors */}
                    {error && (
                        <StatusResult
                            type="error"
                            message={error}
                        />
                    )}

                    {isLoading && (
                        <StatusResult
                            type="loading"
                            message="Logging you in..."
                        />
                    )}

                </form>

                {/* GitHub authentication */}
                <a
                    className={styles.githubLink}
                    href={`${API_URL}/auth/github`}
                >
                    Continue with GitHub
                </a>

                {/* Link to registration */}
                <p className={styles.registerPrompt}>
                    Don't you have an account yet?{' '}
                    <Link className={styles.registerLink} to="/register">
                        Register
                    </Link>
                </p>

            </section>

        </main>
    );
};

export default Login;

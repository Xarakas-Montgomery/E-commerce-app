//THIS PAGE WILL BE RESPONSIBLE TO HANDLE TO VIEW THE STYLE PAGE IN CASE SOME COMPONENTS SHOULD CATCH ERRORS. 
import React from "react";

//LUCIDE LIBRARY. It's a React library which provides some tools to use for styling, like icons, which I'm going to use for styling purposes.
import { LoaderCircle, AlertCircle, ShoppingBag, CheckCircle } from "lucide-react";
import styles from '../modules/StatusResult.module.css';

function StatusResult({ type, message }) {

    // Select the appropriate icon and heading for each status.
    const statusConfig = {
        loading: {
            icon: LoaderCircle,
            title: 'Please wait...',
            className: styles.loading
        },
        error: {
            icon: AlertCircle,
            title: 'Something went wrong',
            className: styles.error
        },
        empty: {
            icon: ShoppingBag,
            title: 'Nothing here yet',
            className: styles.empty
        },
        success: {
            icon: CheckCircle,
            title: 'Success!',
            className: styles.success
        }
    };

    // Get the configuration matching the supplied type.
    const currentStatus = statusConfig[type] || statusConfig.error;

    // Store the selected icon in a variable.
    const Icon = currentStatus.icon;

    return (
        <main className={styles.statusPage}>
            <section className={`${styles.statusResult} ${currentStatus.className}`}>
                <Icon className={styles.icon} size={48} />

                <h2 className={styles.title}>
                    {currentStatus.title}
                </h2>

                <p className={styles.message}>
                    {message}
                </p>
            </section>
        </main>
    );
}

export default StatusResult;

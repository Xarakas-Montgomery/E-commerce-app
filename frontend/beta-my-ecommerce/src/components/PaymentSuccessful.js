import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from "react-router-dom";

import stripePromise from "../config/stripe"

//TO STYLE ERRORS
import StatusResult from './StatusResult';

function PaymentSuccessful() {

    const [error, setError] = useState('');
    const [pay_status, setPay_status] = useState(null);
    const [searchParams ] = useSearchParams();
    const client_secret = searchParams.get('payment_intent_client_secret');

    useEffect(() => {
        //This value is needed for polling (Rendering the updated data information on the page without reloading, at regular intervals).
        let interval = null;

        //This value is needed to prevent to Stripe running while users left the PaymentSuccess page.
        //Component is on PaymentSuccessful, active on page.
        let isActive = true;

            const stripeResponse = async () => {
                try {
                    if (!client_secret) {
                        //C_S stands for client_secret
                        throw new Error ('C_S: Payment Information not found. Please try again')
                    }

                    const response = await stripePromise;
                    const stripe = await response.retrievePaymentIntent(client_secret);

                    if (stripe.error) {
                        //P_I stands for payment Intent
                        throw new Error ('P_I: Something went wrong. Please review your details again.')
                    }

                    if (!stripe.paymentIntent) {
                        throw new Error ('Payment not found. Please try again!')
                    }
                    
                    //don't update React state if the component is no longer active.
                    if (!isActive) return;
                    setPay_status(stripe.paymentIntent.status);
                    
                    //This is to re-render the payment status every 5 seconds without reloading the page
                    //This is also to prevent that unnecessary interval from continuing.
                    //That is why we assign interval to 'null' and reassign it again to null in our clean-up function.
                    if (stripe.paymentIntent.status === 'processing' && interval === null) {
                        interval = setInterval(stripeResponse, 5000);
                    }
                    if (stripe.paymentIntent.status !== 'processing' && interval !== null) {
                        clearInterval(interval)
                        //we're telling JavaScript that no interval is currently running.
                        //This also prevents us from accidentally creating duplicate intervals.
                        interval = null;
                    }
                } catch (error) {
                    console.error('Payment error:', error);
                    if (!isActive) return;
                    setError('Failed to process the payment. Please try again.');
                }
        }
        stripeResponse();
        return () => {
            //Returning the same value on false cause the component is leaving the page, not active.
            isActive = false;
            clearInterval(interval);
        };
    }, [client_secret])

    //SHOWS AN ERROR STYLED PAGE
    if (error) {
        return (
            <StatusResult
                type="error"
                message={error}
            />
        );
    }

    return (
        <div>
            {
                pay_status === null || pay_status === 'processing'
                    ? ( <StatusResult
                            type="loading"
                            message="Checking your payment status..."
                        /> )
                    : pay_status === 'succeeded'
                        ? ( <StatusResult
                                type="success"
                                message="Your payment was successful. Thank you for your purchase!"
                            /> )
                        : ( <StatusResult
                                type="error"
                                message="Your payment was unsuccessful. Please review your payment details and try again."
                            /> )
            }


                <Link to='/'>Home</Link>
                <Link to='/products'>Keep Shopping!</Link>
        </div>
    )

};

export default PaymentSuccessful;
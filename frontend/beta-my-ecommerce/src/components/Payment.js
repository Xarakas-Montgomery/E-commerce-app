import React, { useState, useEffect } from 'react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

//TO STYLE ERRORS
import StatusResult from './StatusResult';

function Payment () {

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [paymentSucceeded, setPaymentSucceeded] = useState(false);

    const stripe = useStripe()
    const elements = useElements();

    async function handleSubmit (event) {
        event.preventDefault();
        if (!stripe || !elements) {
            return;
        }
        try {
            setError('');
            setIsLoading(true);
            const result = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: 'http://localhost:3001/success'
                }
            });

            if (result.error) {
                console.error(result.error);
                setError(result.error.message);
            }

            if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
                setPaymentSucceeded(true);
            }
        } catch (error) {
            console.error('Payment error:', error);
            setError('Payment went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            {paymentSucceeded ?  (
                <StatusResult
                    type="success"
                    message="Payment succeeded! Thank you for your purchase."
                />) : (

                <form onSubmit={handleSubmit}>
                    <PaymentElement /> 
                        {error && (
                            <StatusResult
                                type="error"
                                message={error}
                            />
                        )}
                    
                        {isLoading && (
                            <StatusResult
                                type="loading"
                                message="Processing your payment securely..."
                            />
                        )}

                    <button type="submit" disabled={isLoading}>
                        {isLoading ? 'Processing...' : 'Pay now.'}
                    </button>
                    
                </form> ) 
            }
        </div>
    )
};

export default Payment;
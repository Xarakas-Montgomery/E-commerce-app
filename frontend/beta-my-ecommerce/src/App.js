import './App.css';
import { useState, useEffect } from 'react';
import { Routes, Route, createBrowserRouter, RouterProvider, createRoutesFromElements, Navigate, useNavigate } from 'react-router-dom';

//IMPORTING COMPONENTS
import Home from './components/Home';
import Header from './components/Header';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Registration from './components/Registration';
import Marketplace from './components/Marketplace';
import ProductDetails from './components/ProductDetails';
import Checkout from './components/Checkout';
import Cart from './components/Cart';
import PaymentSuccessful from './components/PaymentSuccessful';
import OrderHistory from './components/OrderHistory';
import StatusResult from './components/StatusResult';
import AddItem from './components/AddItem';
import Profile from './components/Profile';
import MyListings from './components/MyListings';
import UpdateItem from './components/UpdateItem';

/*const router = createBrowserRouter(createRoutesFromElements(
  <Route path= element={} />
));*/

function App() {
  //FOR DEPLYOMENT
  const API_URL = process.env.REACT_APP_API_URL;
  
  //Login-button and redirection purposes based on the user IF logged in or not.
  const [user, setUser] = useState(null);

  //Tracks whether the initial authentication check is still in progress.
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUser = async () => {

        try {

            const response = await fetch(`${API_URL}/auth/account`, {
            credentials: 'include'
          })

          if (response.ok) {
            const data = await response.json();
            setUser(data);
          } else {
              setUser(null);
          }

        } catch (error) {
          console.error('Something went wrong', error);
        } finally {

          setAuthLoading(false);
      }
    }

  useEffect(() => {

    fetchUser();
  }, []);

  const handleLogout = async () => {

    try {
      const response = await fetch(`${API_URL}/users/logout`, {
        method: 'POST',
        credentials: 'include'
      })

      if (response.ok) {
        setUser(null);
        navigate('/')
      }
    } catch (error) {
      console.error('Something went wrong', error);
    }
  }

  return (
    <>

      <Header />
      <Navbar user={user} onLogout={handleLogout} />
      
      <Routes>
        <Route path="/" element={ <Home /> } />
        <Route path='/login' element={ <Login fetchUser={fetchUser}/> } />
        <Route path='/register' element={ <Registration/> } />
        <Route path='/products' element={ <Marketplace/> } />
        <Route path='/products/:id' element={ <ProductDetails/> } />
        <Route path='/success' element={ <PaymentSuccessful />} />

        <Route path='/cart' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
              ? <Cart />
              : <Navigate to='/login' replace />
        }
        />

        <Route path='/checkout' element={ 
          authLoading
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
              ? <Checkout />
              : <Navigate to='/login' replace />
        }
        />
        
        <Route path='/order-history' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
                ? <OrderHistory />
                : <Navigate to='/login' replace />
        }
        />

        <Route path='/add-item' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
                ? <AddItem />
                : <Navigate to='/login' replace />
        }
        />

        <Route path='/profile' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
                ? <Profile user={user} handleLogout={handleLogout} />
                : <Navigate to='/login' replace />
        }
        />

        <Route path='/my-listings' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
                ? <MyListings />
                : <Navigate to='/login' replace />
        }
        />

        <Route path='/edit-item/:id' element={ 
          authLoading 
            ? <StatusResult type="loading" message="Please wait while we verify your session..." />
            : user
                ? <UpdateItem />
                : <Navigate to='/login' replace />
        }
        />
      </Routes>

    </>

  );
}

export default App;

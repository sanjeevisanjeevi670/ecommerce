import React, { createContext, useEffect, useState } from 'react';
import axios from "axios";
import { useNavigate } from "react-router-dom";
import api from '../utils/api';

export const GeneralContext = createContext();

const GeneralContextProvider = ({children}) => {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usertype, setUsertype] = useState('');

  const [productSearch, setProductSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);

  // (optional) keep axios global interceptor if you still use axios directly elsewhere
  axios.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  useEffect(()=>{
    // only fetch cart if token exists
    const token = localStorage.getItem('token');
    if (token) {
      fetchCartCount();
    } else {
      setCartCount(0);
    }
  }, []);

  const fetchCartCount = async () =>{
    try {
      const res = await api.get('/api/cart/fetch-cart'); // sends Bearer token automatically
      const count = Array.isArray(res.data) ? res.data.length : 0;
      setCartCount(count);
      return count;
    } catch (err) {
      console.error('Cart fetch error:', err);
      // if 401 or error, clear cart count
      setCartCount(0);
      return 0;
    }
  }

  const handleSearch = () =>{
    navigate('#products-body');
  }

  // LOGIN
  const login = async () => {
    if (!email || !password) {
      alert("Email and password are required!");
      return;
    }

    try {
      const loginInputs = { email: email.trim(), password };
      const res = await axios.post('http://localhost:6001/api/users/login', loginInputs);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data._id);
      localStorage.setItem('userType', res.data.usertype);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('email', res.data.email);

      // after login, fetch cart count
      await fetchCartCount();

      if (res.data.usertype === 'customer') {
        navigate('/');
      } else if (res.data.usertype === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      // show server message if present, otherwise generic
      const serverMsg = err.response?.data?.message || err.response?.data?.error;
      console.error("Login failed (full error):", err);
      alert(serverMsg || "Login failed! Check credentials or server logs.");
    }
  };

  // REGISTER
  const inputs = {username, email, usertype, password};
  const register = async () =>{
    try {
      const res = await axios.post('http://localhost:6001/api/users/register', inputs);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data._id);
      localStorage.setItem('userType', res.data.usertype);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('email', res.data.email);

      await fetchCartCount();

      if(res.data.usertype === 'customer'){
        navigate('/');
      } else if(res.data.usertype === 'admin'){
        navigate('/admin');
      }
    } catch (err) {
      alert("Registration failed!!");
      console.error(err.response?.data || err.message);
    }
  }

  // LOGOUT
  const logout = () =>{
    localStorage.clear();
    setCartCount(0);
    navigate('/');
  }

  return (
    <GeneralContext.Provider 
      value={{
        login, register, logout,
        username, setUsername,
        email, setEmail,
        password, setPassword,
        usertype, setUsertype,
        productSearch, setProductSearch,
        handleSearch,
        cartCount,
        setCartCount,
        fetchCartCount  
      }}>
      {children}
    </GeneralContext.Provider>
  )
}

export default GeneralContextProvider;

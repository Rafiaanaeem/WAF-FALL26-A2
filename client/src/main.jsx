import React from 'react';import {createRoot} from 'react-dom/client';import {BrowserRouter} from 'react-router-dom';import {Store} from './context/Store';import App from './App';import './index.css';
createRoot(document.getElementById('root')).render(<BrowserRouter><Store><App/></Store></BrowserRouter>);

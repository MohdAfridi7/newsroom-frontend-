import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.jsx';
import './index.css';
const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 60000, refetchOnWindowFocus: false, retry: 1 } } });
createRoot(document.getElementById('root')).render(<React.StrictMode><HelmetProvider><QueryClientProvider client={qc}><BrowserRouter><App /></BrowserRouter></QueryClientProvider></HelmetProvider></React.StrictMode>);

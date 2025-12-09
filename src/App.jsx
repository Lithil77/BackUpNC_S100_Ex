
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import './index.css';
import { ColorProvider } from './Context/ColorContext.jsx';
import Dashboard from './Product/Components/S-100-ExchangeSet/Dashboard.jsx';
import { S100ExchangeSetProvider } from './Product/Components/S-100-ExchangeSet/Context/S100ExchangeSetContext.jsx';


function App() {
    document.title = 'NC_S100_Exchangeset-builder';
    return (
        <ColorProvider>
            <S100ExchangeSetProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                    </Routes>
                </Router>
            </S100ExchangeSetProvider>

            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
                style={{ maxWidth: '80%', width: 'auto', height: '60px' }}
            />


        </ColorProvider>
    );
}

export default App;









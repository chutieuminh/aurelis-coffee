import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import './index.css';
import './styles/aurelis-motion.css';
import './styles/aurelis-menu-detail.css';
import './styles/aurelis-customer-pages.css';

const demo = import.meta.env.VITE_DEMO_MODE === 'true';
const Router = demo ? HashRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#2B1E1A',
          borderRadius: 10,
          fontFamily: "'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif",
        },
      }}
    >
      <Router>
        <AuthProvider>
          <CartProvider>
            {demo && <div role="status" style={{background:'#2b1e1a',color:'#fff',textAlign:'center',padding:'6px 12px',fontSize:12}}>Bản demo chỉ đọc · Không thực hiện giao dịch thật</div>}
            <App />
          </CartProvider>
        </AuthProvider>
      </Router>
    </ConfigProvider>
  </React.StrictMode>,
);

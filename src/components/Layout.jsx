import React from 'react';
import Navbar from './Navbar';
import { Outlet } from 'react-router-dom';

const Layout = () => {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>

      <style>{`
            .app-layout {
              display: flex;
              flex-direction: column;
              min-height: 100vh;
            }
            .main-content {
              flex: 1;
              position: relative;
            }
            /* Add padding for mobile nav which is fixed height 70px */
            @media (max-width: 768px) {
               .main-content {
                  padding-top: 70px;
               }
            }
        `}</style>
    </div>
  );
};

export default Layout;

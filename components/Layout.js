import React from "react"; 
import styles from "../src/pages/menu/DynamicForm.module.css";
import { Toaster } from 'react-hot-toast';  
const Layout = ({ children }) => {
  return (
    <>
      
        <main>{children}</main>
       
      {/* <Footer /> */}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
            minWidth: '200px',
            padding: '20px 24px',
            fontSize: '16px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          },
          success: {
            iconTheme: {
              primary: 'green',
              secondary: 'white',
            },
            iconSize: '28px',
          },
          error: {
            iconTheme: {
              primary: 'red',
              secondary: 'white',
            },
            iconSize: '28px',
          },
          className: styles.enlargedtoast,
        }}
      />
    </>
  );
};

export default Layout;
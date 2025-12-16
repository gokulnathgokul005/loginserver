'use client' 
import React, { useEffect} from "react";
import { API_CONFIG } from './config';
import MenuPage from "./menu/menus";  
import { useRouter } from 'next/navigation';


export default function Home({ menuDataSource }) {

    const router = useRouter();

  useEffect(() => {
    const isAuthenticated = localStorage.getItem('isAuthenticated');

    if (isAuthenticated !== 'true') {
      router.push('/administrator');  
    }
  }, [router]);

   
  return (
   <>
 
       <div className="dashbord-screen">
        <MenuPage
          masterMenus={menuDataSource.filter(
            (item) => item.sdynamicdesign?.toLowerCase() === "true"
          )}
          transactionMenus={menuDataSource.filter(
            (item) => item.sdynamicdesign?.toLowerCase() === "false"
          )}
          configMenus={menuDataSource.filter(
            (item) => item.sdynamicdesign?.toLowerCase() === "config"
          )}

       />
    
       </div>
  
   </>
    
  )
}
 
 
 
export async function getStaticProps() {
  try {
    console.log("Starting getStaticProps...");
   
    const url = `${API_CONFIG.DMSurl}/menu/getDynamicMenu`;
    console.log(`Fetching menu data from ${url}`);
 
    const menuRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
 
    console.log(`Status Code: ${menuRes.status}`);
    console.log("Headers:", menuRes.headers);
 
    if (!menuRes.ok) {
      console.error(`Menu fetch failed with status: ${menuRes.status}`);
      const errorBody = await menuRes.text();
      console.error("Error body:", errorBody);
    } else {
      console.log("Menu fetch successful");
    }
 
    const menuData = menuRes.ok ? await menuRes.json() : [];
    console.log("Menu Data:", menuData);
 
    return {
      props: {
        menuDataSource: Array.isArray(menuData) ? menuData : [],
        form2: [],
      },
    };
  } catch (error) {
    console.error("🔥 Error in getStaticProps:", error.message);
    console.error(error);
 
    return {
      props: {
        menuDataSource: [],
        form2: [],
      },
    };
  }
}
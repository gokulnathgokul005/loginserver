import React, { useRef, useState } from "react";
import { Toast } from "primereact/toast";
 import "primereact/resources/themes/lara-light-indigo/theme.css"; 
import "primereact/resources/primereact.min.css";
import { API_CONFIG } from "./config";
import { useRouter } from 'next/navigation';


const Administrator = () => { 
     const [username, setUsername] = useState("");
     const [password, setPassword] = useState("");
     const toast = useRef<Toast>(null);
     const router = useRouter();


const showToast = (
  severity: "success" | "info" | "warn" | "error" | "secondary" | "contrast",
  summary: string,
  detail: string
) => {
  toast.current?.show({
    severity,
    summary,
    detail,
    life: 3000,
  });
};


const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
 
    try {
      const res = await fetch(`${API_CONFIG.DMSurl}/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

   const result = await res.json();

      if (res.ok) { 
         localStorage.setItem('isAuthenticated', 'true');
         
      showToast("success", "Success", result.message);
        setTimeout(() => {
          router.push('/adminDashboard');
          }, 1000);
      }
      else {
         showToast("error", "Login Failed", result.message);
      }
    } catch (err) {  
        showToast("warn", "Error", "Server not reachable");
    }
  };

  return (
    <>
          <Toast ref={toast} />
    <div className="admin-wrapper">
      <div className="login-container">
        <div className="heading">DMS</div>
        <form onSubmit={handleSubmit} className="form">
          <input
            required
            className="input"
            type="text"
            name="username"
            id="username"
            placeholder="Username"
             value={username}
              onChange={(e) => setUsername(e.target.value)}
          />
          <input
            required
            className="input"
            type="password"
            name="password"
            id="password"
            placeholder="Password"
             value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
 
          <input className="login-button" type="submit" value="Sign In" />
        </form>

       
 
      </div>
    </div>
    </>
  );
};

export default Administrator;

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";

//Icons
import { FiUsers, FiGrid, FiPlay, FiFolder, FiTag } from "react-icons/fi";
import { HiOutlineDocumentText, HiOutlineClipboardList } from "react-icons/hi";
import {
  MdOutlineSyncAlt,
  MdOutlineDynamicFeed,
  MdOutlineCategory,
  MdOutlineAdminPanelSettings,
} from "react-icons/md";
import { TbSettingsAutomation } from "react-icons/tb";
import { RiOrganizationChart } from "react-icons/ri";
import { FaSitemap } from "react-icons/fa";
import { FiSettings } from "react-icons/fi";
 
import DocumentDashboard from "./DocumentDashboard";
 
interface MenuItem {
  menuurl: string;
  parentmenuid: string;
  nmenucode: number;
  smenuname: string;
  nstatus: string;
}

interface MenuPageProps {
  masterMenus: MenuItem[];
  transactionMenus: MenuItem[];
  configMenus: MenuItem[];
}

const menuNameMapping: Record<string, string> = {
  Revk: "Document Review",
  Worl: "DMS Workflow",
  Intitz: "Document Initiation",
  Exph: "Explorer",
  Cate: "Document Category",
  Orga: "Organisation",
  calen: "Agaram Calendar",
  chtb: "ChatBot",
  TempDes: "Template Design",
  "Dyn:": "Dynamic Forms",
  "Wrk:": "WorkFlow Design",
  cs: "Content Search",
  req: "Document Request",
  Apr: "Document Approve",
  res: "Document Response",
};

const componentMap: Record<string, React.ComponentType<any>> = {
 
};

const getIcon = (name: string) => {
  switch (name) {
   
    case "Password Policy":
      return (
        <img src="/dashboard/passwordpolicy.svg" alt="file" className="" />
      );
   
    default:
      return <img src="/dashboard/ftp.svg" alt="file" className="" />;
  }
};

const MenuPage: React.FC<MenuPageProps> = ({
  masterMenus,
  transactionMenus,
  configMenus,
}) => {
  const [isSidebarHovered, setSidebarHovered] = useState(false);
  const [isMastersHovered, setMastersHovered] = useState(false);
  const [isTransactionHovered, setTransactionHovered] = useState(false);
  const [isConfigHovered, setConfigHovered] = useState(false);
  const [activeComponent, setActiveComponent] =
    useState<string>("Document Dashboard");
  const [activeMenu, setActiveMenu] = useState("home");
  const sidebarRef = useRef<HTMLDivElement | null>(null);

  const mappedTransactionMenus = useMemo(() => {
    return transactionMenus
      .map((item) => {
        const key = item.smenuname.trim();
        const displayName = menuNameMapping[key] || key;
        return {
          ...item,
          displayName,
          componentName: displayName,
        };
      })
      .filter((item) => componentMap[item.componentName])
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  }, [transactionMenus]);

  const handleHomeClick = () => {
    setSidebarHovered(true);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      sidebarRef.current &&
      !sidebarRef.current.contains(event.target as Node)
    ) {
      setSidebarHovered(false);
    }
  };

  const ComponentToRender = useMemo(() => {
    return componentMap[activeComponent] || DocumentDashboard;
  }, [activeComponent]);

  useEffect(() => {
    if (isSidebarHovered) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarHovered]);

  return (
    <>
      <div className="sidebar-icon">
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          <li
            onClick={() => {
              handleHomeClick(); // your custom logic
              setActiveMenu("home"); // update the active menu
            }}
            style={{ cursor: "pointer" }}
          >
            <img
              src={
                activeMenu === "home"
                  ? "/dashboard/home-blue.svg"
                  : "/dashboard/home.svg"
              }
              alt="file"
              className=""
            />
            <span>Home</span>
          </li>
          {/* Masters Section */}
          <li
            onClick={() => {
              handleHomeClick();
              setActiveMenu("master");
            }}
          >
            <div style={{ color: "#93c5fd" }}>
              <img
                src={
                  activeMenu === "master"
                    ? "/dashboard/master-blue.svg"
                    : "/dashboard/setup.svg"
                }
                alt="file"
                className=""
              />
              {isSidebarHovered && <span>Masters</span>}
            </div>
          </li>
          <li>
            <img
              src={
                activeMenu === "explore"
                  ? "/dashboard/explorer-blue.svg"
                  : "/dashboard/explorer.svg"
              }
              alt="file"
              className=""
            />
            <span>Explore</span>
          </li>
          <li>
            <img
              src={
                activeMenu === "menu"
                  ? "/dashboard/menu-blue.svg"
                  : "/dashboard/menu.svg"
              }
              alt="file"
              className=""
            />
            <span>Menu</span>
          </li>

          {/* Transaction Section */}
          <li
            onClick={() => {
              handleHomeClick(); // your custom logic
              setActiveMenu("transaction"); // update the active menu
            }}
            style={{ marginTop: "1rem" }}
          >
            <div style={{ color: "#93c5fd" }}>
              <img
                src={
                  activeMenu === "transaction"
                    ? "/dashboard/transaction-blue.svg"
                    : "/dashboard/transaction.svg"
                }
                alt="file"
                className=""
              />
              {isSidebarHovered && <span>Transaction</span>}
            </div>
          </li>
          <li>
            <img
              src={
                activeMenu === "templates"
                  ? "/dashboard/templates-blue.svg"
                  : "/dashboard/templates.svg"
              }
              alt="file"
              className=""
            />
            <span>Templates</span>
          </li>
        </ul>
        <ul className="sidebar-icon-bottom">
          {/* Configuration Section */}
          <li
            onClick={() => {
              handleHomeClick(); // your custom logic
              setActiveMenu("configuration"); // update the active menu
            }}
            style={{ marginTop: "1rem" }}
          >
            <div style={{ color: "#93c5fd" }}>
              <img
                src={
                  activeMenu === "configuration"
                    ? "/dashboard/settings-blue.svg"
                    : "/dashboard/settings.svg"
                }
                alt="file"
                className=""
              />
              {isSidebarHovered && <span>Configuration</span>}
            </div>
          </li>
          <li>
            <img
              src={
                activeMenu === "logout"
                  ? "/dashboard/logout-blue.svg"
                  : "/dashboard/logout.svg"
              }
              alt="file"
              className=""
            />
            <span>Logout</span>
          </li>
        </ul>
      </div>
      {isSidebarHovered && (
        <div
          ref={sidebarRef}
          className={`sidebar ${isSidebarHovered ? "open" : "hidden"}`}
        >
          <img src="/dashboard/logo.svg" alt="file" className="menu-logo" />
          <div>
            <h2>Explorer</h2>
            <button className="button-border">
              <img src="/dashboard/createicon.svg" alt="file" className="" />
            </button>
            <button className="vector-img">
              <img src="/dashboard/menu-vector.svg" alt="file" className="" />
            </button>
            <button
              className="vector-img right-close"
              onClick={() => setSidebarHovered(false)}
            >
              <img src="/dashboard/onclose.svg" alt="file" className="" />
            </button>
          </div>
          <div className="search-menu">
            <img src="/dashboard/search.svg" alt="search"></img>
            <input type="text" placeholder="Search..." />
          </div>
          <div className="breadcrumb-container">
            <img
              src="/dashboard/location.svg"
              alt="file"
              className=""
              style={{ width: "18px" }}
            />
            <span className="breadcrumb-link">Dashboard</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">Document</span>
          </div>
          <div className="section">
            {activeMenu === "home" && (
              <ul>
                <p className="menu-title">Home</p>
                {configMenus.map((item) => (
                  <li
                    onClick={() => setSidebarHovered(false)}
                    key={item.nmenucode}
                  >
                    <Link href={`/menu/${item.nmenucode}`} legacyBehavior>
                      <a>
                        <span style={{ color: "#60a5fa" }}>
                          {getIcon(item.smenuname)}
                        </span>
                        <span>{item.smenuname}</span>
                      </a>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {activeMenu === "master" && (
              <ul>
                <p className="menu-title">Master</p>
                {masterMenus.map((item) => (
                  <li
                    onClick={() => setSidebarHovered(false)}
                    key={item.nmenucode}
                  >
                    <Link href={`/menu/${item.nmenucode}`} legacyBehavior>
                      <a>
                        <span style={{ color: "#60a5fa" }}>
                          {getIcon(item.smenuname)}
                        </span>
                        <span>{item.smenuname}</span>
                      </a>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {activeMenu === "transaction" && (
              <ul>
                <p className="menu-title">Transaction</p>
                {mappedTransactionMenus.map((item) => (
                  <li
                    onClick={() => setSidebarHovered(false)}
                    key={item.nmenucode}
                  >
                    <a onClick={() => setActiveComponent(item.componentName)}>
                      <span
                        style={{
                          color:
                            activeComponent === item.componentName
                              ? "#2563eb"
                              : "#60a5fa",
                        }}
                      >
                        {getIcon(item.displayName)}
                      </span>
                      <span>{item.displayName}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {activeMenu === "configuration" && (
              <ul>
                <p className="menu-title">Configuration</p>
                {configMenus.map((item) => (
                  <li
                    onClick={() => setSidebarHovered(false)}
                    key={item.nmenucode}
                  >
                    <Link href={`/menu/${item.nmenucode}`} legacyBehavior>
                      <a>
                        <span style={{ color: "#60a5fa" }}>
                          {getIcon(item.smenuname)}
                        </span>
                        <span>{item.smenuname}</span>
                      </a>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Main Panel */}
      <main
        style={{
          marginLeft: "70px",
          transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          minHeight: "calc(100vh - 66px)",
        }}
      >
        <div className="h-full z-0" style={{ minHeight: "100%" }}>
          <ComponentToRender />
        </div>
      </main>
    </>
  );
};

// // Styles
// const iconStyle = { fontSize: "1.5rem", minWidth: "30px" };

// const menuHeaderStyle: React.CSSProperties = {
//   display: "flex",
//   alignItems: "center",
//   gap: "0.75rem",
//   padding: "0.75rem 1.25rem",
//   cursor: "pointer",
//   borderRadius: "6px",
//   userSelect: "none",
//   fontWeight: 700,
//   fontSize: "1.2rem",     // Increased header text size
//   letterSpacing: "0.03em",
// };

// const sharedMenuItemStyle: React.CSSProperties = {
//   display: "flex",
//   alignItems: "center",
//   gap: "0.5rem",           // Restored readable spacing
//   padding: "0.35rem 0.75rem",
//   color: "#000",
//   textDecoration: "none",
//   fontSize: "1.15rem",     // Increased menu item text size
//   borderRadius: "6px",
//   backgroundColor: "transparent",
//   width: "100%",
//   border: "none",
//   textAlign: "left",
//   cursor: "pointer",
// };
// const menuItemStyle: React.CSSProperties = {
//   ...sharedMenuItemStyle,
//   color: "#cbd5e1",
//   fontWeight: 500,
// };

// const hoverEnter = (e: any) => {
//   e.currentTarget.style.backgroundColor = "#2563eb";
//   e.currentTarget.style.color = "#fff";
// };

// const hoverLeave = (e: any) => {
//   e.currentTarget.style.backgroundColor = "transparent";
//   e.currentTarget.style.color = "#cbd5e1";
// };

// const submenuStyle = (isHovered: boolean): React.CSSProperties => ({
//   listStyle: "none",
//   paddingLeft: "1rem",
//   maxHeight: isHovered ? '1000px' : '0',
//   opacity: isHovered ? 1 : 0,
//   overflow: "hidden",
//   transition: "max-height 0.6s ease, opacity 0.5s ease",
// });

export default MenuPage;

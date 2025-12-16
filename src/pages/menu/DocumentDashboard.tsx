import React, { useEffect, useRef, useState } from "react";
import styles from "../../styles/DynamicLayout.module.css";
 
import { API_CONFIG } from "../config";
import { Box, IconButton, Menu, MenuItem, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRocket } from "@fortawesome/free-solid-svg-icons"; 
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Close, Star, StarBorder } from "@mui/icons-material";

interface Task {
  name: string;
  status: string;
  owner: string;
  date: string;
}
interface Space {
  id: number;
  name: string;
  origin: string;
  visited: string;
  description: string;
  category: string;
  userName: string;
  isFavorite: boolean;
}
interface FileItem {
  type: string;
  label?: string;
  name?: string;
  icon?: string;
  is_favorite: boolean;
}

export default function DynamicLayout() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<FileItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [currentView, setCurrentView] = useState<"dashboard" | "space">(
    "dashboard"
  );
  const [selectedSpaceId, setSelectedSpaceId] = useState<number | null>(null);
  const [fullScreenMode, setFullScreenMode] = useState(false);

  const getDefaultIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "pdf":
        return "/dashboard/PDF.svg";
      case "xlsx":
      case "excel":
        return "/dashboard/XL.svg";
      case "folder":
        return "/dashboard/filefolder.svg";
      default:
        return "/dashboard/file.svg";
    }
  };

  const data = [
    { name: "Complete", value: 12000, color: "#008000" },
    { name: "Review", value: 5500, color: "#FFA500" },
    { name: "Approval", value: 3000, color: "#007bff" },
    { name: "Pending", value: 1500, color: "#ff4d4d" },
  ];

  // Fix center label rendering
  const renderCenterOverlay = ({ width, height }: any) => {
    const cx = width / 2;
    const cy = height / 2;

    return (
      <g>
        {/* Black Circle */}
        <circle cx={cx} cy={cy} r={55} fill="#000" />

        {/* Top text: Today */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff"
          fontSize={14}
        >
          Today
        </text>

        {/* Bottom text: Status */}
        <text
          x={cx}
          y={cy + 12}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff"
          fontSize={16}
          fontWeight="bold"
        >
          Status
        </text>
      </g>
    );
  };

  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    value,
    index,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 30; // Not +40
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const labelX = x + (x > cx ? 30 : -30);
    const textAnchor = x > cx ? "start" : "end";

    if (!isFinite(x) || !isFinite(y)) return null;

    return (
      <g>
        <line
          x1={cx + (outerRadius + 10) * Math.cos(-midAngle * RADIAN)}
          y1={cy + (outerRadius + 10) * Math.sin(-midAngle * RADIAN)}
          x2={x}
          y2={y}
          stroke={data[index].color}
          strokeWidth={2}
        />
        <line
          x1={x}
          y1={y}
          x2={labelX}
          y2={y}
          stroke={data[index].color}
          strokeWidth={2}
        />
        <circle cx={labelX} cy={y} r={4} fill={data[index].color} />
        <text
          x={labelX + (x > cx ? 10 : -10)}
          y={y - 5}
          textAnchor={textAnchor}
          fill="#000"
          fontWeight="bold"
        >
          {value.toLocaleString()}
        </text>
        <text
          x={labelX + (x > cx ? 10 : -10)}
          y={y + 12}
          textAnchor={textAnchor}
          fill="#555"
          fontSize={12}
        >
          {data[index].name}
        </text>
      </g>
    );
  };

  // useEffect(() => {
  //   const fetchFavorites = async () => {
  //     try {
  //       const response = await fetch(
  //         `${API_CONFIG.DMSurl}/api/doc/favourites`
  //       );
  //       if (!response.ok) throw new Error("Failed to fetch favorites");
  //       const data = await response.json();
  //       setFavorites(data);
  //     } catch (err) {
  //       console.error("Error fetching favorites:", err);
  //     }
  //   };
  //   fetchFavorites();
  // }, []);

  // useEffect(() => {
  //   const fetchTasks = async () => {
  //     try {
  //       const response = await fetch(`${API_CONFIG.DMSurl}/api/doc/getTasks`);
  //       if (!response.ok) {
  //         throw new Error(`HTTP error! status: ${response.status}`);
  //       }
  //       const data = await response.json();
  //       setTasks(data);
  //     } catch (err) {
  //       setError(err instanceof Error ? err.message : "Failed to fetch tasks");
  //       console.error("Error fetching tasks:", err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  //   fetchTasks();
  // }, []);
  //upload
  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const folderId = 1;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folderId", folderId.toString());

      try {
        const response = await fetch(
          `${API_CONFIG.DMSurl}/api/folders/uploadfiles`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (response.ok) {
          const result = await response.json();
          console.log("Upload success:", result);
          alert("uploaded");
        } else {
          console.error("Upload failed:", response.statusText);
        }
      } catch (error) {
        console.error("Error uploading file:", error);
      }
    }
  };
  //fav space
  // useEffect(() => {
  //   const fetchFavSpace = async () => {
  //     try {
  //       const response = await fetch(
  //         `${API_CONFIG.DMSurl}/api/spaces/getFavoritesSpace`
  //       );
  //       if (!response.ok) throw new Error("Failed to fetch favorite spaces");
  //       const data = await response.json();
  //       setSpaces(data);
  //     } catch (err) {
  //       console.error("Error fetching favorite spaces:", err);
  //     }
  //   };
  //   fetchFavSpace();
  // }, []);

  const handleFavClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleFavClose = () => {
    setAnchorEl(null);
  };
  const handleMenuItemClick = (id: number) => {
    setSelectedSpaceId(id);
    setCurrentView("space");
    setFullScreenMode(true);
    setAnchorEl(null);
  };

//   const toggleFavoriteSpace = async (spaceId: number, currentStatus: boolean) => {
//   try {
//     const response = await fetch(
//       `${API_CONFIG.DMSurl}/api/spaces/${spaceId}/favorite?isFavorite=${!currentStatus}`,
//       {
//         method: 'PATCH',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       }
//     );

//     if (!response.ok) throw new Error('Failed to update favorite status');
 
//      if (currentStatus) {
//       setSpaces(prevSpaces => prevSpaces.filter(space => space.id !== spaceId));
//     } else {

//     setSpaces(prevSpaces =>
//       prevSpaces.map(space =>
//         space.id === spaceId
//           ? { ...space, isFavorite: !space.isFavorite }
//           : space
//       )
//     );

//     }
//   } catch (err) {
//     console.error('Error updating favorite status:', err);
//   }
// };

  //fav end

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "text-red-500";
      case "In-Progress":
        return "text-orange-500";
      case "Completed":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  
  if (error) {
    return (
      <div className="flex justify-center items-center h-64 text-red-500">
        <p>Error: {error}</p>
      </div>
    );
  }

  if (currentView === "space" && selectedSpaceId) {
    return (
      <div className="p-4" style={{ marginTop: "60px" }}>
        <button
          onClick={() => {
            setCurrentView("dashboard");
            setFullScreenMode(false);
          }}
          className="flex items-center gap-2 mb-4 text-blue-600"
        >
          <ArrowBackIcon />
        </button>

        {/* <Page
          spaceName={
            spaces.find((space) => space.id === selectedSpaceId)?.name || ""
          }
          spaceId={selectedSpaceId}
          onClose={() => {
            setCurrentView("dashboard");
            setFullScreenMode(false);
          }}
        /> */}
      </div>
    );
  }

  return (
    <>
    </>
  //   <div className="mt-8">
  //     <div className="flex justify-between items-start bg-gray-50">
  //       <div>
  //         <h1 className="text-2xl font-bold text-black">Dashboard Overview</h1>
  //         <p className="text-sm text-gray-500 mb-1">
  //           Manage your projects, team, analytics and statistics
  //         </p>
  //       </div>

  //       <div className="d-inline-block items-center gap-4 ml-auto">
  //         <div className="d-inline-block items-center gap-2">
  //           <span className="text-sm text-gray-600">Quick Links</span>
  //           <div className="d-inline-block gap-2">
  //             {["sharefolder", "network", "onedrive", "googledrive"].map(
  //               (name) => (
  //                 <button key={name} className="bg-white p-2 rounded-full">
  //                   <img
  //                     src={`/dashboard/${name}.svg`}
  //                     className="img-fluid"
  //                     alt={name}
  //                   />
  //                 </button>
  //               )
  //             )}
  //           </div>
  //         </div>

  //         <button
  //           className="bg-black text-white create"
  //           onClick={handleFavClick}
  //         >
  //           <img
  //             src="/dashboard/createwp.svg"
  //             className="img-fluid mr-1"
  //             alt="Create Workspace"
  //           />
  //           Favourites Workspace
  //         </button>
  //         <Menu
  //           id="basic-menu"
  //           anchorEl={anchorEl}
  //           open={open}
  //           onClose={handleFavClose}
  //           slotProps={{ list: { "aria-labelledby": "basic-button" } }}
  //           sx={{ mt: 1 }}
  //         >
  //           {spaces.length === 0 ? (
  //             <MenuItem disabled sx={{ width: 250, opacity: 0.6 }}>
  //               No favorite workspaces found
  //             </MenuItem>
  //           ) : (
  //             spaces.map((space) => (
  //               <MenuItem
  //                 key={space.id}
  //                 onClick={() => handleMenuItemClick(space.id)}
  //                 sx={{
  //                   width: 250,
  //                   borderRadius: 2,
  //                   padding: 1.5,
  //                   display: "flex",
  //                   alignItems: "center",
  //                   gap: 2,
  //                   transition: "box-shadow 0.2s",
  //                   "&:hover": {
  //                     backgroundColor: '#f0f0f0',         
  //     border: '1px solid black',            
  //     boxShadow: 2,
  //                   },
  //                 }}
  //               >
  //                  <Box
  //   sx={{
  //     width: 36,
  //     height: 36,
  //     bgcolor: 'blue.100',
  //     borderRadius: 1,
  //     display: 'flex',
  //     alignItems: 'center',
  //     justifyContent: 'center',
  //   }}
  // >
  //   <FontAwesomeIcon icon={faRocket} style={{ fontSize: 16, color: '#348ceb' }} />
  // </Box>
  //                <Box sx={{ flex: 1 }}>
  //   <Typography variant="body1" fontWeight={500}>
  //     {space.name}
  //   </Typography>
  //   <Typography variant="body2" color="text.secondary">
  //     {space.category}
  //   </Typography>
  // </Box>

  // {/* <IconButton 
  //   onClick={(e) => {
  //     e.stopPropagation();
  //     toggleFavoriteSpace(space.id, space.isFavorite);
  //   }}
  //   size="small"
  //   sx={{ p: 0 }}
  // >
  //   {space.isFavorite ? (
  //     <Star color="warning" sx={{ fontSize: 20 }} />
  //   ) : (
  //     <StarBorder sx={{ fontSize: 20 }} />
  //   )}
  // </IconButton> */}
  
  //               </MenuItem>
  //             ))
  //           )}
  //         </Menu>
  //         <button className="text-white upload" onClick={handleButtonClick}>
  //           Upload{" "}
  //           <img
  //             src="/dashboard/upload.svg"
  //             className="img-fluid ml-1"
  //             alt="upload"
  //           />
  //         </button>
  //         <input
  //           type="file"
  //           ref={fileInputRef}
  //           style={{ display: "none" }}
  //           onChange={handleFileChange}
  //         />
  //         <button className="addcreate">Create +</button>
  //       </div>
  //     </div>

  //     <div className="row">
  //       {/* Tasks Section */}
  //       {/* <div className="col-lg-6 col-md-6">
  //       <div className="kendo-box-wrap dashborad-calendar">
  //         <CombinedCalendar />
  //       </div>
  //     </div> */}

  //       {/* Favourites Section */}
  //       <div className="col-lg-6 col-md-6">
  //         <div className="kendo-box-wrap" style={{ overflow: "hidden" }}>
  //           <div className="p-3">
  //             <div className="d-flex justify-content-center">
  //               <h2 className="text-xl font-semibold">Favourites</h2>
  //               <div className="d-flex justify-content-end ml-auto">
  //                 <button className="favourites-file">daily</button>
  //                 <button className="favourites-file">monthly</button>
  //                 <button className="favourites-file">yearly</button>
  //               </div>
  //             </div>

  //             <div
  //               style={{
  //                 width: "100%",
  //                 display: "flex",
  //                 justifyContent: "center",
  //                 overflow: "hidden",
  //               }}
  //             >
  //               {/* <PieChart width={460} height={290}> 
  //                 {renderCenterOverlay({ width: 460, height: 290 })}
  //                 <Pie
  //                   data={data}
  //                   dataKey="value"
  //                   cx="50%"
  //                   cy="50%"
  //                   innerRadius={50} // was 70
  //                   outerRadius={100}
  //                   labelLine={false}
  //                   label={renderCustomLabel}
  //                   isAnimationActive={true}
  //                   animationDuration={1000}
  //                   animationEasing="ease-out"
  //                 >
  //                   {data.map((entry, index) => (
  //                     <Cell key={`cell-${index}`} fill={entry.color} />
  //                   ))} 
  //                 </Pie>
  //               </PieChart> */}
  //             </div>
  //           </div>
  //         </div>
  //       </div>

  //       <div className="col-lg-6 col-md-6">
  //         <div className="dashboardouter">
  //           <div
  //             className="kendo-box-wrap dashboardscroll"
  //             style={{ overflowY: "auto" }}
  //           >
  //             <div className="bg-white shadow-md p-3 rounded-lg">
  //               <div className="">
  //                 <h2 className="text-xl font-semibold d-inline-block">
  //                   My Tasks
  //                 </h2>
  //                 <div className=" d-inline ms-4">
  //                   <button className="ful-task">All Task</button>
  //                   <button className="ful-task pending">Pending 25</button>
  //                   <button className="ful-task inprogress">
  //                     In-Progress 10
  //                   </button>
  //                   <button className="ful-task completed">Completed 16</button>
  //                 </div>
  //                 <div
  //                   className="actions d-inline-block"
  //                   style={{ float: "right" }}
  //                 >
  //                   <button className="circle-btn">
  //                     <img src="/dashboard/plus-gray.svg" />
  //                   </button>
  //                 </div>
  //               </div>

  //               <div className="overflow-x-auto">
  //                 <table className="min-w-full table-auto">
  //                   <thead className="bg-gray-100 text-gray-700">
  //                     <tr>
  //                       <th className="px-4 py-2">
  //                         <input type="checkbox" />
  //                       </th>
  //                       <th className="px-2 py-2 text-left">Task Name</th>
  //                       <th className="px-2 py-2 text-left">Status</th>
  //                       <th className="px-2 py-2 text-left">Owner</th>
  //                       <th className="px-2 py-2 text-left">Last Modified</th>
  //                       <th className="px-2 py-2 text-center">
  //                         <img src="/dashboard/hamburger.svg" alt="Menu" />
  //                       </th>
  //                     </tr>
  //                   </thead>
  //                   <tbody>
  //                     {tasks.map((task, idx) => (
  //                       <tr key={idx} className="border-b hover:bg-gray-50">
  //                         <td className="px-4 py-2">
  //                           <input type="checkbox" />
  //                         </td>
  //                         <td className="px-2 py-2 flex items-center gap-2">
  //                           <img src="/dashboard/file.svg" alt="file" />
  //                           {task.name}
  //                         </td>
  //                         <td
  //                           className={`px-2 py-2 font-medium ${getStatusColor(
  //                             task.status
  //                           )}`}
  //                         >
  //                           {task.status}
  //                         </td>
  //                         <td className="px-2 py-2">{task.owner}</td>
  //                         <td className="px-2 py-2">{task.date}</td>
  //                         <td className="px-2 py-2 text-center space-x-2">
  //                           <button className="transprant-btn">
  //                             <img src="/dashboard/play.svg" alt="Play" />
  //                           </button>
  //                           <button className="transprant-btn">
  //                             <img src="/dashboard/send.svg" alt="Send" />
  //                           </button>
  //                           <button className="transprant-btn">
  //                             <img src="/dashboard/share.svg" alt="Share" />
  //                           </button>
  //                         </td>
  //                       </tr>
  //                     ))}
  //                   </tbody>
  //                 </table>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //       <div className="col-lg-6 col-md-6">
  //         <div className="dashboardouter">
  //           <div className="kendo-box-wrap dashboardscrollbottom">
  //             <div className="p-3 bg-white shadow-md rounded-lg">
  //               <div className="mb-4">
  //                 <h2 className="text-xl font-semibold d-inline-block">
  //                   Favourites
  //                 </h2>
  //                 <div className="d-inline">
  //                   <button className="favourites-file">Files</button>
  //                   <button className="favourites-file">Folders</button>
  //                 </div>
  //                 <div
  //                   className="actions d-inline-block"
  //                   style={{ float: "right" }}
  //                 >
  //                   <button className="circle-btn">+</button>
  //                   <button className="circle-btn pin">
  //                     <img src="/dashboard/pin-icon.svg" alt="Pin" />
  //                   </button>
  //                 </div>
  //               </div>

  //               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
  //                 {favorites.map((file, idx) => (
  //                   <div
  //                     key={idx}
  //                     className="flex-col folder-structure items-center text-center"
  //                   >
  //                     <div className="bg-white rounded-lg shadow-sm p-2">
  //                       <img
  //                         src={file.icon || getDefaultIcon(file.type)}
  //                         alt={file.type}
  //                         className="w-10 h-10 mx-auto"
  //                       />
  //                     </div>
  //                     <p className="mt-2 text-sm text-gray-800">
  //                       {file.label || file.name || "Unnamed"}
  //                     </p>
  //                   </div>
  //                 ))}
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //       <div className="col-lg-6 col-md-6 mt-1 recent-documents">
  //         {/* <ProductsDemo /> */}
  //       </div>
  //     </div>
  //   </div>
  );
}

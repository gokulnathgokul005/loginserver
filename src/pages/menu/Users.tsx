import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  IconButton,
  MenuItem,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { Sidebar } from "primereact/sidebar";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from 'primereact/dropdown';

import CustomPaginator from "../Navigation/Paginator";
import { API_CONFIG } from "../config";

/* ------------------------------------------------------------------ */
/*  TYPES                                                             */
/* ------------------------------------------------------------------ */

export interface GridColumn {
  Show?: string; // from JSON (PascalCase)
  show?: string; // from SQL alias
  Type?: string; // from JSON
  type?: string; // from SQL alias
  field: string;
  limit: number;
  width: number;
  dataType: string;
  mandatory: boolean;
  headerText?: string;
  headertext?: string;
  lang_field: string;

  // New for dropdown relationships
  isparentdropdown?: string; // "True" / "False" as string
  childcolumn?: string; // child field name (for parent config)
  tablename?:String;
  childTable?:string;
  
}

interface User {
  usercode: number;
  username?: string;
  createdDate?: string;
  formData?: Record<string, any>;
  formdata?: Record<string, any>;
}

interface Role {
  userId: number;
  loginId: string;
  role: string;
  isActive: boolean;
  isDefaultRole: boolean;
}

interface UserDetails {
  userid: number;
  username: string;
  loginid: string;
  userrole: string;
  isactive: boolean;
  isdefaultrole: boolean;
}

type DropdownOption = {
  text: string;
  value: string;
};

/* ------------------------------------------------------------------ */
/*  ROLE FORM (UI same as before)                                     */
/* ------------------------------------------------------------------ */

interface RoleFormProps {
  setShowRoleForm: (b: boolean) => void;
  roleData: Role | null;
  isEdit: boolean;
}

const RoleForm: React.FC<RoleFormProps> = ({ setShowRoleForm, roleData, isEdit }) => {
  const [role, setRole] = useState<string>(roleData?.role || "");
  const [isActive, setIsActive] = useState<boolean>(roleData?.isActive ?? true);
  const [isDefaultRole, setIsDefaultRole] = useState<boolean>(roleData?.isDefaultRole ?? false);

  const handleRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: backend call for role save
    setShowRoleForm(false);
  };

  return (
    <Box
      sx={{
        position: "fixed",
        right: 40,
        top: 40,
        width: 500,
        maxWidth: "100%",
        zIndex: 2000,
        p: 3,
        bgcolor: "background.paper",
        boxShadow: 5,
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h6>{isEdit ? "Edit Role" : "Add Role"}</h6>
        <IconButton onClick={() => setShowRoleForm(false)}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider sx={{ borderBottomWidth: "2px", borderColor: "black" }} />

      <Box component="form" sx={{ mt: 3 }} onSubmit={handleRoleSubmit}>
        <div className="row">
          <div className="col-12 col-md-6">
            <TextField
              required
              fullWidth
              label="Login ID"
              name="loginId"
              variant="outlined"
              margin="normal"
              value={roleData?.loginId || ""}
              disabled={!!roleData?.loginId}
              InputLabelProps={{ shrink: !!roleData?.loginId }}
            />

            <TextField
              fullWidth
              label="User Role"
              required
              margin="normal"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              <FormControlLabel
                control={<Checkbox checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
                label="Is Active"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isDefaultRole}
                    onChange={(e) => setIsDefaultRole(e.target.checked)}
                  />
                }
                label="Default Role"
              />
            </Box>
          </div>
        </div>

        <Divider sx={{ borderBottomWidth: "2px", borderColor: "black", mt: 2 }} />

        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
          <Button type="submit" variant="contained" color="primary" sx={{ mr: 2 }}>
            {isEdit ? "Save" : "Submit"}
          </Button>
          <Button variant="outlined" onClick={() => setShowRoleForm(false)}>
            Cancel
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

/* ------------------------------------------------------------------ */
/*  MAIN USERS COMPONENT                                              */
/* ------------------------------------------------------------------ */

interface UsersProps {
  gridColumns: GridColumn[];
}

const PARENT_SCREEN_NAME = "UserScreen"; // used for combo API; change as needed

const Users: React.FC<UsersProps> = ({ gridColumns }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const [showRoleForm, setShowRoleForm] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [userRoles, setUserRoles] = useState<UserDetails[]>([]);
  const [selectedRoleRow, setSelectedRoleRow] = useState<number | null>(null);

  const [showSite, setShowSite] = useState(false);
  const [showRole, setshowRole] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedSite, setSelectedSite] = useState<string[]>([]);

  const detailsRef = useRef<HTMLDivElement>(null);
  const field1Ref = useRef<HTMLDivElement>(null);
  const field2Ref = useRef<HTMLDivElement>(null);
  const field3Ref = useRef<HTMLDivElement>(null);

  const [showUserSidebar, setShowUserSidebar] = useState(false);
  const [userFormValues, setUserFormValues] = useState<Record<string, any>>({});

  // generic combo data from backend
  const [comboData, setComboData] = useState<Record<string, any[]>>({});
  // options per field
  const [dropdownOptionsMap, setDropdownOptionsMap] = useState<
    Record<string, DropdownOption[]>
  >({});
  // parent -> child mapping derived from gridColumns
  const [childLinkMap, setChildLinkMap] = useState<Record<string, string>>({});

  /* ---------------------- Fetch users ---------------------- */

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_CONFIG.baseUrl}/users/getuserformdata`);
      if (!response.ok) return;

      const rawData = await response.json();

      const mappedUsers: User[] = rawData.map((row: any) => ({
        usercode: row.userid,
        username: row.username,
        createdDate: row.createdDate,
        formData: {
          ...(row.formdata || {}),
          email: row.formdata?.email,
          role: row.formdata?.designation,
          status: row.formdata?.isActive ? "Active" : "Inactive",
          createdDate: row.createdDate,
          lastLogin: row.formdata?.lastLogin,
        },
        formdata: row.formdata,
      }));

      setUsers(mappedUsers);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchUserRoles = async (usercode: number) => {
    try {
      const response = await fetch(`${API_CONFIG.baseUrl}/userDetails/get?usercode=${usercode}`);
      if (response.ok) {
        const data = await response.json();
        setUserRoles(data);
      } else {
        console.error("Failed to fetch user roles");
        setUserRoles([]);
      }
    } catch (error) {
      console.error("Error fetching user roles:", error);
      setUserRoles([]);
    }
  };

  /* ---------------------- Visible columns ------------------ */

  const columnSets = useMemo(() => {
    const all = gridColumns || [];
    const visible = all.filter(
      (c) => String(c.show ?? c.Show).toLowerCase() === "true"
    );
    return { all, visible };
  }, [gridColumns]);

  const formColumns = columnSets.all; // sidebar uses all fields
  const visibleColumns = columnSets.visible; // grid uses only Show=true

  /* ---------------------- Build parent->child map ---------- */

  useEffect(() => {
    const links: Record<string, string> = {};

    (gridColumns || []).forEach((col) => {
      const isParent =
        String(col.isparentdropdown || "").toLowerCase() === "true" &&
        !!col.childcolumn;
      if (isParent && col.childcolumn) {
        // parent field -> child field (no hard-code)
        links[col.field] = col.childcolumn;
      }
    });

    setChildLinkMap(links);
  }, [gridColumns]);

  /* ---------------------- Fetch comboData once ------------- */
  useEffect(() => {
  fetchComboData();
}, [gridColumns]);

const fetchComboData = async () => {
  try {
    const cols = (gridColumns || []).filter(c =>
      ['dropdown','dropdownparent','dropdownchild'].includes((c.type ?? c.Type ?? '').toLowerCase())
    );
    const map: Record<string, any[]> = {};
    for (const col of cols) {
      const res = await fetch(`${API_CONFIG.DMSurl}/menu/getComboData`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dropdownurl: col.field, dropdowncolumn:  col.tablename })
      });
      const json = await res.json();
      const rows = json[col.field] || [];
      map[col.field] = rows.map((r: any) => ({ text: r[col.field], value: r[col.field] }));
    }
    console.log('dropdown map', map);
    setDropdownOptionsMap(map);
  } catch (err) {
    console.error('fetchComboData error', err);
  }
};


  /* ---------------------- Build dropdownOptionsMap from comboData --- */

  useEffect(() => {
    const optionsMap: Record<string, DropdownOption[]> = {};

    for (const [dataKey, dataArray] of Object.entries(comboData)) {
      if (Array.isArray(dataArray) && dataArray.length > 0) {
        const firstItem = dataArray[0];
        const keys = Object.keys(firstItem);
        const key1 = keys[0]; // display
        const key2 = keys[1] || key1; // value

        optionsMap[dataKey] = dataArray.map((item: any) => ({
          text: item[key1],
          value: item[key2],
        }));
      }
    }

    // merge with any existing (for child data later)
    setDropdownOptionsMap((prev) => ({
      ...prev,
      ...optionsMap,
    }));
  }, [comboData]);

  /* ---------------------- Child dropdown fetch ------------- */

  interface FetchChildArgs {
    parentValue: string;
    parentField: string;
    childFieldKey: string;
  }

  const fetchChildData = async ({
    parentValue,
    parentField,
    childFieldKey,
  }: FetchChildArgs) => {
    try {
      if (!childFieldKey) {
        console.warn("childFieldKey is not set.");
        return;
      }

      const response = await fetch(
        `${API_CONFIG.DMSurl}/menu/getChildComboData`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            parentValue: parentValue,
            parentScreenName: PARENT_SCREEN_NAME,
            parentColumnname: parentField,
            childFieldKey: childFieldKey,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch child dropdown data");
      }

      const childData = await response.json();
      const firstItem = childData?.[0];
      const keys = firstItem ? Object.keys(firstItem) : [];
      const key1 = keys[0];
      const key2 = keys[1] || key1;

      const childOptions: DropdownOption[] = (childData || []).map((item: any) => ({
        text: item[key1],
        value: item[key2],
      }));

      setDropdownOptionsMap((prevMap) => ({
        ...prevMap,
        [childFieldKey]: childOptions,
      }));
    } catch (error) {
      console.error("Error fetching child dropdown data:", error);
    }
  };

  /* ---------------------- Dropdown change handler ---------- */

  const handleDropdownChange = (config: GridColumn) => async (e: any) => {
  // MUI Select -> e.target.value; Prime Dropdown -> e.value
  const value = e?.target ? e.target.value : e?.value;

  const isParent = String(config.isparentdropdown || "").toLowerCase() === "true";
  const childFieldKey = config.childcolumn; // single key (string) — no array

  setUserFormValues(prev => {
    const next = { ...prev, [config.field]: value };
    if (isParent && childFieldKey) {
      // Clear child value when parent changes
      next[childFieldKey] = "";
    }
    return next;
  });

  if (isParent && childFieldKey && value) {
    // keep existing fetchChildData contract; pass single childFieldKey
    await fetchChildData({
      parentValue: value,
      parentField: config.field,
      childFieldKey,
    });
  }
};


  /* ---------------------- Other UI handlers ---------------- */

  const handleRowClick = (usercode: number, _e?: any) => {
    setSelectedRow(usercode);
    const user = users.find((u) => u.usercode === usercode) || null;
    setSelectedUser(user);
    fetchUserRoles(usercode);
  };

  const handleDeleteUser = async (usercode: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(`${API_CONFIG.baseUrl}/users/delete/${usercode}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const text = await response.text();
        alert("Delete failed: " + text);
        return;
      }

      await fetchUsers();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Error deleting user");
    }
  };

  const handleMenuItemClick = (action: string, usercode?: number) => {
    if (action === "Add") {
      setIsEdit(false);
      setSelectedUser(null);
      setUserFormValues({});
      setShowUserSidebar(true);
      return;
    }

    if (action === "Edit" && usercode != null) {
      const user = users.find((u) => u.usercode === usercode);
      if (user) {
        setIsEdit(true);
        setSelectedUser(user);

        const baseValues: Record<string, any> = {
          ...(user.formData || {}),
          ...(user.formdata || {}),
        };

        (gridColumns || []).forEach((col) => {
          const field = col.field;
          if (baseValues[field] === undefined && (user as any)[field] !== undefined) {
            baseValues[field] = (user as any)[field];
          }
        });

        setUserFormValues(baseValues);
        setShowUserSidebar(true);
      }
      return;
    }

    if (action === "Delete" && usercode != null) {
      handleDeleteUser(usercode);
      return;
    }

    if (action === "Refresh") {
      fetchUsers();
      return;
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setUserFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateMandatoryFields = (): string[] => {
    const all = gridColumns || [];
    const missing: string[] = [];

    all.forEach((col) => {
      if (!col.mandatory) return;

      const field = col.field;
      const label = col.headerText || field;
      const value = userFormValues[field];

      const isEmpty =
        value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0);

      if (isEmpty) {
        missing.push(label);
      }
    });

    return missing;
  };

  const saveUserForm = async (continueEditing: boolean) => {
    const missing = validateMandatoryFields();
    if (missing.length > 0) {
      alert("Please fill the mandatory fields:\n\n- " + missing.join("\n- "));
      return;
    }

    try {
      const payload: Record<string, any> = {
        ...userFormValues,
      };

      const isEditMode = !!(isEdit && selectedUser && selectedUser.usercode);

      const url = isEditMode
        ? `${API_CONFIG.baseUrl}/users/update/${selectedUser!.usercode}`
        : `${API_CONFIG.baseUrl}/users/usersform`;

      const method = isEditMode ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("Save failed:", text);
        alert("Failed to save user");
        return;
      }

      const savedUser = await response.json();
      console.log("Saved user:", savedUser);

      await fetchUsers();

      if (continueEditing) {
        // Save & Continue → clear form for new entry
        setUserFormValues({});
        setIsEdit(false);
        setSelectedUser(null);
        return;
      }

      // Normal Save → close sidebar
      setShowUserSidebar(false);
      setIsEdit(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Error while saving user");
    }
  };

  const handleUserSidebarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveUserForm(false);
  };

  const scrollToDiv = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  /* ---------------------- Dynamic field renderer ----------- */

  const renderDynamicField = (col: GridColumn, index: number) => {
    const field = col.field;
    const rawType = col.type ?? col.Type;
    const type = (rawType || "").toLowerCase();
    const label = col.headerText ?? col.headertext ?? field;
    const value = userFormValues[field] ?? "";

    const columnClass = "col-4"; // 3 columns in each row

    const requiredMark = col.mandatory ? <span style={{ color: "red" }}> *</span> : null;

    const textProps = {
      variant: "outlined" as const,
      size: "small" as const,
      fullWidth: true,
      InputLabelProps: { shrink: true },
      sx: { mt: 1, width: "100%" },
    };

    // CHECKBOX
    if (type === "checkbox") {
      return (
        <div key={field || index} className={columnClass}>
          <FormControlLabel
            control={
              <Checkbox
                checked={!!userFormValues[field]}
                onChange={(e) => handleInputChange(field, e.target.checked)}
              />
            }
            label={
              <>
                {label}
                {requiredMark}
              </>
            }
          />
        </div>
      );
    }

    // NORMAL DROPDOWN / PARENT / CHILD – all use handleDropdownChange
    if (type === "dropdown" || type === "dropdownparent" || type === "dropdownchild") {
  const options = dropdownOptionsMap[field] || [];

  // ensure the value bound to Dropdown is one of the option values (or empty)
  const selectedValue = options.find((o: any) => o.value === value) ? value : "";

  return (
    <div key={field || index} className={columnClass}>
      <label>
        {label}
        {requiredMark}
      </label>

      <Dropdown
        value={selectedValue}
        options={options}
        onChange={handleDropdownChange(col)}
        optionLabel="text"
        optionValue="value"
        placeholder={`Select ${label}`}
        className="w-full mt-1"
      />
    </div>
  );
}

    // OTHER TYPES (text, number, date, textarea, email, mobile, etc.)
    let inputType: React.InputHTMLAttributes<HTMLInputElement>["type"] = "text";
    let multiline = false;
    let rows = 1;

    if (type === "number") inputType = "number";
    if (type === "date") inputType = "date";
    if (type === "datetime" || type === "datetime-local") inputType = "datetime-local";
    if (type === "textarea") {
      multiline = true;
      rows = 3;
    }
    if (type === "email") inputType = "email";
    if (type === "mobile") inputType = "tel";

    return (
      <div key={field || index} className={columnClass}>
        <label>
          {label}
          {requiredMark}
        </label>
        <TextField
          {...textProps}
          type={inputType}
          multiline={multiline}
          rows={rows}
          value={value}
          inputProps={{ maxLength: col.limit || undefined }}
          onChange={(e) => handleInputChange(field, e.target.value)}
        />
      </div>
    );
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                          */
  /* ---------------------------------------------------------------- */

  return (
    <>
      {showProfile ? (
        ""
      ) : (
        <div className="user-details p-0">
          {/* HEADER */}
          <div className="action-container d-flex align-items-end justify-content-between">
            <div>
              <h4>User Details</h4>
              <div className="searchBar">
                <span>
                  <img src="/explorer/search_black.svg" width="18" />
                </span>
                <input type="text" placeholder="Start searching here." style={{ width: 240 }} />
              </div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <button onClick={() => setShowImport(true)}>
                <img src="/dashboard/upload.svg" className="me-2" />
                Import Users
              </button>
              <button>
                <img src="/user details/edit.svg" />
              </button>
              <button>
                <img src="/user details/disable.svg" />
              </button>
              <button onClick={() => handleMenuItemClick("Add")}>
                <img
                  src="/explorer/add.svg"
                  style={{ filter: "brightness(0) invert(1)" }}
                />
              </button>
            </div>
          </div>

          {/* BREADCRUMB */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              my: 1,
              cursor: "pointer",
            }}
            className="breadcrumb"
          >
            <img src="/explorer/location.svg" width={18} />
            <h6 style={{ fontFamily: "Manrope-Medium" }} className="ms-1">
              Booshan
            </h6>
            <img src="/explorer/right_arrow_blue.svg" className="mx-1" />
            <h6 style={{ fontFamily: "Manrope-Medium" }} className="ms-1">
              Chennai, India Site
            </h6>
            <img src="/explorer/right_arrow_blue.svg" className="mx-1" />
            <h6 style={{ fontFamily: "Manrope-Medium" }} className="ms-1">
              Roles
            </h6>
          </Box>

          {/* USER TABLE + SIDE POPUPS */}
          <div className={`user-table row m-0 p-0 ${showSite || showRole ? "gap-2" : ""}`}>
            <div className={`${showSite || showRole ? "col" : "col-12"}`} style={{ minWidth: 0, background: "#fff" }}>
              <DataTable
                value={users}
                scrollable
                style={{ background: "#f1f1f1", borderRadius: "16px 16px 0 0" }}
                onRowClick={(e) => handleRowClick(e.data.usercode, e.originalEvent)}
                rowClassName={(rowData) => ({
                  "selected-row": selectedRow === rowData.usercode,
                  "clickable-row": true,
                })}
              >
                {/* Dynamic columns from gridColumns (Show = true only) */}
                {visibleColumns.map((col) => {
                  const label = col.headerText ?? col.headertext ?? col.field;
                  return (
                    <Column
                      key={col.field}
                      header={label}
                      style={{ width: col.width || "auto" }}
                      body={(rowData) => {
                        const fd: any =
                          (rowData as any).formData ?? (rowData as any).formdata ?? {};
                        const field = col.field;
                        let rawValue = (rowData as any)[field];

                        if (rawValue === undefined) {
                          rawValue = fd[field];
                        }

                        if (col.dataType === "DateTime" && rawValue) {
                          const d = new Date(rawValue);
                          if (!isNaN(d.getTime())) rawValue = d.toLocaleString();
                        } else if (col.dataType === "Date" && rawValue) {
                          const d = new Date(rawValue);
                          if (!isNaN(d.getTime())) rawValue = d.toLocaleDateString();
                        } else if (col.dataType === "Boolean" && typeof rawValue === "boolean") {
                          rawValue = rawValue ? "Yes" : "No";
                        }

                        return rawValue ?? "";
                      }}
                    />
                  );
                })}

                {/* Actions column */}
                <Column
                  header={
                    <div style={{ textAlign: "right" }}>
                      <Tooltip title="Refresh">
                        <IconButton onClick={() => handleMenuItemClick("Refresh")}>
                          <RefreshIcon />
                        </IconButton>
                      </Tooltip>
                    </div>
                  }
                  style={{ textAlign: "right", width: "140px" }}
                  body={(rowData: any) => (
                    <>
                      <Tooltip title="Edit">
                        <IconButton
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuItemClick("Edit", rowData.usercode);
                          }}
                          size="small"
                          sx={{ mr: 2 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuItemClick("Delete", rowData.usercode);
                          }}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                />
              </DataTable>

              <CustomPaginator totalRecords={users.length || 10} />
            </div>

            {/* SITE / ROLE POPUPS – keep your existing markup here if used */}
          </div>
        </div>
      )}

      {/* USER ADD / EDIT SIDEBAR */}
      <Sidebar
        header={null}
        visible={showUserSidebar}
        position="right"
        modal
        style={{ width: 900, maxWidth: "100vw" }}
        className="p-fluid user-details"
        onHide={() => setShowUserSidebar(false)}
        showCloseIcon={false}
      >
        <div className="show-profile">
          <div className="profile-header">
            <div>
              <h5>{isEdit ? "Edit User" : "Create User"}</h5>
              <p>The list of LIMS tenants. Add and Manage your team with ease.</p>
            </div>
            <button onClick={() => setShowUserSidebar(false)}>
              <img src="/user details/close.svg" />
            </button>
          </div>

          <div className="row user-fields-container">
            {/* LEFT PROFILE MENU */}
            <div className="col-3" style={{ minWidth: "300px" }}>
              <div className="user-profile-menu">
                <div className="user-img">
                  <img src="/user details/user_placeholder.svg" width={100} />
                  <button>
                    <img src="/user details/edit.svg" />
                  </button>
                </div>
                <h6>{userFormValues.username || userFormValues.firstName || "User Name"}</h6>
                <ul className="user-menu-option">
                  <li className="active" onClick={() => scrollToDiv(field1Ref)}>
                    Personal Information
                    <img src="/user details/right_arrow.svg" />
                  </li>
                  <li onClick={() => scrollToDiv(field2Ref)}>
                    Work Information
                    <img src="/user details/right_arrow.svg" />
                  </li>
                  <li onClick={() => scrollToDiv(field3Ref)}>
                    Contact Details
                    <img src="/user details/right_arrow.svg" />
                  </li>
                </ul>
                <div className="drag-drop">
                  <img src="/user details/upload.svg" />
                  <p>Drag, Upload, or Paste your E-Signature</p>
                  <label>E-Signature</label>
                </div>
              </div>
            </div>

            {/* RIGHT – DYNAMIC FORM */}
            <div className="col" style={{ minWidth: 0 }}>
              <div className="user-details-field" ref={detailsRef}>
                <form onSubmit={handleUserSidebarSubmit}>
                  <div className="detials-container" ref={field1Ref}>
                    <h6>Personal Information</h6>
                    <div className="row">
                      {formColumns.map((col, idx) => renderDynamicField(col, idx))}
                    </div>
                  </div>

                  {/* Keep Work / Contact sections as-is or move to JSON later */}
                  <div className="detials-container my-3" ref={field2Ref}>
                    <h6>Work Information</h6>
                    <div className="row">{/* optional extra fields */}</div>
                  </div>

                  <div className="detials-container my-3" ref={field3Ref}>
                    <h6>Contact Details</h6>
                    <div className="row">{/* optional extra fields */}</div>
                  </div>

                  <Divider sx={{ borderBottomWidth: "2px", borderColor: "black" }} />
                  <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                    <button type="submit" className="uploadBtn">
                      Save
                    </button>

                    {!isEdit && (
                      <button
                        type="button"
                        className="secondary-outline-btn"
                        style={{ width: "150px" }}
                        onClick={() => saveUserForm(true)}
                      >
                        Save & Continue
                      </button>
                    )}
                  </Box>
                </form>
              </div>
            </div>
          </div>
        </div>
      </Sidebar>

      {/* IMPORT SIDEBAR */}
      <Sidebar
        header={"Import Excel Datas"}
        visible={showImport}
        style={{
          width: 850,
          height: 500,
          maxHeight: "90vh",
        }}
        modal
        className="p-fluid center-popup user-details"
        showCloseIcon={false}
        onHide={() => setShowImport(false)}
        icons={() => (
          <button onClick={() => setShowImport(false)}>
            <img src="/user details/close.svg" />
          </button>
        )}
      >
        <div className="drag-drop mt-3">
          <img src="/user details/upload.svg" />
          <p>Drag, Click, Upload, or Paste your files</p>
        </div>
      </Sidebar>

      {/* ROLE FORM */}
      {showRoleForm && (
        <RoleForm setShowRoleForm={setShowRoleForm} roleData={selectedRole} isEdit={isEdit} />
      )}
    </>
  );
};

export default Users;

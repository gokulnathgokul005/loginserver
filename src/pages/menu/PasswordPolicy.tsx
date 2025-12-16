import React, { useEffect, useRef, useState } from "react";
import {
  Box,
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
import EditIcon from "@mui/icons-material/Edit";
import {
  DataTable,
  DataTableSelectionSingleChangeEvent,
} from "primereact/datatable";
import { Column } from "primereact/column";
import { Sidebar } from "primereact/sidebar";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Checkbox, CheckboxChangeEvent } from "primereact/checkbox";
import { OverlayPanel } from "primereact/overlaypanel";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import { API_CONFIG } from "../config";
import DeleteIcon from "@mui/icons-material/Delete";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


interface Role {
  id: number;
  role: string;
}


const columnConfig: {
  field: keyof PasswordPolicy;
  headertext: string;
}[] = [
  { field: "policyName", headertext: "Policy Name" },
  { field: "minNumericChars", headertext: "Min Numeric" },
];
 
interface PasswordPolicy {
  id?: number;
  roleName?: string;
  policyName: string;
  minNumericChars: number;
  minLowerChars: number;
  minUpperChars: number;
  minSpecialChars: number;
  minPasswordLength: number;
  maxPasswordLength: number;
  failedAttempts: number;
  idleLockTime: number;
  passwordExpiryDays: number;
  alertPasswordExpiryDays: number;
  comment: string;
  isActive?: boolean;
  status?: string;
}
 
interface FormData {
  policyName: string;
  minNumericChars: string;
  minLowerChars: string;
  minUpperChars: string;
  minSpecialChars: string;
  minPasswordLength: string;
  maxPasswordLength: string;
  failedAttempts: string;
  idleLockTime: string;
  passwordExpiryDays: string;
  alertPasswordExpiryDays: string;
  comment: string;
}
 
interface PasswordPolicyProps {
  formData: Record<string, any>;
  onFormChange: (newData: Record<string, any>) => void;
  onSave: () => Promise<void>;
}
 
const PasswordPolicy: React.FC<PasswordPolicyProps> = ({
  onFormChange,
  onSave,
}) => {
  const [visibleRight, setVisibleRight] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [policies, setPolicies] = useState<PasswordPolicy[]>([]);
  const [rolePolicies, setRolePolicies] = useState<PasswordPolicy[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<PasswordPolicy | null>(
    null
  );
  const [displayedPolicy, setDisplayedPolicy] = useState<PasswordPolicy | null>(
    null
  );
   const [selectedRow, setSelectedRow] = useState<Record<string, any>>({});
     const [visibleDialog, setVisibleDialog] = useState(false);
  const [loading, setLoading] = useState({
    roles: true,
    policies: true,
    rolePolicies: false,
  });

  
  const [formData, setFormData] = useState<FormData>({
    policyName: "",
    minNumericChars: "",
    minLowerChars: "",
    minUpperChars: "",
    minSpecialChars: "",
    minPasswordLength: "",
    maxPasswordLength: "",
    failedAttempts: "",
    idleLockTime: "",
    passwordExpiryDays: "",
    alertPasswordExpiryDays: "",
    comment: "",
  });
  const op = useRef<any>(null);
  const toast = useRef<any>(null);
 
const editRow = (rowData: PasswordPolicy) => {
  setSelectedPolicy(rowData);     // store selected row
  setFormData({
    policyName: rowData.policyName || "",
    minNumericChars: String(rowData.minNumericChars || ""),
    minLowerChars: String(rowData.minLowerChars || ""),
    minUpperChars: String(rowData.minUpperChars || ""),
    minSpecialChars: String(rowData.minSpecialChars || ""),
    minPasswordLength: String(rowData.minPasswordLength || ""),
    maxPasswordLength: String(rowData.maxPasswordLength || ""),
    failedAttempts: String(rowData.failedAttempts || ""),
    idleLockTime: String(rowData.idleLockTime || ""),
    passwordExpiryDays: String(rowData.passwordExpiryDays || ""),
    alertPasswordExpiryDays: String(rowData.alertPasswordExpiryDays || ""),
    comment: rowData.comment || "",
  });

  setVisibleRight(true); // open sidebar
};

const confirmDelete = (rowData: PasswordPolicy) => {
  setSelectedPolicy(rowData);
};  

const deletePolicy = async () => {
  if (!selectedPolicy?.id) return;

  await fetch(
    `${API_CONFIG.DMSurl}/api/password-policy/${selectedPolicy.id}`,
    { method: "DELETE" }
  );

  setPolicies(prev =>
    prev.filter(p => p.id !== selectedPolicy.id)
  );
};


const exportExcel = () => {
  if (!displayedPolicy) {
    showError("No data to export");
    return;
  }

  const data = [displayedPolicy]; // table data

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "PasswordPolicy");

  XLSX.writeFile(workbook, "PasswordPolicy.xlsx");
};

const exportPdf = () => {
  if (!displayedPolicy) {
    showError("No data to export");
    return;
  }

  const doc = new jsPDF();

  doc.text("Password Policy Details", 14, 15);

  autoTable(doc, {
    startY: 20,
    head: [[
      "Policy Name",
      "Min Numeric",
      "Min Lower",
      "Min Upper",
      "Min Special",
      "Min Length",
      "Max Length",
      "Failed Attempts",
      "Idle Lock",
      "Expiry Required",
      "Expiry Days",
      "Alert Days",
      "Comment"
    ]],
    body: [[
      displayedPolicy.policyName,
      displayedPolicy.minNumericChars,
      displayedPolicy.minLowerChars,
      displayedPolicy.minUpperChars,
      displayedPolicy.minSpecialChars,
      displayedPolicy.minPasswordLength,
      displayedPolicy.maxPasswordLength,
      displayedPolicy.failedAttempts,
      displayedPolicy.idleLockTime,
      displayedPolicy.passwordExpiryDays > 0 ? "Yes" : "No",
      displayedPolicy.passwordExpiryDays,
      displayedPolicy.alertPasswordExpiryDays,
      displayedPolicy.comment || "-"
    ]]
  });

  doc.save("PasswordPolicy.pdf");
};



  const handleApproveClick = async () => {
    if (!selectedPolicy) {
      showError("Please select a policy to approve");
      return;
    }
 
    try {
      const response = await fetch(
        `${API_CONFIG.DMSurl}/api/role-policies/${selectedPolicy.id}/approve`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );
 
      const result = await response.json();
 
      if (!response.ok) {
        throw new Error(result.message || "Failed to approve policy");
      }
 
      showSuccess(
        "Policy approved successfully. Any previously approved policy for this role has been retired."
      );
      if (selectedRole) {
        fetchRolePolicies(selectedRole.role);
      }
      setSelectedPolicy(null);
    } catch (error: any) {
      console.error("Error approving policy:", error);
      showError(error.message || "Failed to approve policy");
    }
  };
  const menuOptions = [
    { name: "Add", action: () => handleSubmit() },
    { name: "Edit", action: () => handleEditClick() },
    { name: "Delete", action: () => handleDeleteClick() },
    // { name: "Approve", action: () => handleApproveClick() },
    // { name: "Copy", action: () => handleCopyClick() },
  ];
 
  useEffect(() => {
    fetchRoles();
    fetchPolicies();
  }, []);
 
  useEffect(() => {
    if (selectedRole) {
      fetchRolePolicies(selectedRole.role);
    }
  }, [selectedRole]);
 
  const fetchRoles = async () => {
  try {
    const response = await fetch(
      `${API_CONFIG.DMSurl}/api/password-policies/user-roles`
    );
    if (!response.ok) throw new Error("Failed to fetch roles");

    const rolesData = await response.json();

    // existing mapping – just store it in a variable first
    const mappedRoles: Role[] = rolesData.map((role: any, index: any) => ({
      id: index,
      role: role,
    }));

    setRoles(mappedRoles);

    // 👉 DEFAULT ROLE SELECTION (so control button is enabled)
    if (!selectedRole && mappedRoles.length > 0) {
      setSelectedRole(mappedRoles[0]);
    }

    setLoading((prev) => ({ ...prev, roles: false }));
  } catch (error) {
    console.error("Error fetching roles:", error);
    showError("Failed to fetch roles");
    setLoading((prev) => ({ ...prev, roles: false }));
  }
};


 
  const fetchPolicies = async () => {
    try {
      const response = await fetch(
        `${API_CONFIG.DMSurl}/api/password-policies`
      );
      if (!response.ok) throw new Error("Failed to fetch policies");
 
      const data = await response.json();
      setPolicies(data);
      setLoading((prev) => ({ ...prev, policies: false }));
    } catch (error) {
      console.error("Error fetching policies:", error);
      showError("Failed to fetch password policies");
      setLoading((prev) => ({ ...prev, policies: false }));
    }
  };
 
  const fetchRolePolicies = async (roleName: string) => {
  if (!roleName) {
    setRolePolicies([]);
    setSelectedPolicy(null);
    setDisplayedPolicy(null);
    return;
  }

  try {
    setLoading((prev) => ({ ...prev, rolePolicies: true }));
    const response = await fetch(
      `${API_CONFIG.DMSurl}/api/role-policies/role/${roleName}`
    );

    if (!response.ok) {
      if (response.status === 404) {
        setRolePolicies([]);
        setSelectedPolicy(null);
        setDisplayedPolicy(null);
        return;
      }
      throw new Error("Failed to fetch role policies");
    }

    const result = await response.json();

    if (result.success) {
      const data: PasswordPolicy[] = result.data || [];
      setRolePolicies(data);

      // DEFAULT POLICY NAME SELECTION
      if (data.length > 0) {
        // Prefer active policy; else first one
        const defaultPolicy =
          data.find(
            (p: PasswordPolicy) => p.isActive || p.status === "Active"
          ) || data[0];

        setSelectedPolicy(defaultPolicy);
        setDisplayedPolicy(defaultPolicy);
      } else {
        setSelectedPolicy(null);
        setDisplayedPolicy(null);
      }
    } else {
      setRolePolicies([]);
      setSelectedPolicy(null);
      setDisplayedPolicy(null);
    }
  } catch (error: any) {
    console.error("Error fetching role policies:", error);
    showError(error.message || "Failed to fetch role-based policies");
  } finally {
    setLoading((prev) => ({ ...prev, rolePolicies: false }));
  }
};
  const handleAddClick = () => {
    if (!selectedRole) {
      showError("Please select a role first");
      return;
    }
    setSelectedPolicy(null);
    resetForm();
    setVisibleRight(true);
  };
 
  const handleEditClick = () => {
    if (!selectedPolicy) {
      showError("Please select a policy to edit");
      return;
    }
    setFormData({
      policyName: selectedPolicy.policyName,
      minNumericChars:
        selectedPolicy.minNumericChars === 0
          ? ""
          : selectedPolicy.minNumericChars.toString(),
      minLowerChars:
        selectedPolicy.minLowerChars === 0
          ? ""
          : selectedPolicy.minLowerChars.toString(),
      minUpperChars:
        selectedPolicy.minUpperChars === 0
          ? ""
          : selectedPolicy.minUpperChars.toString(),
      minSpecialChars:
        selectedPolicy.minSpecialChars === 0
          ? ""
          : selectedPolicy.minSpecialChars.toString(),
      minPasswordLength:
        selectedPolicy.minPasswordLength === 0
          ? ""
          : selectedPolicy.minPasswordLength.toString(),
      maxPasswordLength:
        selectedPolicy.maxPasswordLength === 0
          ? ""
          : selectedPolicy.maxPasswordLength.toString(),
      failedAttempts:
        selectedPolicy.failedAttempts === 0
          ? ""
          : selectedPolicy.failedAttempts.toString(),
      idleLockTime:
        selectedPolicy.idleLockTime === 0
          ? ""
          : selectedPolicy.idleLockTime.toString(),
      passwordExpiryDays:
        selectedPolicy.passwordExpiryDays === 0
          ? ""
          : selectedPolicy.passwordExpiryDays.toString(),
      alertPasswordExpiryDays:
        selectedPolicy.alertPasswordExpiryDays === 0
          ? ""
          : selectedPolicy.alertPasswordExpiryDays.toString(),
      comment: selectedPolicy.comment || "",
    });
    setVisibleRight(true);
  };
 
  const handleDeleteClick = async () => {
    if (!selectedPolicy) {
      showError("Please select a policy to delete");
      return;
    }
 
    try {
      const response = await fetch(
        `${API_CONFIG.DMSurl}/api/role-policies/${selectedPolicy.id}`,
        {
          method: "DELETE",
        }
      );
 
      const result = await response.json();
 
      if (!response.ok) {
        throw new Error(result.message || "Failed to delete policy");
      }
 
      showSuccess("Policy deleted successfully");
      if (selectedRole) {
        fetchRolePolicies(selectedRole.role);
      }
      setSelectedPolicy(null);
    } catch (error: any) {
      console.error("Error deleting policy:", error);
      showError(error.message || "Failed to delete policy");
    }
  };
 
  const [copyDialogVisible, setCopyDialogVisible] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [selectedTargetRole, setSelectedTargetRole] = useState<Role | null>(
    null
  );
  const handleCopyClick = () => {
    if (!selectedPolicy) {
      showError("Please select a policy to copy");
      return;
    }
 
    // Show all roles (including current one)
    setAvailableRoles([...roles]);
    setSelectedTargetRole(null);
    setCopyDialogVisible(true);
  };
 
  const confirmCopy = async () => {
    if (!selectedPolicy || !selectedTargetRole) {
      showError("Please select a target role");
      return;
    }
 
    try {
      const response = await fetch(
        `${API_CONFIG.DMSurl}/api/role-policies/copy/${selectedPolicy.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            targetRoleName: selectedTargetRole.role,
          }),
        }
      );
 
      const result = await response.json();
 
      if (!response.ok) {
        throw new Error(result.message || "Failed to copy policy");
      }
 
      showSuccess(`Policy "${result.data.policyName}" copied successfully`);
      setCopyDialogVisible(false);
      setSelectedTargetRole(null);
 
      // Refresh the policies list
      if (selectedRole) {
        fetchRolePolicies(selectedRole.role);
      }
    } catch (error: any) {
      console.error("Error copying policy:", error);
      showError(error.message || "Failed to copy policy");
    }
  };
 
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
 
  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    // Only allow numbers or empty string
    if (value === "" || /^[0-9\b]+$/.test(value)) {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };
 
  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    setFormData((prev) => ({
      ...prev,
      passwordExpiryDays: e.checked ? "" : "0",
      alertPasswordExpiryDays: e.checked ? "" : "0",
    }));
  };
 
const actionBodyTemplate = () => {
  return (
    <div className="flex items-center justify-center gap-3">
      <EditIcon
        fontSize="small"
        className="cursor-pointer text-blue-600 hover:text-blue-800"
        onClick={() =>handleEditClick()}
      />

      <DeleteIcon
        fontSize="small"
        className="cursor-pointer text-red-600 hover:text-red-800"
        onClick={() => handleDeleteClick()}
      />
    </div>
  );
};




  const validatePasswordLengths = () => {
    // Convert all values to numbers (empty string becomes 0)
    const minNumeric = parseInt(formData.minNumericChars) || 0;
    const minLower = parseInt(formData.minLowerChars) || 0;
    const minUpper = parseInt(formData.minUpperChars) || 0;
    const minSpecial = parseInt(formData.minSpecialChars) || 0;
    const minLength = parseInt(formData.minPasswordLength) || 0;
    const maxLength = parseInt(formData.maxPasswordLength) || 0;
 
    const sumOfCharRequirements = minNumeric + minLower + minUpper + minSpecial;
 
    if (minLength < sumOfCharRequirements) {
      showError(
        `Minimum Password Length cannot be less than total policy length`
      );
      return false;
    }
 
    if (maxLength > 0 && maxLength < minLength) {
      showError(
        "Maximum Password Length Should Not Be Less Than Minimum Password Length"
      );
      return false;
    }
 
    return true;
  };
 
  const handleSubmit = async () => {
    try {
      if (!selectedRole) {
        showError("Role is not selected.");
        return;
      }
 
      // Basic required fields
      const requiredFields = [
        "policyName",
        "minNumericChars",
        "minLowerChars",
        "minUpperChars",
        "minSpecialChars",
        "minPasswordLength",
        "maxPasswordLength",
        "failedAttempts",
        "idleLockTime",
      ];
 
      // Check basic required fields
      for (const field of requiredFields) {
        if (!formData[field as keyof FormData]) {
          showError(
            `${field
              .replace(/([A-Z])/g, " $1")
              .replace(/^./, (str) => str.toUpperCase())} is required`
          );
          return;
        }
      }
 
      // Validate password length requirements
      if (!validatePasswordLengths()) {
        return;
      }
 
      // Only validate expiry fields if password expiry is enabled (checkbox is checked)
      const isPasswordExpiryEnabled = formData.passwordExpiryDays !== "0";
      if (isPasswordExpiryEnabled) {
        if (!formData.passwordExpiryDays || !formData.alertPasswordExpiryDays) {
          showError(
            "Password expiry fields are required when expiry is enabled"
          );
          return;
        }
      }
 
      // Convert empty strings to 0 and strings to numbers
      const payload: PasswordPolicy = {
        policyName: formData.policyName,
        minNumericChars: parseInt(formData.minNumericChars, 10),
        minLowerChars: parseInt(formData.minLowerChars, 10),
        minUpperChars: parseInt(formData.minUpperChars, 10),
        minSpecialChars: parseInt(formData.minSpecialChars, 10),
        minPasswordLength: parseInt(formData.minPasswordLength, 10),
        maxPasswordLength: parseInt(formData.maxPasswordLength, 10),
        failedAttempts: parseInt(formData.failedAttempts, 10),
        idleLockTime: parseInt(formData.idleLockTime, 10),
        passwordExpiryDays:
          formData.passwordExpiryDays === ""
            ? 0
            : parseInt(formData.passwordExpiryDays, 10),
        alertPasswordExpiryDays:
          formData.alertPasswordExpiryDays === ""
            ? 0
            : parseInt(formData.alertPasswordExpiryDays, 10),
        comment: formData.comment || "", // Comment is optional
        roleName: selectedRole.role,
      };
 
      const url = selectedPolicy
        ? `${API_CONFIG.DMSurl}/api/role-policies/${selectedPolicy.id}`
        : `${API_CONFIG.DMSurl}/api/role-policies`;
 
      const method = selectedPolicy ? "PUT" : "POST";
 
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
 
      const result = await response.json();
 
      if (!response.ok) {
        throw new Error(result.message || "Failed to save policy");
      }
 
      showSuccess(
        `Policy ${selectedPolicy ? "updated" : "created"} successfully`
      );
      setVisibleRight(false);
      resetForm();
      fetchRolePolicies(selectedRole.role);
    } catch (error: any) {
      console.error("Error:", error);
      showError(error.message || "Failed to submit policy");
    }
  };
 
  const resetForm = () => {
    setFormData({
      policyName: "",
      minNumericChars: "",
      minLowerChars: "",
      minUpperChars: "",
      minSpecialChars: "",
      minPasswordLength: "",
      maxPasswordLength: "",
      failedAttempts: "",
      idleLockTime: "",
      passwordExpiryDays: "0",
      alertPasswordExpiryDays: "0",
      comment: "",
    });
  };

    const openNew = () => {
    setSelectedPolicy(null);
    resetForm();  
    setVisibleRight(true);
  };
 
  const showSuccess = (message: string) => {
    toast.current.show({
      severity: "success",
      summary: "Success",
      detail: message,
      life: 3000,
    });
  };
 
  const showError = (message: string) => {
    toast.current.show({
      severity: "error",
      summary: "Error",
      detail: message,
      life: 3000,
    });
  };
 

  const statusBodyTemplate = (rowData: PasswordPolicy) => {
    return (
      <span className={`status-badge ${rowData.status?.toLowerCase()}`}>
        {rowData.status || (rowData.isActive ? "Active" : "Draft")}
      </span>
    );
  };
 
  const onRoleSelect = (e: any) => {
    setSelectedRole(e.value);
    setSelectedPolicy(null);
    setDisplayedPolicy(null);
    if (e.value) {
      fetchRolePolicies(e.value.role);
    } else {
      setRolePolicies([]);
    }
  };
 
  const onPolicySelect = (e: any) => {
    setSelectedPolicy(e.value);
    setDisplayedPolicy(e.value);
  };

 
  return (
    <div className="user-details p-0">

    <Toast ref={toast} />

    {/* TOP RIGHT ACTIONS */}
      <Sidebar
        visible={visibleRight}
        position="right"
        onHide={() => {
          setVisibleRight(false);
          resetForm();
          setSelectedPolicy(null);
        }}
        className="w-30rem"
      >
        <div className="mb-4">
          <label htmlFor="policyName" className="block mb-2">
            Policy Name{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="policyName"
            className="w-full"
            value={formData.policyName}
            onChange={handleInputChange}
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="minNumericChars" className="block mb-2">
            Minimum # of Numeric Character{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="minNumericChars"
            className="w-full"
            value={formData.minNumericChars}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="minLowerChars" className="block mb-2">
            Minimum # of Lower Case Character{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="minLowerChars"
            className="w-full"
            value={formData.minLowerChars}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="minUpperChars" className="block mb-2">
            Minimum # of Upper Case Character{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="minUpperChars"
            className="w-full"
            value={formData.minUpperChars}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="minSpecialChars" className="block mb-2">
            Minimum # of Special Character{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="minSpecialChars"
            className="w-full"
            value={formData.minSpecialChars}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="minPasswordLength" className="block mb-2">
            Minimum Password Length{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="minPasswordLength"
            className="w-full"
            value={formData.minPasswordLength}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="maxPasswordLength" className="block mb-2">
            Maximum Password Length{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="maxPasswordLength"
            className="w-full"
            value={formData.maxPasswordLength}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="failedAttempts" className="block mb-2">
            Failed Password Attempt that will lock the Account{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="failedAttempts"
            className="w-full"
            value={formData.failedAttempts}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <label htmlFor="idleLockTime" className="block mb-2">
            Idle Lock Time in Mins{" "}
            <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
          </label>
          <InputText
            id="idleLockTime"
            className="w-full"
            value={formData.idleLockTime}
            onChange={handleNumberInputChange}
            keyfilter="int"
          />
        </div>
 
        <div className="mb-4">
          <div className="flex items-center">
            <Checkbox
              inputId="expiryEnabled"
              checked={formData.passwordExpiryDays !== "0"} // Checked when not "0"
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            <label htmlFor="expiryEnabled">Password Expiry Required</label>
          </div>
        </div>
 
        {formData.passwordExpiryDays !== "0" && (
          <>
            <div className="mb-4">
              <label htmlFor="passwordExpiryDays" className="block mb-2">
                Expiry Password Policy in Days
                <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
              </label>
              <InputText
                id="passwordExpiryDays"
                className="w-full"
                value={formData.passwordExpiryDays}
                onChange={handleNumberInputChange}
                keyfilter="int"
              />
            </div>
 
            <div className="mb-4">
              <label htmlFor="alertPasswordExpiryDays" className="block mb-2">
                Alert Password Expiry in Days
                <span style={{ color: "red", fontSize: "1.2em" }}>*</span>
              </label>
              <InputText
                id="alertPasswordExpiryDays"
                className="w-full"
                value={formData.alertPasswordExpiryDays}
                onChange={handleNumberInputChange}
                keyfilter="int"
              />
            </div>
          </>
        )}
 
        <div className="mb-4">
          <label htmlFor="comment" className="block mb-2">
            Comment
          </label>
          <InputText
            id="comment"
            className="w-full"
            value={formData.comment}
            onChange={handleInputChange}
          />
        </div>
 
        <Button
          label={selectedPolicy ? "Update Policy" : "Create Policy"}
          className="w-full"
          onClick={handleSubmit}
        />
      </Sidebar>
 
      {/* <div className="grid">
        <div className="col-12 md:col-4">
          <h3>Roles</h3>
          <DataTable
            value={roles}
            loading={loading.roles}
            emptyMessage="No roles found"
            scrollable
            scrollHeight="300px"
            selectionMode="single"
            selection={selectedRole}
            onSelectionChange={onRoleSelect}
          >
            <Column field="role" header="Role" />
          </DataTable>
        </div>
 
        <div className="col-12 md:col-8">
          <h3>Role Policies </h3>
          <DataTable
            value={rolePolicies}
            loading={loading.rolePolicies}
            emptyMessage={
              selectedRole
                ? loading.rolePolicies
                  ? "Loading policies..."
                  : "No policies for this role"
                : "Select a role to view policies"
            }
            selectionMode="single"
            selection={selectedPolicy}
            onSelectionChange={onPolicySelect}
            scrollable
            scrollHeight="300px"
          >
            <Column field="policyName" header="Policy Name" />
            <Column
              field="isActive"
              header="Status"
              body={statusBodyTemplate}
            />
          </DataTable>
        </div>
      </div> */}



  
<div className="mt-6 rounded-lg bg-white p-4">

  {/* HEADER ROW */}
  <div className="flex items-center mb-4 w-full">
    <h3 className="text-lg font-semibold">
      Password Policy Details
    </h3>

      {/* RIGHT ACTIONS */}
    <div className="flex items-center gap-4">
  <i
    className="pi pi-plus cursor-pointer text-blue-600 hover:text-blue-800"
    title="Add"
    onClick={openNew}
  />

  <i
    className="pi pi-file-excel cursor-pointer text-green-600 hover:text-green-800"
    title="Export Excel"
    onClick={exportExcel}
  />

  <i
    className="pi pi-file-pdf cursor-pointer text-red-600 hover:text-red-800"
    title="Export PDF"
    onClick={exportPdf}
  />
      </div>
  </div>

  {/* TABLE */}
    <div className="overflow-x-auto">
  <DataTable
    value={displayedPolicy ? [displayedPolicy] : []}
    className="p-datatable-sm"
    stripedRows
    responsiveLayout="scroll"
  >
    <Column field="policyName" header="Policy Name" />
    <Column field="minNumericChars" header="Min Numeric" />
    <Column field="minLowerChars" header="Min Lower" />
    <Column field="minUpperChars" header="Min Upper" />
    <Column field="minSpecialChars" header="Min Special" />
    <Column field="minPasswordLength" header="Min Length" />
    <Column field="maxPasswordLength" header="Max Length" />
    <Column field="failedAttempts" header="Failed Attempts" />
    <Column field="idleLockTime" header="Idle Lock (Min)" />

    <Column
      header="Expiry Required"
      body={(row) => (row.passwordExpiryDays > 0 ? "Yes" : "No")}
    />

    <Column field="passwordExpiryDays" header="Expiry Days" />
    <Column field="alertPasswordExpiryDays" header="Alert Days" />
    <Column field="comment" header="Comment" />

    <Column
      header="Actions"
      body={actionBodyTemplate}
      style={{ textAlign: "center", minWidth: "7rem" }}
    />
  </DataTable>
</div>

 
      <Dialog
        visible={copyDialogVisible}
        onHide={() => {
          setCopyDialogVisible(false);
          setSelectedTargetRole(null);
        }}
        className="w-30rem"
      >
        <div className="grid">
          <div className="col-12">
            <DataTable
              value={availableRoles}
              selectionMode="single"
              selection={selectedTargetRole}
              onSelectionChange={(
                e: DataTableSelectionSingleChangeEvent<Role[]>
              ) => setSelectedTargetRole(e.value)}
              scrollable
              scrollHeight="400px"
            >
              <Column field="role" header="Available Roles" />

            </DataTable>
          </div>
        </div>
 
        <div className="flex justify-content-end gap-2 mt-4">
          <Button
            label="Cancel"
            className="p-button-text"
            onClick={() => {
              setCopyDialogVisible(false);
              setSelectedTargetRole(null);
            }}
          />
          <Button
            label="Copy"
            onClick={confirmCopy}
            disabled={!selectedTargetRole}
            icon="pi pi-copy"
          />
        </div>
      </Dialog>
    </div>
    </div>
  );
};
 
export default PasswordPolicy;
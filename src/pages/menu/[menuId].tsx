import React, { useEffect, useState, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Toast } from "primereact/toast";
import { FilterMatchMode, FilterOperator } from "primereact/api";
import { Toolbar } from "primereact/toolbar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Sidebar } from "primereact/sidebar";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Tooltip } from "primereact/tooltip";
import { GetStaticPaths, GetStaticProps } from "next";
import { API_CONFIG } from "../config";
import { addLocale, locale } from "primereact/api";
import Users from  "./Users"
import PasswordPolicy from "./PasswordPolicy";

interface DropdownData {
  [key: string]: Array<{ [key: string]: string }>;
}

interface ComboData extends DropdownData {}

interface MenuItem {
  nmenucode: string;
  screename: string;
  smenuname: string;
  nstatus: string;
  dropdownurl: string;
  dropdowncolumn: string;
}

interface ColumnConfig {
  field: string;
  value: any;
  type: string;
  headertext: string;
  options: string[] | string;
  dropdownSource?: string;
  lang_field: string;
}

interface DropdownOption {
  text: string;
  value: string;
  disabled?: boolean;
}

interface Payload {
  dropdownValues: Record<string, string>;
}
const languageConfig = {
  en: { label: "English", locale: "en" },
  fr: { label: "Français", locale: "fr" },
  tg: { label: "Тоҷикӣ", locale: "tg" },
};

const buttonLabels = {
  save: { en: "Save", fr: "Sauvegarder", tg: "Сабт кардан" },
  saveContinue: { en: "Save & Continue", fr: "Enregistrer et continuer", tg: "Сабт ва идома" },
  add: { en: "Add", fr: "Ajouter", tg: "Илова кардан" },
  edit: { en: "Edit", fr: "Modifier", tg: "Таҳрир кардан" },
  delete: { en: "Delete", fr: "Supprimer", tg: "Нест кардан" },
};
// Configure French locale
addLocale("fr", {
  accept: "Oui",
  reject: "Non",
  choose: "Choisir",
  upload: "Télécharger",
  cancel: "Annuler",
  dayNames: ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
  dayNamesShort: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
  dayNamesMin: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"],
  monthNames: [
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
  ],
  monthNamesShort: ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"],
  today: "Aujourd'hui",
  clear: "Effacer",
  // Add these to fix the listLabel error
  emptyFilterMessage: "Aucun résultat trouvé",
  emptyMessage: "Aucun résultat disponible",
});

// Configure Tajik locale
addLocale("tg", {
  accept: "Қабул",
  reject: "Рад",
  choose: "Интихоб кунед",
  upload: "Бор кунед",
  cancel: "Бекор кардан",
  dayNames: ["Якшанбе", "Душанбе", "Сешанбе", "Чоршанбе", "Панҷшанбе", "Ҷумъа", "Шанбе"],
  dayNamesShort: ["Якш", "Душ", "Сеш", "Чор", "Пан", "Ҷум", "Шан"],
  dayNamesMin: ["Як", "Ду", "Се", "Чо", "Па", "Ҷу", "Ша"],
  monthNames: [
    "Январ",
    "Феврал",
    "Март",
    "Апрел",
    "Май",
    "Июн",
    "Июл",
    "Август",
    "Сентябр",
    "Октябр",
    "Ноябр",
    "Декабр",
  ],
  monthNamesShort: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"],
  today: "Имрӯз",
  clear: "Тоза кардан",
  emptyFilterMessage: "Ягон натиҷа ёфт нашуд",
  emptyMessage: "Ягон маълумот нест",
});
const API_BASE_URL = `${API_CONFIG.DMSurl}/QuaLIS/invoicecustomermaster`;

const MenuPage: React.FC<{
  menuItem: MenuItem;
  columnConfig: ColumnConfig[];
  gridData: any[];
  comboData: ComboData;
}> = ({ menuItem, columnConfig, gridData, comboData }) => {
  const [data, setData] = useState<any[]>(gridData);
  const [dropdownOptionsMap, setDropdownOptionsMap] = useState<Record<string, DropdownOption[]>>({});
  const [newPayload, setNewPayload] = useState<any>(null);
  const [childFieldKey, setChildFieldKey] = useState<string>("");
  const [selectedRow, setSelectedRow] = useState<Record<string, any>>({});
  const [visibleDialog, setVisibleDialog] = useState(false);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [filters, setFilters] = useState({});
  const [visibleSidebar, setVisibleSidebar] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [currentLang, setCurrentLang] = useState<"en" | "fr" | "tg">("en");

  const handleLanguageChange = (lang: "en" | "fr" | "tg") => {
    setCurrentLang(lang);
    locale(lang);
    // Force update the component if needed
    setData([...data]);
  };

  const leftToolbarTemplate = () => (
    <div className="flex justify-content-start site">
      <Button
        icon="pi pi-refresh"
        className="mr-2 p-button-plus"
        onClick={async () => {
          const rows = await fetchGridData(menuItem.smenuname);
          setData(rows);
        }}
        tooltip="Refresh"
        tooltipOptions={{
          position: "top",
          autoHide: true,
        }}
      />
      <Button
        icon="pi pi-plus"
        className="mr-2 p-button-plus"
        onClick={openNew}
        tooltip="Add"
        tooltipOptions={{
          position: "top",
          autoHide: true,
        }}
      />
      <Button
        icon="pi pi-file-excel"
        className="mr-2 p-button-plus"
        onClick={exportExcel}
        data-pr-tooltip="Export to Excel"
      />
      <Button icon="pi pi-file-pdf" className="p-button-plus" onClick={exportPdf} data-pr-tooltip="Export to PDF" />
      <div className="dropdown ms-2">
        <button className="btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
          {currentLang === "en" ? "English" : currentLang === "fr" ? "Français" : "Тоҷикӣ"}
        </button>
        <ul className="dropdown-menu">
          <li>
            <button className="dropdown-item" onClick={() => handleLanguageChange("en")}>
              English
            </button>
          </li>
          <li>
            <button className="dropdown-item" onClick={() => handleLanguageChange("fr")}>
              Français
            </button>
          </li>
          <li>
            <button className="dropdown-item" onClick={() => handleLanguageChange("tg")}>
              Тоҷикӣ
            </button>
          </li>
        </ul>
      </div>
    </div>
  );

  const t = (key: keyof typeof buttonLabels) => buttonLabels[key][currentLang];
  const toast = useRef<Toast>(null);
  const dt = useRef<DataTable<any>>(null);

  // Export to PDF
  const exportPdf = () => {
    const doc = new jsPDF();
    const tableColumn = columnConfig.map((col) => col.headertext);
    const tableRows = data.map((row) => columnConfig.map((col) => row[col.field] || ""));
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
    });
    doc.save(`${menuItem.screename}.pdf`);
  };

  const exportExcel = () => {
    if (dt.current) {
      dt.current.exportCSV();
    }
  };

  // const leftToolbarTemplate = () => (
  //     <div className="flex justify-content-start">
  //         <Button
  //             icon="pi pi-plus"
  //             className="p-button-success mr-2"
  //             onClick={openNew}
  //             data-pr-tooltip="Add"
  //             label={t('add')}

  //         />
  //         <Button
  //             icon="pi pi-file-excel"
  //             className="p-button-success mr-2"
  //             onClick={exportExcel}
  //             data-pr-tooltip="Export to Excel"
  //         />
  //         <Button
  //             icon="pi pi-file-pdf"
  //             className="p-button-danger"
  //             onClick={exportPdf}
  //             data-pr-tooltip="Export to PDF"
  //         />
  //         <Dropdown
  //             value={currentLang}
  //             options={[
  //                 { label: 'English', value: 'en' },
  //                 { label: 'Français', value: 'fr' },
  //                 { label: 'Тоҷикӣ', value: 'tg' }
  //             ]}
  //             onChange={(e) => handleLanguageChange(e.value)}
  //             optionLabel="label"
  //             placeholder="Select Language"
  //             showClear={false}
  //             style={{ width: '120px' }}
  //         />
  //     </div>
  // );

  const getColumnDataType = (type: string): "text" | "numeric" | "date" => {
    switch (type.toLowerCase()) {
      case "number":
      case "int":
      case "float":
        return "numeric";
      case "date":
      case "datetime":
        return "date";
      default:
        return "text";
    }
  };

  type ColumnType = "string" | "int" | "float" | "number" | "date" | "datetime";

  const getDefaultMatchMode = (type: ColumnType): "equals" | "dateIs" | "contains" => {
    switch (type) {
      case "number":
      case "int":
      case "float":
        return "equals";
      case "date":
      case "datetime":
        return "dateIs";
      default:
        return "contains";
    }
  };

  useEffect(() => {
    const optionsMap: Record<string, DropdownOption[]> = {};

    for (const [dataKey, dataArray] of Object.entries(comboData)) {
      if (Array.isArray(dataArray)) {
        const fieldName = dataArray.length > 0 ? Object.keys(dataArray[0])[0] : null;

        if (fieldName) {
          optionsMap[dataKey] = dataArray.map((item) => ({
            text: item[fieldName],
            value: item[fieldName],
          }));
        }
      }
    }

    setDropdownOptionsMap(optionsMap);

    const dateTimeFields = columnConfig.filter((config) => config.type === "date-time").map((config) => config.field);

    const parsedData = gridData.map((item) => {
      const newItem = { ...item };
      dateTimeFields.forEach((field) => {
        const rawValue = item?.[field];
        if (rawValue && typeof rawValue === "string") {
          const dateObj = new Date(rawValue);
          if (isNaN(dateObj.getTime())) {
            newItem[field] = null;
          } else {
            newItem[field] = dateObj.toLocaleDateString();
          }
        } else {
          newItem[field] = null;
        }
      });
      return newItem;
    });

    setData(parsedData);
  }, [columnConfig, gridData, comboData]);

  useEffect(() => {
    const childConfig = columnConfig.find((config) => config.type === "DropdownChild");
    if (childConfig?.field) {
      setChildFieldKey(childConfig.field);
    }
  }, [columnConfig]);

  const parseOptions = (options: string | string[] | undefined): DropdownOption[] => {
    if (Array.isArray(options)) {
      return options.map((option) => ({ text: option, value: option }));
    } else if (typeof options === "string") {
      try {
        const parsedOptions = JSON.parse(options);
        if (Array.isArray(parsedOptions)) {
          return parsedOptions.map((option) => ({ text: option, value: option }));
        }
      } catch (e) {
        console.error("Failed to parse options string:", e);
      }
    }
    return [];
  };

  const openNew = () => {
    setSelectedRow({});
    setVisibleDialog(true);
  };

  const hideDialog = () => {
    setVisibleDialog(false);
  };

  const saveRow = async () => {
    try {
      if (selectedRow.nusercode) {
        await updateRecord(selectedRow);
      } else {
        const dropdownValues = newPayload?.dropdownValues || {};
        const combinedData = {
          ...selectedRow,
          ...dropdownValues,
        };
        await addRecord(combinedData);
      }
      hideDialog();
      toast.current?.show({
        severity: "success",
        summary: "Successful",
        detail: selectedRow.nusercode ? "Record Updated successfully" : "Record Created successfully",
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "credentials Failed",
        life: 3000,
      });
    }
  };

  const savecontinueRow = async () => {
    try {
      const dropdownValues = newPayload?.dropdownValues || {};
      const combinedData = {
        ...selectedRow,
        ...dropdownValues,
      };
      setSelectedRow({});
      await addRecord(combinedData);

      toast.current?.show({
        severity: "success",
        summary: "Successful",
        detail: selectedRow.nusercode ? "Record Updated" : "Record Created",
        life: 3000,
      });
    } catch (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Operation failed",
        life: 3000,
      });
    }
  };

  const editRow = (rowData: any) => {
    setSelectedRow({ ...rowData });
    setVisibleDialog(true);
    setFormData({});
    setIsEditMode(false);
    setVisibleSidebar(true);
  };

  const confirmDelete = (rowData: any) => {
    confirmDialog({
      message: "Are you sure you want to delete this record?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      acceptLabel: "Yes, Delete",
      rejectLabel: "Cancel",
      accept: () => {
        setIsEditMode(true);
        setVisibleSidebar(true);
        deleteRecord([rowData]);
      },
    });
  };

  useEffect(() => {
    const initialFilters: { [key: string]: { value: any; matchMode: string } } = {};

    columnConfig.forEach((config) => {
      initialFilters[config.field] = {
        value: null,
        matchMode: getDefaultMatchMode(config.type as ColumnType),
      };
    });

    setFilters(initialFilters);
  }, [columnConfig]);

  const addRecord = async (newData: any) => {
    try {
      const dataWithoutPrimaryKey = { ...newData };

      const requestData = {
        data: dataWithoutPrimaryKey,
        screename: menuItem.smenuname,
      };
      //    console.log("requestData",requestData);
      //  console.log("Sending data to backend:", JSON.stringify(requestData, null, 2));
      const res = await fetch(`${API_CONFIG.DMSurl}/menu/createJsonuserdata`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      //console.log("response",res)
      if (!res.ok) throw new Error("Failed to add the record");

      const updatedData = await res.json();
      setData(updatedData);
    } catch (err) {
      console.error("Error adding record:", err);
      throw err;
    }
  };

  const updateRecord = async (updatedData: any) => {
    try {
      const primaryKey = updatedData.nusercode;
      const dataWithoutPrimaryKey = { ...updatedData };
      delete dataWithoutPrimaryKey.nusercode;
      const requestData = {
        primaryKey: primaryKey,
        data: dataWithoutPrimaryKey,
      };
      const res = await fetch(`${API_CONFIG.DMSurl}/menu/updateJsonuserdata`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      if (!res.ok) throw new Error("Failed to update the record");
      setData((prevData: any[]) =>
        prevData.map((item: any) => (item.nusercode === primaryKey ? { ...item, ...updatedData } : item))
      );
    } catch (err) {
      console.error("Error updating record:", err);
      throw err;
    }
  };

  const deleteRecord = async (recordsToDelete: any[]) => {

    try {
      for (const record of recordsToDelete) {
        const primaryKey = record.nusercode;
        const smenuname = record.smenuname;
        const requestData = {
          primaryKey: primaryKey,
          smenuname: smenuname,
        };
        const res = await fetch(`${API_CONFIG.DMSurl}/menu/deleteJsonuserdata`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestData),
        });
        if (!res.ok) throw new Error("Failed to delete the record");
        setData((prevData: any[]) => prevData.filter((item: any) => item.nusercode !== primaryKey));
      }
      toast.current?.show({
        severity: "success",
        summary: "Successful",
        detail: "Record Deleted",
        life: 3000,
      });
    } catch (err) {
      console.error("Error deleting record:", err);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Delete failed",
        life: 3000,
      });
    }
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-4">
        <Button
          icon="pi pi-pencil"
          className="p-button-outlined p-button-success"
          onClick={() => editRow(rowData)}
          tooltip="Edit"
          tooltipOptions={{ position: "top" }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-outlined p-button-danger"
          onClick={() => confirmDelete(rowData)}
          tooltip="Delete"
          tooltipOptions={{ position: "top" }}
        />
      </div>
    );
  };

  const handleDropdownChange = (config: ColumnConfig) => (e: any) => {
    const value = e?.value;
    setSelectedRow((prev) => ({ ...prev, [config.field]: value }));

    if (childFieldKey) {
      fetchChildData(value, config.field);
    }
  };

  const handleToggleChange = (config: ColumnConfig) => (e: any) => {
    setSelectedRow((prev) => ({
      ...selectedRow,
      [config.field]: e.target.checked,
    }));
  };
  const handleCheckboxChange = (config: ColumnConfig) => (e: any) => {
    setSelectedRow({
      ...selectedRow,
      [config.field]: e.target.checked,
    });
  };
  return (
    <div className="container-fluid site">
      <div className="datatable-crud-demo mt-4">
        <Toast ref={toast} />
        <ConfirmDialog />
        {/* karthick */}
        {menuItem.smenuname.toLowerCase() === "password policy" ? (
          <PasswordPolicy
            formData={selectedRow}
            onFormChange={(newData: React.SetStateAction<Record<string, any>>) => setSelectedRow(newData)}
            onSave={saveRow}
          />

        ) : menuItem.smenuname === "Users" ? (
          <Users gridColumns={columnConfig as any} />
        ) : (
          <>
            {/* end */}
            <div className="card">
              <Tooltip target=".p-button" style={{ color: "white", backgroundColor: "blue" }} />
              <div className="smenuname-header" style={{ marginBottom: "1px" }}>
                <h3>{menuItem.smenuname}</h3> {/* Displaying smenuname */}
              </div>
              <Toolbar className="mb-0" left={leftToolbarTemplate} />
              <div className="grid-container-table mt-5">
                <DataTable<any>
                  style={{ width: "100%", margin: "auto", height: "400px" }}
                  ref={dt}
                  value={data}
                  dataKey="nusercode"
                  paginator
                  stripedRows
                  rows={5}
                  rowsPerPageOptions={[5, 10, 25]}
                  paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                  currentPageReportTemplate="Showing {first} to {last} of {totalRecords} records"
                  globalFilterFields={columnConfig.map((col) => col.field)}
                  globalFilter={globalFilterValue}
                  filters={filters}
                  filterDisplay="menu"
                >
                  {columnConfig.map((config, index) => (
                    <Column
                      key={index}
                      field={config.field}
                      header={config.headertext}
                      sortable
                      filter
                      showFilterMatchModes
                      dataType={getColumnDataType(config.type)}
                      filterMatchMode={getDefaultMatchMode(config.type as ColumnType)}
                      filterPlaceholder={`Search by ${config.headertext}`}
                    />
                  ))}

                  <Column header="Actions" body={actionBodyTemplate} exportable={true} style={{ minWidth: "8rem" }} />
                </DataTable>
              </div>
            </div>

            <Sidebar
              visible={visibleDialog}
              style={{ width: "700px", padding: 20 }}
              header={selectedRow?.nusercode ? "Edit Record" : "Add Record"}
              modal
              position="right"
              className="p-fluid"
              onHide={hideDialog}
            >
              {columnConfig.map((config) => (
                <div className="field" key={config.field}>
                  <label htmlFor={config.field}>{config.headertext}</label>
                  {getDialogEditor(config)}
                </div>
              ))}
              <div
                className="footer-buttons"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "auto",
                }}
              >
                {selectedRow.screename === "FTP Config" && (
                  <Button
                    style={{
                      width: "160px",
                      height: "40px",
                      fontSize: "1rem",
                      padding: "0",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: "4px",
                      border: "none",
                      backgroundColor: "#007ad9",
                      color: "white",
                      boxShadow: "0 2px 5px rgba(0, 0, 0, 0.15)",
                      transition: "all 0.3s ease",
                    }}
                    label={t("saveContinue")}
                    onClick={savecontinueRow}
                  />
                )}
                {/* <Button
                        style={{
                            width: '160px',
                            height: '40px',
                            fontSize: '1rem',
                            padding: '0',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: '#007ad9',
                            color: 'white',
                            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.15)',
                            transition: 'all 0.3s ease',
                        }}
                        label={t('saveContinue')} onClick={savecontinueRow}
                    /> */}

                <Button
                  style={{
                    width: "120px",
                    height: "40px",
                    fontSize: "1rem",
                    padding: "0",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: "4px",
                    border: "none",
                    backgroundColor: "#007ad9",
                    color: "white",
                    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.15)",
                    transition: "all 0.3s ease",
                  }}
                  label={t("save")}
                  onClick={saveRow}
                />
              </div>
            </Sidebar>
          </>
        )}
      </div>
    </div>
  );

  function getDialogEditor(config: ColumnConfig) {
    const dropdownOptions = config.dropdownSource
      ? dropdownOptionsMap[config.dropdownSource]
      : parseOptions(config.options);

    switch (config.type) {
      case "text":
        return (
          <InputText
            id={config.field}
            value={selectedRow[config.field] || ""}
            onChange={(e) => setSelectedRow({ ...selectedRow, [config.field]: e.target.value })}
          />
        );

      case "textarea":
        return (
          <textarea
            id={config.field}
            value={selectedRow[config.field] || ""}
            onChange={(e) => setSelectedRow({ ...selectedRow, [config.field]: e.target.value })}
            rows={4}
            style={{ width: "100%" }}
          />
        );

      case "date-time":
        return (
          <input
            type="datetime-local"
            id={config.field}
            value={selectedRow[config.field] || ""}
            onChange={(e) => setSelectedRow({ ...selectedRow, [config.field]: e.target.value })}
          />
        );

      case "increment":
        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <Button
              icon="pi pi-minus"
              className="p-button-text"
              onClick={() => setSelectedRow({ ...selectedRow, [config.field]: (selectedRow[config.field] || 0) - 1 })}
            />
            <InputText
              value={selectedRow[config.field] || 0}
              onChange={(e) => setSelectedRow({ ...selectedRow, [config.field]: Number(e.target.value) })}
              style={{ width: "50px", textAlign: "center" }}
            />
            <Button
              icon="pi pi-plus"
              className="p-button-text"
              onClick={() => setSelectedRow({ ...selectedRow, [config.field]: (selectedRow[config.field] || 0) + 1 })}
            />
          </div>
        );

      case "CheckBox":
        return (
          <input
            type="checkbox"
            checked={selectedRow[config.field] || false}
            onChange={handleCheckboxChange(config)}
            style={{ width: "20px", height: "20px" }}
          />
        );
      case "Toggle":
        return (
          <label className="toggle-switch">
            <input type="checkbox" checked={selectedRow[config.field] || false} onChange={handleToggleChange(config)} />
            <span className="slider round"></span>
          </label>
        );

      case "DropdownParent":
        return (
          <Dropdown
            // id={config.field}
            options={dropdownOptionsMap[config.field] || []}
            value={selectedRow[config.field] ?? ""}
            onChange={handleDropdownChange(config)}
            optionLabel="text"
            optionValue="value"
            filter
            showClear
            placeholder="Select an option"
            style={{ width: "100%", minWidth: "250px" }}
            className="w-full"
          />
        );

      case "DropdownChild":
        return (
          <Dropdown
            id={config.field}
            options={dropdownOptionsMap[config.field] || []}
            value={selectedRow[config.field] || ""}
            onChange={handleDropdownChange(config)}
            optionLabel="text"
            optionValue="value"
            filter
            showClear
            placeholder="Select an option"
            style={{ width: "100%", minWidth: "250px" }}
            className="w-full"
          />
        );

      default:
        return (
          <InputText
            id={config.field}
            value={selectedRow[config.field] || ""}
            onChange={(e) => setSelectedRow({ ...selectedRow, [config.field]: e.target.value })}
          />
        );
    }
  }

  async function fetchChildData(parentValue: string, parentField: string) {
    try {
      if (!childFieldKey) {
        console.warn("childFieldKey is not set yet.");
        return;
      }

      const response = await fetch(`${API_CONFIG.DMSurl}/menu/getChildComboData`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parentValue: parentValue,
          parentScreenName: menuItem.dropdownurl,
          parentColumnname: parentField,
          childFieldKey: childFieldKey,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch child dropdown data");
      }

      const childData = await response.json();
      const firstItem = childData?.[0];
      const keys = firstItem ? Object.keys(firstItem) : [];
      const key1 = keys[0];
      const key2 = keys[1] || key1;
      const childOptions: DropdownOption[] = childData.map((item: any) => ({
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
  }
};

const MenuPageWrapper: React.FC<{
  menuItem: MenuItem;
  columnsConfig: ColumnConfig[];
  gridData: any[];
  comboData: ComboData;
}> = ({ menuItem, columnsConfig, gridData, comboData }) => {
  return <MenuPage menuItem={menuItem} columnConfig={columnsConfig} gridData={gridData} comboData={comboData} />;
};

export default MenuPageWrapper;

export const getStaticProps: GetStaticProps = async ({ params }) => {
  let MENU_DATA: MenuItem[] = [];

  try {
    MENU_DATA = await fetchMenuData();
  } catch (error) {
    console.error(`Failed to fetch menu data: ${error}`);
  }

  const { menuId } = params as { menuId: string };

  const menuItem = MENU_DATA.find((item) => String(item.nmenucode) === menuId) || {
    nmenucode: "0",
    screename: "Not Found",
    smenuname: "",
    nstatus: "Inactive",
    dropdownurl: "",
    dropdowncolumn: "",
  };

  let sampleData: any[] = [];
  let columnsConfig: ColumnConfig[] = [];
  let comboData: ComboData = {};

  try {
    if (menuItem.smenuname) {
      columnsConfig = await fetchColumnConfig(menuItem.smenuname);

      if (menuItem.dropdownurl) {
        const rawComboData = await fetchCombodata(menuItem.dropdownurl, menuItem.dropdowncolumn);

        const dynamicDropdownKey = Object.keys(rawComboData);

        columnsConfig = columnsConfig.map((col) => {
          if (dynamicDropdownKey.includes(col.field)) {
            return {
              ...col,
              dropdownSource: col.field,
            };
          }
          return col;
        });

        comboData = { ...rawComboData };
      }

      try {
        const gridData = await fetchGridData(menuItem.smenuname);
        sampleData = Array.isArray(gridData) ? gridData : [];
      } catch (gridError) {
        console.warn(`Grid data fetch failed for ${menuItem.smenuname}, continuing with empty data.`);
        sampleData = [];
      }
    }
  } catch (error) {
    console.error(`Failed to fetch menu/column/combo/grid data: ${error}`);
  }

  return {
    props: {
      menuItem,
      columnsConfig,
      gridData: sampleData,
      comboData,
    },
    revalidate: 10,
  };
};

const fetchCombodata = async (dropdownurl: string, dropdowncolumn: string): Promise<ComboData> => {
  const response = await fetch(`${API_CONFIG.DMSurl}/menu/getComboData`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dropdownurl, dropdowncolumn }),
  });

  if (!response.ok) {
    const errorDetails = await response.text();
    throw new Error(`Error fetching combo data for ${dropdownurl}: ${errorDetails}`);
  }
  return await response.json();
};

const fetchGridData = async (screename: string): Promise<any[]> => {
  const response = await fetch(`${API_CONFIG.DMSurl}/menu/getUserData`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ screename }),
  });
  if (!response.ok) {
    const errorDetails = await response.text();
    throw new Error(`Error fetching grid data for ${screename}: ${errorDetails}`);
  }
  const data = await response.json();
  console.log(data )
  return Array.isArray(data) ? data : [];
};


const fetchColumnConfig = async (menuURL: string): Promise<ColumnConfig[]> => {
  try {
    const response = await fetch(`${API_CONFIG.DMSurl}/menu/getDataGrid`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuURL }),
    });

    if (!response.ok) throw new Error(`Error fetching columns for ${menuURL}`);
    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch columns for ${menuURL}:`, error);
    return [];
  }
};

export const getStaticPaths: GetStaticPaths = async () => {
  let MENU_DATA: MenuItem[] = [];
  try {
    MENU_DATA = await fetchMenuData();
  } catch (error) {
    console.error(`Failed to fetch menu data: ${error}`);
  }

  const paths = MENU_DATA.filter((item) => typeof item.nmenucode === "string" && item.nmenucode.trim() !== "").map(
    (item) => ({
      params: { menuId: item.nmenucode },
    })
  );
  return { paths, fallback: "blocking" };
};

const fetchMenuData = async (): Promise<MenuItem[]> => {
  const response = await fetch(`${API_CONFIG.DMSurl}/menu/getDynamicMenu`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  if (!response.ok) throw new Error("Error fetching menu data");
  return await response.json();
};

function updateActiveStatus(id: any, checked: any) {
  throw new Error("Function not implemented.");
}

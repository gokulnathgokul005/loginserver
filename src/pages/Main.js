"use client";
import React, { useState, useEffect } from 'react';
import DataGrid from './DataGrid/DataGrid';
import { getAllGridData } from './ChatBot/ChatApi';
import { useAISearch } from "./Context/AISearchContext.tsx";

function Main() {
    const [documents, setDocuments] = useState([]);
    const [headers, setHeaders] = useState([]);
    const { aiSearchData } = useAISearch();
    const fetchDocuments = async () => {
        try {
            const {data}=await getAllGridData()
            if (data?.length > 0) {
                setHeaders(Object.keys(data[0]));
            } else {
                setHeaders([]);
            }
            setDocuments(data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const currentDocuments = aiSearchData && aiSearchData.length > 0
        ? aiSearchData
        : null;

    return (
             <DataGrid
                documents={currentDocuments && currentDocuments}
                fetchDocuments={fetchDocuments}
            />

           
    );
}

export default Main;

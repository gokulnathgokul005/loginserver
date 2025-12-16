// Paginator.tsx (or Paginator.jsx)

import React, { useState } from 'react';
import { Paginator as PrimePaginator } from 'primereact/paginator';
import { FaAngleLeft, FaAngleRight, FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa';
import Stack from '@mui/material/Stack';
import Pagination  from '@mui/material/Pagination';
import { MenuItem, TextField } from '@mui/material';

type CustomPaginatorProps = {
  totalRecords: number;
};

const CustomPaginator: React.FC<CustomPaginatorProps> = ({ totalRecords }) => {
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(5);

  return (
    <div className="custom-fixed-paginator paginator-sticky d-flex align-items-center justify-content-center">
      {/* Rows per page selector */}
      {/* <select
        value={rows}
        onChange={(e) => {
          setRows(Number(e.target.value));
          setFirst(0); // reset to first page
        }}
        className="form-select w-auto custom-select"
      >
        {Array.from({ length: Math.floor(Math.max(Math.min(totalRecords, 100), 25) / 5) }, (_, i) => (i + 1) * 5).map(
          (num) => (
            <option key={num} value={num}>
              {num} Documents
            </option>
          )
        )}
      </select> */}


      <TextField
        className="dropDown tagid custom-select"
        select
        variant="outlined"
        size="small"
        label=""
        value={rows}
        onChange={(e) => {
          setRows(Number(e.target.value));
          setFirst(0); // reset to first page
        }}
        InputLabelProps={{ shrink: true }}
        fullWidth
        sx={{
          width: 170,
          mt: 1,
          "& .MuiOutlinedInput-root": {
            fontFamily: 'Manrope-Regular',
            fontSize: 14,
            borderRadius: 4,
            "& fieldset": {
              borderColor: "#919191",
            },
            "&:hover fieldset": {
              borderColor: "#5f5f5fff", // hover border color
            },
          },
          "& .MuiInputLabel-root": {
            fontWeight: 500,
            color: "#000",
          },
          "& .MuiInputBase-input": {
            color: "#7b7b7b",
          },
          "& fieldset > legend > span": {
            fontSize: "unset",
            display: 'none'
          },
          "& .MuiSelect-select": {
            paddingRight: "14px"
          }
        }}
        SelectProps={{
          IconComponent: () => (
            <div className="createtag d-none">
              <img src='/explorer/dropdown.svg' className='me-2'/>
            </div>
          ),
          MenuProps: {
            PaperProps: {
              sx: {
                py: .5,
                px: 1,
                borderRadius: 4,
                boxShadow:
                  "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px",
                  "& .MuiMenuItem-root": {
                      fontFamily: 'Manrope-SemiBold',
                      borderRadius: 20,
                      mb: .5
                    },
                  "& .MuiMenuItem-root:hover": {
                      backgroundColor: "#E9EEF5", 
                    },
              },
            },
          },
        }}
      >
        {Array.from({ length: Math.floor(Math.max(Math.min(totalRecords, 100), 25) / 5) }, (_, i) => (i + 1) * 5).map(
          (num) => (
        <MenuItem value={num} >{num} Documents</MenuItem>
          )
        )}
      </TextField>

      <Stack spacing={2}>
        <Pagination 
        count={10} 
        showFirstButton 
        showLastButton
        siblingCount={1}
        boundaryCount={1}
        shape="rounded"
        className='custom-pagination'
        />
      </Stack>

        {/* <ReactPaginate
        breakLabel="..."
        nextLabel="next >"
        previousLabel="< previous"
        pageCount={10}
        forcePage={currentPage}
        pageRangeDisplayed={3}
        marginPagesDisplayed={3} 
        onPageChange={handlePageClick}
        renderOnZeroPageCount={null}
        containerClassName="pagination"
        /> */}

      {/* <PrimePaginator
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPageChange={(e) => {
          setFirst(e.first);
          setRows(e.rows);
        }}
        template={{
          layout: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport',
          FirstPageLink: (options) => (
            <button type="button" onClick={options.onClick} disabled={options.disabled}>
              <FaAngleDoubleLeft />
            </button>
          ),
          layout: 'PageLinks ',
          PrevPageLink: (options) => (
            <button type="button" onClick={options.onClick} disabled={options.disabled}>
              <FaAngleLeft />
            </button>
          ),
          NextPageLink: (options) => (
            <button type="button" onClick={options.onClick} disabled={options.disabled}>
              <FaAngleRight />
            </button>
          ),
          LastPageLink: (options) => (
            <button type="button" onClick={options.onClick} disabled={options.disabled}>
              <FaAngleDoubleRight />
            </button>
          ),
        }}
        currentPageReportTemplate="Go To Page {currentPage} of {totalPages}"
      /> */}
   {/* <div className='previous-button'> <button
        onClick={() => {
          const prev = Math.max(first - rows, 0);
          setFirst(prev);
        }}
        disabled={first === 0}
        className="btn mr-2"
      >
        <FaAngleLeft /> Previous
      </button>
      <button
        onClick={() => {
          const next = first + rows;
          if (next < totalRecords) {
            setFirst(next);
          }
        }}
        disabled={first + rows >= totalRecords}
        className="btn "
      >
        Next <FaAngleRight />
      </button>
      </div> */}
    </div>
  );
};

export default CustomPaginator;

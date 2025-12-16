//components/GridListContainer.tsx

import React from "react";
 
import MenuPage from "../src/pages/menu/menus";
import DocumentDashboard from '../src/pages/menu/DocumentDashboard'; 

interface Material {
  nid: string;
  id: string;
  field1: string;
  field2: string;
}

interface GridListContainerProps {
  initialDataSource: any[];
  initialData: any[];
  form2: any[];
  ssdata: Material[];
  menuDataSource: any[];
}

const GridListContainer: React.FC<GridListContainerProps> = ({
  // initialDataSource,
  initialData, form2, ssdata, menuDataSource }) => {
  return (


    <div className="dashbord-screen">
            {/* <h2>Menu Grid</h2> */}
            <MenuPage
        masterMenus={menuDataSource.filter(
          (item) => item.sdynamicdesign?.toLowerCase() === "true"
        )}
        transactionMenus={menuDataSource.filter(
          (item) => item.sdynamicdesign?.toLowerCase() === "false"
        )} configMenus={[]}        />
      <div className="row" style={{marginLeft:"45px"}}>
        
        <div className="col-lg-12">
          <div className="">
            <DocumentDashboard />
            
          </div>
        </div>
      </div>

      {/* <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '74vh' }}>
        <DocumentIntiation />
      </div> */}

      {/* <div className="list-view-container">
        <ListView 
        />
      </div> */}
    </div>
  );
};

export default GridListContainer;

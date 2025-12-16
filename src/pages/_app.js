import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head'; // Import Next.js Head component
import 'bootstrap/dist/css/bootstrap.min.css'; // Import Bootstrap CSS
import '../styles/globals.css' // Your global styles
import Layout from '../../components/Layout'; // Assuming this is your layout component
// import './JsonGeneration/Style/jsonField.css'
// import './JsonGeneration/Componenets/ToggleSwitch.css'
// import './workflow/Components/workflow.css'
// import './DataGrid/DataGrid.css'
// import './ChatBot/ChatPopUp.css'
// import './Context/AISearchContext.tsx'
// Syncfusion Styles
// import '@syncfusion/ej2-base/styles/material.css';
// import '@syncfusion/ej2-buttons/styles/material.css';
// import '@syncfusion/ej2-calendars/styles/material.css';
// import '@syncfusion/ej2-dropdowns/styles/material.css';
// import '@syncfusion/ej2-inputs/styles/material.css';
// import '@syncfusion/ej2-navigations/styles/material.css';
// import '@syncfusion/ej2-popups/styles/material.css';
// import '@syncfusion/ej2-splitbuttons/styles/material.css';
// import '@syncfusion/ej2-react-grids/styles/material.css';
// import '@syncfusion/ej2-react-lists/styles/material.css'; // Add the style for ListView
// import 'primereact/resources/themes/lara-light-indigo/theme.css'; // or any theme
// import 'primereact/resources/primereact.min.css';
// import 'primeicons/primeicons.css';


// Syncfusion Localization
// import { L10n, setCulture, setCurrencyCode, loadCldr } from '@syncfusion/ej2-base';
// import frFRLocalization from '../components/locale.json';
// import cagregorian from '../components/ca-gregorian.json';
// import currencies from '../components/currencies.json';
// import numbers from '../components/numbers.json';
// import timeZoneNames from '../components/timeZoneNames.json';
// import numberingSystems from '../components/numberingSystems.json';
// import '../styles/AdvancedDropdown.css';



//primeReact data table design
import 'primereact/resources/themes/lara-light-indigo/theme.css'; // or any other theme
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';





function MyApp({ Component, pageProps }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = () => {
      setLoading(true);
      document.getElementById('loader').style.display = 'block'; // Show loader
    };

    const handleRouteComplete = () => {
      setLoading(false);
      document.getElementById('loader').style.display = 'none'; // Hide loader
    };

    const handleRouteError = () => {
      setLoading(false);
      document.getElementById('loader').style.display = 'none'; // Hide loader on error
    };

    // Syncfusion localization setup
    // const setupLocalization = () => {
    //   setCulture('fr-FR');
    //   setCurrencyCode('EUR'); // Set currency to Euro for French locale

    //   // Load Syncfusion's calendar and number data (required for full localization support)
    //   loadCldr(
    //     cagregorian,
    //     currencies,
    //     numbers,
    //     timeZoneNames,
    //     numberingSystems
    //   );

    //   L10n.load({
    //     'fr-FR': frFRLocalization['fr-FR'],
    //   });

    //   console.log('Syncfusion French localization applied.');
    // };

    // setupLocalization();

    // Subscribe to route change events
    router.events.on('routeChangeStart', handleRouteChange);
    router.events.on('routeChangeComplete', handleRouteComplete);
    router.events.on('routeChangeError', handleRouteError);

    // ✅ Dynamically load Bootstrap JS on client side
    import('bootstrap/dist/js/bootstrap.bundle.min.js')
      .then(() => {
        const tooltipTriggerList = Array.from(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.forEach(el => {
          new window.bootstrap.Tooltip(el);
        });
      })
      .catch(err => console.error('Bootstrap JS load error:', err));

    // Clean up event listeners on unmount
    return () => {
      router.events.off('routeChangeStart', handleRouteChange);
      router.events.off('routeChangeComplete', handleRouteComplete);
      router.events.off('routeChangeError', handleRouteError);
    };
  }, [router]);

  return (
    <>
      <Head>
        {/* Meta Tags */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta charSet="utf-8" />
        <meta name="description" content="Essential JS 2 for React Components" />
        <meta name="author" content="Syncfusion" />
      </Head>

      <Layout>
        {/* Loader element */}
        <div
          id="loader"
          style={{
            display: 'none',
            position: 'fixed',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          {/* Loader content */}
        </div>

        {/* Main content */}
        {/* <AISearchProvider> */}
          <Component {...pageProps} />
        {/* </AISearchProvider> */}
      </Layout>
    </>
  );
}

export default MyApp;

import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

/** import all components */
import UserList from './components/UserList';
import ValidatedRequests from './components/ValidatedRequests';
import Username from './components/Username';
import Password from './components/Password';
import Register from './components/Register';
import Profile from './components/Profile';
import Recovery from './components/Recovery';
import Reset from './components/Reset';
import MainLayout from './components/MainLayout';
import PageNotFound from './components/PageNotFound';
import Dashboard from './components/Dashboard';
import DemandeList from './components/DemandeList';
import CreateDemande from './components/CreateDemandeComponent';
import DemandeDetails from './components/DemandeDetails';
import TmeInterface from './components/TmeInterface';
import TmeProfile from './components/TmeProfile';
import CaptainDemandeListComponent from './components/captaindemandeListe';
import CaptainDashboardComponent from './components/CaptainDashboardComponent';
import CaptainProfile from './components/captainprofile';
import CaptainDemandDetailsComponent from './components/CaptainDemandeDetailsComponent';
import ExploitationDashboard from './components/ExploitationDashboard';
import ExploitationProfile from './components/ExploitationProfile';
import ExploitationDemandeListComponent from './components/exploitaionDemandeListComponent';
import NotificationDetails from './components/NotificationDetails';
import NotificationComponent from './components/notificationComponent';
import ExploitationNotifications from './components/ExploitationNotifications';
import ExploitationDemandDetailsComponent from './components/ExploitationDemandDetailsComponent';
import TMEDashboard from './components/TMEDashboard';
import ValidatedDemands from './components/ValidatedDemands';
import CreateInternalUser from './components/demandeDinscription';
import ValidatedAccounts from './components/adminvalidatedrequest';
import AdminProfile from './components/AdminProfile';
/** auth middleware */

import { AuthorizeUser, ProtectRoute } from './middleware/auth';
import AdminDashboard from './components/demandeDinscription';
import AdminInternalUsers from './components/ListInternalUsers';
/** root routes */
const router = createBrowserRouter([
    {
        path: '/',
        element: <Username />
    },
    {
        path: '/register',
        element: <Register />
    },
    {
        path: '/password',
        element: <ProtectRoute><Password /></ProtectRoute>
    },
    {
        path: '/recovery',
        element: <Recovery />
    },
    {
        path: '/reset',
        element: <Reset />
    },
    {
        path: '*',
        element: <PageNotFound />
    },
    {
        path: '/demandes',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: '', element: <DemandeList /> },
            { path: 'nouvelle-demande', element: <CreateDemande /> },
            { path: ':id', element: <DemandeDetails /> }
        ]
    },
    {
        path: '/profile',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: '', element: <Profile /> }
        ]
    },
    {
        path: '/admin',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: 'dashboard', element: <AdminDashboard /> },  // Admin dashboard
            { path: 'InternUsers', element: <AdminInternalUsers /> },  // Create new user
            { path: 'validated-requests', element: <ValidatedAccounts /> } , // View validated requests
            { path: 'profile', element: <AdminProfile /> }
        ]
    },
    

      
   
    {
        path: '/tme',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,  // Define the TME route
        children: [
            { path: 'itineraire', element: <TmeInterface /> },
            { path: 'dashboard', element: <TMEDashboard /> },
           { path:'notification',element:<NotificationComponent/>},
            { path: 'validated-requests', element: <ValidatedDemands /> },

        ]
    },
    {
        path: '/tme/profile',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: '', element: <TmeProfile /> }  // New TME Profile route
        ]
    },
     // Add the captain route here
     {
        path: '/captain',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: 'dashboard', element: <CaptainDashboardComponent /> },
            { path: 'demandes', element: <CaptainDemandeListComponent /> } , // Removed the leading slash
            { path: 'demand/:id', element: <CaptainDemandDetailsComponent /> } , // New route for viewing details
            {path:'profile',element:<CaptainProfile/>},
            {path:'notification',element:<NotificationComponent/>},
            {path:'notification/:id',element:<NotificationDetails/>}


        ]
    },
    {
        path: '/exploitation',
        element: <AuthorizeUser><MainLayout /></AuthorizeUser>,
        children: [
            { path: 'dashboard', element: <ExploitationDashboard /> }, // Exploitation dashboard
            { path: 'demandes', element: <ExploitationDemandeListComponent /> }, // Exploitation demand list
            { path: 'profile', element: <ExploitationProfile /> } ,// Exploitation 
            { path: 'notifications', element: <ExploitationNotifications /> } ,
            {path:'notification/:id' ,element:<NotificationDetails />},
            { path: 'demand/:id', element: <ExploitationDemandDetailsComponent /> }  // New route for viewing details
            // Exploitation 



        ]
    },
]);



export default function App() {
    return (
        <main>
            <RouterProvider router={router}></RouterProvider>
        </main>
    );
}

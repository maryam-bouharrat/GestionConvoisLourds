import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import Sidebar from './Sidebar';
import TmeSidebar from './TmeSidebar'; 
import CaptainSidebar from './CaptainSidebar';
import AdminSidebar from './adminsidebar';
import ExploitationSidebar from './exploitationSideBar';
import '../styles/MainLayout.css'; 

const MainLayout = () => {
    const { role } = useAuthStore(state => state.auth);
    const [badgeCount, setBadgeCount] = useState(0);

    // Function to update the badge count for unread notifications
    const updateBadgeCount = (count) => {
        setBadgeCount(count); 
    };

    return (
        <div className="main-layout">
            {role === 'tme' ? (
                <TmeSidebar badgeCount={badgeCount} />
            ):role === 'admin' ? (
                <AdminSidebar badgeCount={badgeCount} />
            )
             : role === 'captain' ? (
                <CaptainSidebar badgeCount={badgeCount} />  
            ) : role === 'exploitation' ? (
                <ExploitationSidebar badgeCount={badgeCount} />
            ) : 
            
            (
                <Sidebar badgeCount={badgeCount} />
            )}

            <div className="content">
                {/* Pass updateBadgeCount through Outlet */}
                <Outlet context={{ updateBadgeCount }} />
            </div>
        </div>
    );
};

export default MainLayout;


import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Grid, Paper, Typography, Avatar, Button, AppBar, Toolbar, Box, IconButton, Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { Menu as MenuIcon, Dashboard as DashboardIcon, ExitToApp as ExitToAppIcon } from '@mui/icons-material';
import axios from 'axios';
import {jwtDecode} from 'jwt-decode';

const drawerWidth = 240;

const Dashboard = () => {
    const [userData, setUserData] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    navigate('/'); // Redirige vers la page de connexion si le token est manquant
                    return;
                }

                // Décoder le token pour obtenir le nom d'utilisateur
                const decodedToken = jwtDecode(token);
                const username = decodedToken.username;

                const { data } = await axios.get(`/api/user/${username}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (data.role !== 'admin') {
                    navigate('/profile'); // Redirige vers la page de profil si l'utilisateur n'est pas admin
                } else {
                    setUserData(data);
                }
            } catch (error) {
                console.error('Failed to fetch user data:', error);
                navigate('/');
            }
        };

        fetchUserData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const drawer = (
        <div>
            <Toolbar>
                <Avatar sx={{ width: 60, height: 60 }} src={userData?.profile} alt={userData?.username} />
                <Typography variant="h6" noWrap>{userData?.username}</Typography>
            </Toolbar>
            <List>
                <ListItem button>
                    <ListItemIcon><DashboardIcon /></ListItemIcon>
                    <ListItemText primary="Dashboard" />
                </ListItem>
                <ListItem button onClick={handleLogout}>
                    <ListItemIcon><ExitToAppIcon /></ListItemIcon>
                    <ListItemText primary="Log out" />
                </ListItem>
            </List>
        </div>
    );

    if (!userData) {
        return <div>Loading...</div>;
    }

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar position="fixed" sx={{ width: `calc(100% - ${drawerWidth}px)`, ml: `${drawerWidth}px` }}>
                <Toolbar>
                    <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ display: { sm: 'none' } }}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div">Dashboard</Typography>
                </Toolbar>
            </AppBar>
            <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', sm: 'none' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                >
                    {drawer}
                </Drawer>
                <Drawer
                    variant="permanent"
                    sx={{
                        display: { xs: 'none', sm: 'block' },
                        '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                    }}
                    open
                >
                    {drawer}
                </Drawer>
            </Box>
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                <Toolbar />
                <Container>
                    <Typography variant="h4" gutterBottom>
                        Dashboard
                    </Typography>
                    <Grid container spacing={3}>
                        {[
                            { label: 'Visitors', value: '1,294', color: 'orange' },
                            { label: 'Sales', value: '$1,345', color: 'green' },
                            { label: 'Subscribers', value: '1303', color: 'red' },
                            { label: 'Orders', value: '576', color: 'blue' },
                        ].map((item) => (
                            <Grid item xs={12} sm={6} md={3} key={item.label}>
                                <Paper
                                    sx={{
                                        p: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: 140,
                                        backgroundColor: item.color,
                                        color: '#fff'
                                    }}
                                >
                                    <Typography variant="h6">{item.value}</Typography>
                                    <Typography>{item.label}</Typography>
                                </Paper>
                            </Grid>
                        ))}
                        {/* Ajoutez ici d'autres composants et informations */}
                    </Grid>
                </Container>
            </Box>
        </Box>
    );
};

export default Dashboard;

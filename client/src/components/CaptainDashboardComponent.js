import React, { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import 'chartjs-adapter-date-fns';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuthStore } from '../store/store';
import '../styles/CaptainDashboard.css';

Chart.register(...registerables);

const CaptainDashboardComponent = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [evolutionChartData, setEvolutionChartData] = useState(null);
    const [pointSortieChartData, setPointSortieChartData] = useState(null);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const { token: globalToken } = useAuthStore(state => state.auth);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = globalToken || localStorage.getItem('token');
                if (!token) {
                    throw new Error('No token found, redirecting to login');
                }

                const response = await axios.get(`http://localhost:8080/api/captain/dashboard`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    params: {
                        year: selectedYear,
                    }
                });

                const data = response.data;
                setDashboardData(data);

                const evolutionLabels = Object.keys(data.monthlyDemandCounts);
                const demandCounts = evolutionLabels.map(month => data.monthlyDemandCounts[month]);

                setEvolutionChartData({
                    labels: evolutionLabels,
                    datasets: [
                        {
                            label: `Demandes Créées en ${selectedYear}`,
                            data: demandCounts,
                            borderColor: '#007BFF',
                            backgroundColor: 'rgba(0, 123, 255, 0.1)',
                            fill: true,
                            tension: 0.4,
                        },
                    ],
                });

                const pointSortieLabels = Object.keys(data.pointSortieCounts);
                const pointSortieCounts = pointSortieLabels.map(point => data.pointSortieCounts[point]);

                setPointSortieChartData({
                    labels: pointSortieLabels,
                    datasets: [
                        {
                            label: 'Nombre de Demandes',
                            data: pointSortieCounts,
                            backgroundColor: '#FFC107',
                        },
                    ],
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                if (error.message.includes('No token found')) {
                    navigate('/login');
                }
            }
        };

        fetchDashboardData();
    }, [globalToken, navigate, selectedYear]);

    const handleYearChange = (event) => {
        setSelectedYear(event.target.value);
    };

    if (!dashboardData || !evolutionChartData || !pointSortieChartData) {
        return <div>Loading...</div>;
    }

    return (
        <div className="captain-dashboard">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
            </div>
            <div className="stats-cards">
                <div className="card">
                    <div className="card-icon">💼</div>
                    <div>
                        <h3>{dashboardData.totalDemands}</h3>
                        <p>Total Demands</p>
                    </div>
                </div>
                <div className="card">
                    <div className="card-icon">🔄</div>
                    <div>
                        <h3>{dashboardData.ongoingDemands}</h3>
                        <p>Ongoing Demands</p>
                    </div>
                </div>
                <div className="card">
                    <div className="card-icon">✅</div>
                    <div>
                        <h3>{dashboardData.validatedDemands}</h3>
                        <p>Validated Demands</p>
                    </div>
                </div>
                <div className="card">
                    <div className="card-icon">❌</div>
                    <div>
                        <h3>{dashboardData.rejectedDemands}</h3>
                        <p>Rejected Demands</p>
                    </div>
                </div>
            </div>
            <div className="chart-container">
                <div className="chart evolution-chart">
                    <div className="chart-header">
                        <h2>Évolution des Demandes Créées par Mois</h2>
                        <select className="year-select" value={selectedYear} onChange={handleYearChange}>
                            <option value="2024">2024</option>
                            <option value="2023">2023</option>
                            <option value="2022">2022</option>
                            <option value="2021">2021</option>
                        </select>
                    </div>
                    <Line
                        data={evolutionChartData}
                        options={{
                            responsive: true,
                            scales: {
                                x: {
                                    type: 'category',
                                    title: {
                                        display: true,
                                        text: 'Month',
                                    },
                                },
                                y: {
                                    beginAtZero: true,
                                    title: {
                                        display: true,
                                        text: 'Nombre des demandes',
                                    },
                                },
                            },
                        }}
                    />
                </div>
                <div className="chart">
                    <h2>Analyse par Point de Sortie</h2>
                    <Bar
                        data={pointSortieChartData}
                        options={{
                            responsive: true,
                            scales: {
                                x: {
                                    type: 'category',
                                },
                                y: {
                                    beginAtZero: true,
                                },
                            },
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default CaptainDashboardComponent;

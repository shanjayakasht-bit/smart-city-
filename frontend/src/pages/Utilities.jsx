import React from 'react';
import Navbar from '../components/Navbar';
import EnergyChart from '../components/EnergyChart';

const Utilities = () => {
    return (
        <div style={{ backgroundColor: '#f0f4f8', minHeight: '100vh' }}>
            <Navbar />
            
            <div style={{ padding: '30px' }}>
                <header style={{ marginBottom: '30px' }}>
                    <h1>💧 & ⚡ Utility Management</h1>
                    <p style={{ color: '#666' }}>Energy Grid and Water Reservoir Monitoring.</p>
                </header>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* Live Energy Graph */}
                    <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                        <h3 style={{ marginBottom: '20px' }}>⚡ Real-time Power Grid Load</h3>
                        <div style={{ height: '350px' }}>
                            <EnergyChart />
                        </div>
                    </div>

                    {/* Simple Water Status (You can add a WaterChart later) */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                            <h2 style={{ fontSize: '40px', margin: '10px 0' }}>💧</h2>
                            <h4>Water Supply</h4>
                            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e90ff' }}>Normal Pressure</p>
                        </div>
                        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                            <h2 style={{ fontSize: '40px', margin: '10px 0' }}>☀️</h2>
                            <h4>Solar Input</h4>
                            <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffa500' }}>42% Efficiency</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Utilities;
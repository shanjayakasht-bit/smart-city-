import React, { useState, useEffect } from 'react';
import axios from 'axios';

const PublicSafety = () => {
    const [waste, setWaste] = useState({ reading_value: 0 });
    const [health, setHealth] = useState({ reading_value: 0 });

    useEffect(() => {
        const fetchData = async () => {
            const wasteRes = await axios.get('http://localhost:5000/api/v1/waste');
            const healthRes = await axios.get('http://localhost:5000/api/v1/healthcare');
            setWaste(wasteRes.data);
            setHealth(healthRes.data);
        };
        const interval = setInterval(fetchData, 4000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{ padding: '20px' }}>
            <h1>🛡️ Public Safety & Healthcare</h1>
            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ border: '2px solid green', padding: '20px', borderRadius: '10px' }}>
                    <h3>Waste Bin Level</h3>
                    <p style={{ fontSize: '30px', color: waste.reading_value > 80 ? 'red' : 'black' }}>
                        {waste.reading_value}% Full
                    </p>
                </div>
                <div style={{ border: '2px solid blue', padding: '20px', borderRadius: '10px' }}>
                    <h3>Hospital Occupancy</h3>
                    <p style={{ fontSize: '30px' }}>{health.reading_value} Beds</p>
                </div>
            </div>
        </div>
    );
};

export default PublicSafety;
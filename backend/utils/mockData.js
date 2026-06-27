/**
 * Helper to generate mock data if the database is not available
 */

const getMockReading = (sensorId, defaultUnit = "") => {
    const mockValues = {
        1: { value: Math.floor(Math.random() * (60 - 30)) + 30, unit: "mph" }, // Traffic
        2: { value: Math.floor(Math.random() * (80 - 50)) + 50, unit: "kW" },  // Energy
        3: { value: Math.floor(Math.random() * (90 - 70)) + 70, unit: "%" },   // Water
        4: { value: Math.floor(Math.random() * (50 - 10)) + 10, unit: "%" },   // Waste
        5: { value: Math.floor(Math.random() * (40 - 10)) + 10, unit: "beds" }, // Healthcare
        6: { value: 0, unit: "alert" }                                        // Emergency
    };

    return mockValues[sensorId] || { value: 0, unit: defaultUnit };
};

module.exports = { getMockReading };

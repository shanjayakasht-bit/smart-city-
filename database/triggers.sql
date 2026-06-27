DELIMITER //

CREATE TRIGGER check_emergency_levels
AFTER INSERT ON sensor_data
FOR EACH ROW
BEGIN
    -- If Waste Level (Sensor 4) is > 95, insert an Emergency Alert (Sensor 6)
    IF NEW.sensor_id = 4 AND NEW.reading_value > 95 THEN
        INSERT INTO sensor_data (sensor_id, reading_value, unit) 
        VALUES (6, 1, 'BIN_FULL_ALERT');
    END IF;
END //

DELIMITER ;
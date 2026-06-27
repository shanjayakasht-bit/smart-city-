"""Traffic Simulation — Sensor ID 1 (mph)"""
import random
import time
import json
import urllib.request
import urllib.error
from config import INGEST_ENDPOINT, HEADERS

def send_reading(speed):
    payload = json.dumps({
        "sensor_id":     1,
        "reading_value": speed,
        "description":   f"Traffic speed reading: {speed} mph"
    }).encode("utf-8")

    req = urllib.request.Request(INGEST_ENDPOINT, data=payload, headers=HEADERS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            print(f"📡 Traffic: {speed} mph → {response.status}")
    except urllib.error.HTTPError as e:
        print(f"❌ HTTP Error {e.code}: {e.reason}")
    except urllib.error.URLError as e:
        print(f"❌ Connection Error: {e.reason}")

if __name__ == "__main__":
    print("🚦 Traffic Simulation started. Press Ctrl+C to stop.")
    while True:
        speed = random.randint(10, 70)
        send_reading(speed)
        time.sleep(3)

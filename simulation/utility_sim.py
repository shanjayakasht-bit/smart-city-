"""Energy/Utility Simulation — Sensor ID 2 (kW)"""
import random
import time
import json
import urllib.request
import urllib.error
from config import INGEST_ENDPOINT, HEADERS

def send_reading(energy_val):
    payload = json.dumps({
        "sensor_id":     2,
        "reading_value": energy_val,
        "description":   f"Grid load reading: {energy_val} kW"
    }).encode("utf-8")

    req = urllib.request.Request(INGEST_ENDPOINT, data=payload, headers=HEADERS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            print(f"⚡ Energy: {energy_val} kW → {response.status}")
    except urllib.error.HTTPError as e:
        print(f"❌ HTTP Error {e.code}: {e.reason}")
    except urllib.error.URLError as e:
        print(f"❌ Connection Error: {e.reason}")

if __name__ == "__main__":
    print("⚡ Energy Grid Simulation started. Press Ctrl+C to stop.")
    while True:
        energy_val = random.randint(200, 500)
        send_reading(energy_val)
        time.sleep(5)

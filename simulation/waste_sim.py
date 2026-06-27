"""Waste Management Simulation — Sensor ID 4 (%)"""
import random
import time
import json
import urllib.request
import urllib.error
from config import INGEST_ENDPOINT, HEADERS

def send_reading(fill_level):
    payload = json.dumps({
        "sensor_id":     4,
        "reading_value": fill_level,
        "description":   f"Waste bin fill level: {fill_level}%"
    }).encode("utf-8")

    req = urllib.request.Request(INGEST_ENDPOINT, data=payload, headers=HEADERS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            print(f"🗑️  Waste: {fill_level}% → {response.status}")
    except urllib.error.HTTPError as e:
        print(f"❌ HTTP Error {e.code}: {e.reason}")
    except urllib.error.URLError as e:
        print(f"❌ Connection Error: {e.reason}")

if __name__ == "__main__":
    print("🗑️  Waste Simulation started. Press Ctrl+C to stop.")
    while True:
        fill_level = random.randint(5, 98)
        send_reading(fill_level)
        time.sleep(10)

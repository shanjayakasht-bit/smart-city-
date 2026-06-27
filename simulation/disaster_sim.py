"""Disaster/Emergency Simulation — Sensor ID 6 (ALERT)"""
import time
import json
import urllib.request
import urllib.error
from config import INGEST_ENDPOINT, HEADERS

def send_alert(status=1, description="Fire detected in Sector 1 — Evacuation protocol active"):
    payload = json.dumps({
        "sensor_id":     6,
        "reading_value": status,
        "description":   description
    }).encode("utf-8")

    req = urllib.request.Request(INGEST_ENDPOINT, data=payload, headers=HEADERS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            print(f"🚨 Emergency ({status}): {description} → {response.status}")
    except urllib.error.HTTPError as e:
        print(f"❌ HTTP Error {e.code}: {e.reason}")
    except urllib.error.URLError as e:
        print(f"❌ Connection Error: {e.reason}")

if __name__ == "__main__":
    print("🔥 Disaster Simulation started. Press Ctrl+C to stop.")
    while True:
        send_alert(1, "CRITICAL: Fire detected in Sector 1 — Evacuation protocol active")
        time.sleep(10)

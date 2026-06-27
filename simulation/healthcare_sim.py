"""Healthcare Simulation — Sensor ID 5 (beds)"""
import random
import time
import json
import urllib.request
import urllib.error
from config import INGEST_ENDPOINT, HEADERS

def send_reading(beds):
    payload = json.dumps({
        "sensor_id":     5,
        "reading_value": beds,
        "description":   f"Hospital beds available: {beds}"
    }).encode("utf-8")

    req = urllib.request.Request(INGEST_ENDPOINT, data=payload, headers=HEADERS, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            print(f"🏥 Healthcare: {beds} beds → {response.status}")
    except urllib.error.HTTPError as e:
        print(f"❌ HTTP Error {e.code}: {e.reason}")
    except urllib.error.URLError as e:
        print(f"❌ Connection Error: {e.reason}")

if __name__ == "__main__":
    print("🏥 Healthcare Simulation started. Press Ctrl+C to stop.")
    while True:
        beds = random.randint(5, 150)
        send_reading(beds)
        time.sleep(7)

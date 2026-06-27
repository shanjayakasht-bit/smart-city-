"""Shared configuration for all simulation scripts."""

BACKEND_URL    = "http://localhost:5000"
INGEST_ENDPOINT = f"{BACKEND_URL}/api/v1/sensors/ingest"
SIMULATION_API_KEY = "sim-dev-key-change-in-production"  # must match backend .env

HEADERS = {
    "Content-Type":    "application/json",
    "X-Simulation-Key": SIMULATION_API_KEY,
}

import React, { useState } from "react";
import "./style.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Drizzle: light",
    53: "Drizzle: moderate",
    55: "Drizzle: dense",
    56: "Freezing drizzle: light",
    57: "Freezing drizzle: dense",
    61: "Rain: slight",
    63: "Rain: moderate",
    65: "Rain: heavy",
    66: "Freezing rain: light",
    67: "Freezing rain: heavy",
    71: "Snow fall: slight",
    73: "Snow fall: moderate",
    75: "Snow fall: heavy",
    77: "Snow grains",
    80: "Rain showers: slight",
    81: "Rain showers: moderate",
    82: "Rain showers: violent",
    85: "Snow showers slight",
    86: "Snow showers heavy",
    95: "Thunderstorm: slight or moderate",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

 const fetchWeather = async () => {
  if (!city.trim()) {
    setError("Please enter a city name.");
    setWeather(null);
    return;
  }

  setLoading(true);
  setError("");
  setWeather(null);

  try {
    
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        city
      )}&count=1`
    );
    const geoData = await geoRes.json();
 
    if (!geoData.results || geoData.results.length === 0) {
      setError("City not found. Try another name!");
      setLoading(false);
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

  
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`
    );
    const weatherData = await weatherRes.json();

    if (!weatherData.current_weather) {
      setError("Weather data not available for this location.");
      setLoading(false);
      return;
    }

    setWeather({
      name,
      country,
      temperature: weatherData.current_weather.temperature,
      windspeed: weatherData.current_weather.windspeed,
      winddir: weatherData.current_weather.winddirection,
      code: weatherData.current_weather.weathercode,
      time: weatherData.current_weather.time,
    });
  } catch (err) {
    console.error(err);
    setError("Network or API error. Please try again.");
  } finally {
    setLoading(false);
  }
};


  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="app">
      <h1>🌤 Weather Now</h1>

      <div className="controls">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchWeather()}
        />
        <button onClick={fetchWeather} disabled={loading}>
          {loading ? "Loading..." : "Search"}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {weather && (
        <div className="card">
          <div className="temp">{weather.temperature}°C</div>
          <div className="details">
            <div>
              <strong>
                {weather.name}
                {weather.country ? `, ${weather.country}` : ""}
              </strong>
            </div>
            <div>{weatherCodes[weather.code] || "Unknown"}</div>
            <div>
              Wind: {weather.windspeed} km/h ({weather.winddir}°)
            </div>
            <div>Updated: {formatTime(weather.time)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

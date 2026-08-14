import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import Globe from "./Globe";
import { describeWeatherCode } from "./weatherCodes";

// 4개의 고정 도시 + 현재위치
const CITIES = [
  { id: "seoul", name: "서울", lat: 37.5665, lon: 126.978 },
  { id: "tokyo", name: "도쿄", lat: 35.6895, lon: 139.6917 },
  { id: "newyork", name: "뉴욕", lat: 40.7128, lon: -74.006 },
  { id: "london", name: "런던", lat: 51.5074, lon: -0.1278 },
];

const CURRENT_LOCATION_ID = "current";

async function fetchCurrentWeather(lat, lon) {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`
  );
  if (!res.ok) throw new Error("날씨 정보를 가져오지 못했습니다.");
  const data = await res.json();
  if (!data.current) throw new Error("날씨 데이터가 없습니다.");
  return {
    tempC: data.current.temperature_2m,
    weatherCode: data.current.weather_code,
  };
}

async function reverseGeocodeCityName(lat, lon) {
  const res = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ko`
  );
  if (!res.ok) return "현재 위치";
  const data = await res.json();
  return data.city || data.locality || data.principalSubdivision || "현재 위치";
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("이 브라우저는 위치 정보를 지원하지 않습니다."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
    });
  });
}

function App() {
  const [selectedId, setSelectedId] = useState(CITIES[0].id);
  const [selectedLocation, setSelectedLocation] = useState(CITIES[0]);
  const [weather, setWeather] = useState(null); // { city, tempC, weatherCode }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);

  const loadLocationWeather = useCallback(async (location) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const { tempC, weatherCode } = await fetchCurrentWeather(location.lat, location.lon);
      if (requestId !== requestIdRef.current) return;
      setWeather({ city: location.name, tempC, weatherCode });
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err.message || "날씨 정보를 가져오지 못했습니다.");
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  const loadCurrentLocationWeather = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const position = await getCurrentPosition();
      const { latitude, longitude } = position.coords;
      const [{ tempC, weatherCode }, cityName] = await Promise.all([
        fetchCurrentWeather(latitude, longitude),
        reverseGeocodeCityName(latitude, longitude),
      ]);
      if (requestId !== requestIdRef.current) return;
      setSelectedLocation({
        id: CURRENT_LOCATION_ID,
        name: cityName,
        lat: latitude,
        lon: longitude,
      });
      setSelectedId(CURRENT_LOCATION_ID);
      setWeather({ city: cityName, tempC, weatherCode });
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(
          err.code === 1
            ? "위치 정보 접근이 거부되었습니다. 브라우저 설정에서 허용해주세요."
            : err.message || "현재 위치 날씨를 가져오지 못했습니다."
        );
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLocationWeather(CITIES[0]);
  }, [loadLocationWeather]);

  const handleSelectCurrentLocation = () => {
    loadCurrentLocationWeather();
  };

  const handleSelectCity = (city) => {
    setSelectedId(city.id);
    setSelectedLocation(city);
    loadLocationWeather(city);
  };

  const handleSelectGlobeLocation = async ({ lat, lon }) => {
    const location = { id: "map", name: "선택한 위치", lat, lon };
    setSelectedId(location.id);
    setSelectedLocation(location);
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const [{ tempC, weatherCode }, cityName] = await Promise.all([
        fetchCurrentWeather(lat, lon),
        reverseGeocodeCityName(lat, lon),
      ]);
      if (requestId !== requestIdRef.current) return;
      setSelectedLocation({ ...location, name: cityName });
      setWeather({ city: cityName, tempC, weatherCode });
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(err.message || "선택한 위치의 날씨를 가져오지 못했습니다.");
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  };

  const tempF = weather ? (weather.tempC * 9) / 5 + 32 : null;
  const { text: conditionText, icon: conditionIcon } = weather
    ? describeWeatherCode(weather.weatherCode)
    : { text: "", icon: "" };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">LIVE WEATHER MAP</p>
          <h1 className="title">어디의 날씨가 궁금하세요?</h1>
        </div>
        <button
          className="location-btn"
          onClick={handleSelectCurrentLocation}
        >
          <span>⌖</span> 내 위치
        </button>
      </header>

      <main className="dashboard">
        <section className="globe-panel">
          <Globe
            markers={CITIES}
            selectedLocation={selectedLocation}
            onSelectLocation={handleSelectGlobeLocation}
          />
          <div className="city-shortcuts">
            <span>주요 도시</span>
            {CITIES.map((city) => (
              <button
                key={city.id}
                className={`city-btn ${selectedId === city.id ? "active" : ""}`}
                onClick={() => handleSelectCity(city)}
              >
                {city.name}
              </button>
            ))}
          </div>
        </section>

        <section className="weather-card">
          <div className="card-label">CURRENT CONDITIONS</div>
        {loading && (
          <div className="spinner-wrap">
            <div className="spinner" />
            <p>날씨 정보를 불러오는 중...</p>
          </div>
        )}

        {!loading && error && <p className="error">{error}</p>}

        {!loading && !error && weather && (
          <>
            <p className="city-name">{weather.city}</p>
            <p className="condition">
              <span className="condition-icon">{conditionIcon}</span>
              {conditionText}
            </p>
            <div className="temps">
              <span>{weather.tempC.toFixed(1)}°C</span>
              <span className="divider">/</span>
              <span>{tempF.toFixed(1)}°F</span>
            </div>
          </>
        )}
        </section>
      </main>

      <footer className="footer-note">지구본에서 위치를 선택하면 현재 날씨를 확인할 수 있습니다</footer>
    </div>
  );
}

export default App;

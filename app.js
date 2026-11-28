const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const WIKI_URL = "https://en.wikipedia.org/w/api.php";
const UNIT_KEY = "wander-cast-unit";
const CITY_KEY = "wander-cast-city";
const RECENT_KEY = "wander-cast-recent";

const DEFAULT_CITY = {
  id: 2988507,
  name: "Paris",
  admin1: "Île-de-France",
  country: "France",
  countryCode: "FR",
  latitude: 48.8566,
  longitude: 2.3522,
  timezone: "Europe/Paris",
};

const POPULAR_CITIES = [
  { id: 1850147, name: "Tokyo", admin1: "Tokyo", country: "Japan", countryCode: "JP", latitude: 35.6895, longitude: 139.6917, timezone: "Asia/Tokyo" },
  { id: 5128581, name: "New York", admin1: "New York", country: "United States", countryCode: "US", latitude: 40.7143, longitude: -74.006, timezone: "America/New_York" },
  { id: 2643743, name: "London", admin1: "England", country: "United Kingdom", countryCode: "GB", latitude: 51.5085, longitude: -0.1257, timezone: "Europe/London" },
  { id: 2267057, name: "Lisbon", admin1: "Lisbon", country: "Portugal", countryCode: "PT", latitude: 38.7167, longitude: -9.1333, timezone: "Europe/Lisbon" },
  { id: 3413829, name: "Reykjavík", admin1: "Capital Region", country: "Iceland", countryCode: "IS", latitude: 64.1355, longitude: -21.8954, timezone: "Atlantic/Reykjavik" },
  { id: 3369157, name: "Cape Town", admin1: "Western Cape", country: "South Africa", countryCode: "ZA", latitude: -33.9258, longitude: 18.4232, timezone: "Africa/Johannesburg" },
];

const WEATHER_CODES = {
  0: { label: "Clear sky", kind: "clear" },
  1: { label: "Mainly clear", kind: "clear" },
  2: { label: "Partly cloudy", kind: "partly" },
  3: { label: "Overcast", kind: "cloudy" },
  45: { label: "Fog", kind: "fog" },
  48: { label: "Freezing fog", kind: "fog" },
  51: { label: "Light drizzle", kind: "drizzle" },
  53: { label: "Moderate drizzle", kind: "drizzle" },
  55: { label: "Dense drizzle", kind: "drizzle" },
  56: { label: "Freezing drizzle", kind: "drizzle" },
  57: { label: "Dense freezing drizzle", kind: "drizzle" },
  61: { label: "Light rain", kind: "rain" },
  63: { label: "Rain", kind: "rain" },
  65: { label: "Heavy rain", kind: "rain" },
  66: { label: "Freezing rain", kind: "rain" },
  67: { label: "Heavy freezing rain", kind: "rain" },
  71: { label: "Light snow", kind: "snow" },
  73: { label: "Snow", kind: "snow" },
  75: { label: "Heavy snow", kind: "snow" },
  77: { label: "Snow grains", kind: "snow" },
  80: { label: "Light showers", kind: "rain" },
  81: { label: "Rain showers", kind: "rain" },
  82: { label: "Violent showers", kind: "rain" },
  85: { label: "Snow showers", kind: "snow" },
  86: { label: "Heavy snow showers", kind: "snow" },
  95: { label: "Thunderstorm", kind: "storm" },
  96: { label: "Thunderstorm with hail", kind: "storm" },
  99: { label: "Severe thunderstorm", kind: "storm" },
};

const ICONS = {
  clear: { day: "sun", night: "moon" },
  partly: { day: "cloud-sun", night: "cloud-moon" },
  cloudy: { day: "cloud", night: "cloud" },
  fog: { day: "fog", night: "fog" },
  drizzle: { day: "rain", night: "rain" },
  rain: { day: "rain", night: "rain" },
  snow: { day: "snow", night: "snow" },
  storm: { day: "storm", night: "storm" },
};

const MAJOR_LANDMARK = /(museum|cathedral|basilica|palace|castle|tower|monument|memorial|landmark|arch|amphitheatre|arena|citadel|fort|abbey|mosque|temple|shrine|pyramid|gallery|observatory|skyscraper)/i;
const MINOR_LANDMARK = /(park|garden|square|market|hall|bridge|church|chapel|theatre|theater|opera|library|fountain|statue|stadium|zoo|aquarium|beach|island|mountain|lake|waterfall|canal|promenade|quarter|district|neighborhood|street|avenue|boulevard|crossing|historic)/i;
const EXCLUDE_TITLE = /(timeline|list of|history of|commune|siege|battle|arrondissement|\bstation\b|film festival|film archive|university|college|school|hospital|prison|company|bank|election|olympics|airport|cemetery|diocese|disambiguation|federation|association|institute|headquarters|\battack|\bbombing|\bcinema\b|nightclub|department store|port of|archive|\bfire\b|\bdisaster\b|\bearthquake\b|\briot\b|\bprotest\b|\bmurder\b|\bkilling\b|\bshooting\b|\bscandal\b|\bpandemic\b|\bcovid\b|\bwar\b|greater .* area|metropolitan area)/i;

const $ = (id) => document.getElementById(id);

const els = {
  body: document.body,
  header: $("siteHeader"),
  search: $("search"),
  form: $("searchForm"),
  input: $("cityInput"),
  clear: $("clearSearch"),
  suggestions: $("suggestions"),
  notice: $("notice"),
  noticeText: $("noticeText"),
  noticeRetry: $("noticeRetry"),
  cityName: $("cityName"),
  cityCountry: $("cityCountry"),
  localTime: $("localTime"),
  localDate: $("localDate"),
  localZone: $("localZone"),
  currentTemp: $("currentTemp"),
  currentIcon: $("currentIcon"),
  currentCondition: $("currentCondition"),
  currentFeels: $("currentFeels"),
  statHumidity: $("statHumidity"),
  statWind: $("statWind"),
  statSunrise: $("statSunrise"),
  statSunset: $("statSunset"),
  routeCity: $("routeCity"),
  routeHint: $("routeHint"),
  hourly: $("hourly"),
  daily: $("daily"),
  dailyNote: $("dailyNote"),
  places: $("places"),
  placesNote: $("placesNote"),
  stars: $("stars"),
  weatherFx: $("weatherFx"),
  unitButtons: [...document.querySelectorAll(".unit-toggle__btn")],
};

const state = {
  unit: readStore(UNIT_KEY) === "f" ? "f" : "c",
  city: null,
  weather: null,
  places: [],
  recent: Array.isArray(readStore(RECENT_KEY, [])) ? readStore(RECENT_KEY, []) : [],
  suggestions: [],
  activeIndex: -1,
  lastQuery: "",
  clockTimer: null,
  geocodeController: null,
  weatherController: null,
  placesController: null,
  weatherFxGroup: "",
};

function readStore(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

function icon(name, className = "") {
  return `<svg class="icon ${className}" aria-hidden="true" focusable="false"><use href="#icon-${name}"></use></svg>`;
}

function weatherFor(code) {
  return WEATHER_CODES[code] || { label: "Cloudy", kind: "cloudy" };
}

function iconFor(code, isDay) {
  const kind = weatherFor(code).kind;
  const name = ICONS[kind]?.[isDay ? "day" : "night"] || "cloud";
  return icon(name);
}

function weatherGroup(code) {
  const kind = weatherFor(code).kind;
  return kind === "drizzle" ? "rain" : kind;
}

function normalizeCity(raw) {
  return {
    id: raw.id ?? `${raw.latitude},${raw.longitude}`,
    name: raw.name || "Unknown",
    admin1: raw.admin1 || "",
    country: raw.country || "",
    countryCode: raw.country_code || raw.countryCode || "",
    latitude: Number(raw.latitude),
    longitude: Number(raw.longitude),
    timezone: raw.timezone || "UTC",
  };
}

function isSameCity(a, b) {
  return Boolean(a && b && String(a.id) === String(b.id));
}

function cityMeta(city) {
  return [city.admin1, city.country].filter(Boolean).join(", ");
}

function coordLabel(city) {
  const lat = `${Math.abs(city.latitude).toFixed(2)}° ${city.latitude >= 0 ? "N" : "S"}`;
  const lon = `${Math.abs(city.longitude).toFixed(2)}° ${city.longitude >= 0 ? "E" : "W"}`;
  return `${lat} · ${lon}`;
}

function saveRecent(city) {
  const entry = normalizeCity(city);
  state.recent = [
    entry,
    ...state.recent.filter((item) => String(item.id) !== String(entry.id)),
  ].slice(0, 5);
  writeStore(RECENT_KEY, state.recent);
}

function updateUrl(city) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("city", city.name);
    window.history.replaceState({}, "", url);
  } catch {}
}

function queryCityName() {
  try {
    return new URLSearchParams(window.location.search).get("city")?.trim() || "";
  } catch {
    return "";
  }
}

function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

async function getJson(url, signal, attempts = 3) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, { signal });
      if (response.ok) return response.json();
      lastError = new Error(`Request failed with status ${response.status}`);
      if (response.status !== 429 && response.status < 500) throw lastError;
    } catch (error) {
      if (error.name === "AbortError" || attempt === attempts - 1) throw error;
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
  }
  throw lastError;
}

function startClock(city) {
  if (state.clockTimer) clearInterval(state.clockTimer);

  const timezone = city.timezone || "UTC";
  let timeFormatter;
  let dateFormatter;
  let zoneFormatter;

  try {
    timeFormatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    dateFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    zoneFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "short",
    });
  } catch {
    timeFormatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    dateFormatter = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    zoneFormatter = null;
  }

  const zoneLabel = timezone.replace(/_/g, " ");
  const tick = () => {
    const now = new Date();
    els.localTime.textContent = timeFormatter.format(now);
    els.localDate.textContent = dateFormatter.format(now);
    const shortZone = zoneFormatter
      ?.formatToParts(now)
      .find((part) => part.type === "timeZoneName")?.value;
    els.localZone.textContent = shortZone ? `${shortZone} · ${zoneLabel}` : zoneLabel;
    els.localZone.title = `Local time in ${city.name} (${timezone})`;
  };

  tick();
  state.clockTimer = setInterval(tick, 1000);
}

function tempValue(celsius) {
  if (!Number.isFinite(celsius)) return null;
  return Math.round(state.unit === "f" ? (celsius * 9) / 5 + 32 : celsius);
}

function formatTemp(celsius) {
  const value = tempValue(celsius);
  return value === null ? "—" : `${value}°`;
}

function windLabel(kmh) {
  if (!Number.isFinite(kmh)) return "—";
  return state.unit === "f" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;
}

function formatClock(iso) {
  if (!iso || typeof iso !== "string") return "—";
  const time = iso.split("T")[1] || "";
  const [hour = "0", minute = "00"] = time.split(":");
  return `${hour.padStart(2, "0")}:${minute}`;
}

function hourLabel(iso) {
  const hour = Number(iso.slice(11, 13));
  return `${String(hour).padStart(2, "0")}:00`;
}

function dayLabel(dateString, index) {
  if (index === 0) return "Today";
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function formatDistance(meters) {
  if (!Number.isFinite(meters)) return "";
  const distance = Math.max(meters, 25);
  if (distance < 1000) return `${Math.round(distance / 10) * 10} m`;
  return `${(distance / 1000).toFixed(distance < 10000 ? 1 : 0)} km`;
}

function countUp(element, target) {
  if (target === null || !Number.isFinite(target)) {
    element.textContent = "--";
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = String(target);
    element.dataset.value = String(target);
    return;
  }

  const start = Number(element.dataset.value || 0);
  const duration = 650;
  const startTime = performance.now();
  cancelAnimationFrame(element._raf);

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(start + (target - start) * eased);
    element.textContent = String(value);
    if (progress < 1) {
      element._raf = requestAnimationFrame(step);
    } else {
      element.dataset.value = String(target);
    }
  };

  element._raf = requestAnimationFrame(step);
}

function weatherUrl(city) {
  const url = new URL(WEATHER_URL);
  url.searchParams.set("latitude", city.latitude);
  url.searchParams.set("longitude", city.longitude);
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m");
  url.searchParams.set("hourly", "temperature_2m,weather_code,precipitation_probability,is_day");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("wind_speed_unit", "kmh");
  return url.toString();
}

function renderCurrent(data, city, animate) {
  const current = data.current;
  const isDay = current.is_day === 1;

  els.currentCondition.textContent = weatherFor(current.weather_code).label;
  els.currentFeels.textContent = `Feels like ${formatTemp(current.apparent_temperature)}`;
  els.statHumidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  els.statWind.textContent = windLabel(current.wind_speed_10m);
  els.statSunrise.textContent = formatClock(data.daily?.sunrise?.[0]);
  els.statSunset.textContent = formatClock(data.daily?.sunset?.[0]);
  els.currentIcon.innerHTML = iconFor(current.weather_code, isDay);

  const value = tempValue(current.temperature_2m);
  if (animate) {
    countUp(els.currentTemp, value);
  } else {
    els.currentTemp.textContent = value === null ? "--" : String(value);
    els.currentTemp.dataset.value = String(value ?? 0);
  }

  els.routeCity.textContent = city.name;
  els.routeHint.textContent = coordLabel(city);
}

function renderHourly(data) {
  const hourly = data.hourly;
  const current = data.current;

  if (!hourly?.time?.length) {
    els.hourly.innerHTML = `<div class="empty-state">${icon("cloud")}<p>Hourly data is not available for this city.</p></div>`;
    return;
  }

  const nowKey = current.time.slice(0, 13);
  let start = hourly.time.findIndex((time) => time.slice(0, 13) === nowKey);
  if (start < 0) start = 0;

  const count = Math.min(24, hourly.time.length - start);
  const items = [];

  for (let offset = 0; offset < count; offset += 1) {
    const index = start + offset;
    const code = hourly.weather_code[index];
    const isDay = hourly.is_day?.[index] === 1;
    const temperature = formatTemp(hourly.temperature_2m[index]);
    const precip = hourly.precipitation_probability?.[index];
    const label = offset === 0 ? "Now" : hourLabel(hourly.time[index]);
    const condition = weatherFor(code).label;
    const rain = Number.isFinite(precip) && precip > 0
      ? `<span class="hour__rain">${icon("humidity")}${Math.round(precip)}%</span>`
      : `<span class="hour__rain" aria-hidden="true"></span>`;

    items.push(`
      <div class="hour${offset === 0 ? " hour--now" : ""}" role="listitem" aria-label="${escapeHtml(`${label}, ${condition}, ${temperature}`)}">
        <span class="hour__time">${escapeHtml(label)}</span>
        <span class="hour__icon" aria-hidden="true">${iconFor(code, isDay)}</span>
        <span class="hour__temp">${escapeHtml(temperature)}</span>
        ${rain}
      </div>
    `);
  }

  els.hourly.innerHTML = items.join("");
}

function renderDaily(data) {
  const daily = data.daily;

  if (!daily?.time?.length) {
    els.daily.innerHTML = `<div class="empty-state">${icon("cloud")}<p>Daily data is not available for this city.</p></div>`;
    return;
  }

  const lows = daily.temperature_2m_min.filter((value) => Number.isFinite(value));
  const highs = daily.temperature_2m_max.filter((value) => Number.isFinite(value));
  const weekMin = lows.length ? Math.min(...lows) : 0;
  const weekMax = highs.length ? Math.max(...highs) : 1;
  const span = Math.max(weekMax - weekMin, 1);

  const rows = daily.time.map((date, index) => {
    const code = daily.weather_code[index];
    const min = daily.temperature_2m_min[index];
    const max = daily.temperature_2m_max[index];
    const precip = daily.precipitation_probability_max?.[index];
    const left = Math.max(0, Math.min(100, ((min - weekMin) / span) * 100));
    const width = Math.max(8, Math.min(100 - left, ((max - min) / span) * 100));
    const label = dayLabel(date, index);
    const rain = Number.isFinite(precip) && precip > 0
      ? `${icon("humidity")}${Math.round(precip)}%`
      : "";

    return `
      <div class="day" role="listitem" aria-label="${escapeHtml(`${label}, ${weatherFor(code).label}, low ${formatTemp(min)}, high ${formatTemp(max)}`)}">
        <span class="day__name">${escapeHtml(label)}</span>
        <span class="day__icon" aria-hidden="true">${iconFor(code, true)}</span>
        <span class="day__rain">${rain}</span>
        <span class="day__range">
          <span class="day__min">${escapeHtml(formatTemp(min))}</span>
          <span class="day__bar"><span class="day__fill" style="left:${left}%;width:${width}%"></span></span>
          <span class="day__max">${escapeHtml(formatTemp(max))}</span>
        </span>
      </div>
    `;
  });

  els.daily.innerHTML = rows.join("");
  els.dailyNote.textContent = `Sunrise ${formatClock(daily.sunrise?.[0])} · Sunset ${formatClock(daily.sunset?.[0])}`;
}

function applyTheme(data) {
  const isDay = data.current.is_day === 1;
  const group = weatherGroup(data.current.weather_code);

  els.body.dataset.theme = isDay ? "day" : "night";
  els.body.dataset.weather = group;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", isDay ? "#eef6ff" : "#070d18");

  setWeatherFx(group);
}

function setWeatherFx(group) {
  if (state.weatherFxGroup === group) return;
  state.weatherFxGroup = group;
  els.weatherFx.innerHTML = "";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  if (group === "rain" || group === "storm") {
    createRain(group === "storm" ? 55 : 34);
  } else if (group === "snow") {
    createSnow(34);
  } else if (group === "fog") {
    createFog(3);
  }
}

function createRain(count) {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < count; index += 1) {
    const drop = document.createElement("span");
    drop.className = "fx-drop";
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.height = `${40 + Math.random() * 46}px`;
    drop.style.opacity = `${0.25 + Math.random() * 0.4}`;
    drop.style.animationDuration = `${0.9 + Math.random() * 0.8}s`;
    drop.style.animationDelay = `${-Math.random() * 2}s`;
    fragment.appendChild(drop);
  }
  els.weatherFx.appendChild(fragment);
}

function createSnow(count) {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < count; index += 1) {
    const flake = document.createElement("span");
    const size = 3 + Math.random() * 4;
    flake.className = "fx-flake";
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = `${0.35 + Math.random() * 0.45}`;
    flake.style.animationDuration = `${7 + Math.random() * 7}s`;
    flake.style.animationDelay = `${-Math.random() * 8}s`;
    fragment.appendChild(flake);
  }
  els.weatherFx.appendChild(fragment);
}

function createFog(count) {
  for (let index = 0; index < count; index += 1) {
    const fog = document.createElement("span");
    fog.className = "fx-fog";
    fog.style.top = `${18 + index * 22}%`;
    fog.style.opacity = `${0.55 - index * 0.1}`;
    fog.style.animationDelay = `${-index * 6}s`;
    els.weatherFx.appendChild(fog);
  }
}

function renderForecastError() {
  const message = "The forecast is unavailable right now.";
  els.currentCondition.textContent = "Forecast unavailable";
  els.currentFeels.textContent = "Try searching again in a moment";
  els.currentTemp.textContent = "--";
  els.currentTemp.dataset.value = "0";
  els.hourly.innerHTML = `<div class="empty-state">${icon("cloud")}<p>${message}</p></div>`;
  els.daily.innerHTML = `<div class="empty-state">${icon("cloud")}<p>${message}</p></div>`;
}

function showNotice(message, retry) {
  els.noticeText.textContent = message;
  els.notice.hidden = false;
  els.noticeRetry.onclick = () => {
    els.notice.hidden = true;
    if (typeof retry === "function") retry();
  };
}

function hideNotice() {
  els.notice.hidden = true;
}

function renderSkeletons() {
  els.hourly.setAttribute("aria-busy", "true");
  els.daily.setAttribute("aria-busy", "true");
  els.places.setAttribute("aria-busy", "true");
  els.hourly.innerHTML = Array.from({ length: 8 }, () => '<div class="hour hour--skeleton skeleton" aria-hidden="true"></div>').join("");
  els.daily.innerHTML = Array.from({ length: 7 }, () => `
    <div class="day" aria-hidden="true">
      <span class="skeleton" style="height:12px;border-radius:6px"></span>
      <span class="skeleton" style="width:24px;height:24px;border-radius:50%"></span>
      <span class="skeleton" style="height:10px;border-radius:6px"></span>
      <span class="skeleton" style="height:6px;border-radius:99px"></span>
    </div>
  `).join("");
  els.places.innerHTML = Array.from({ length: 6 }, () => '<div class="place place--skeleton skeleton" aria-hidden="true"></div>').join("");
  els.currentTemp.textContent = "--";
  els.currentCondition.textContent = "Reading the sky…";
  els.currentFeels.textContent = "—";
  els.statHumidity.textContent = "—";
  els.statWind.textContent = "—";
  els.statSunrise.textContent = "—";
  els.statSunset.textContent = "—";
  els.currentIcon.innerHTML = icon("cloud-sun");
}

async function loadWeather(city, animate) {
  state.weatherController?.abort();
  const controller = new AbortController();
  state.weatherController = controller;

  try {
    const data = await getJson(weatherUrl(city), controller.signal);
    if (!isSameCity(state.city, city)) return;

    state.weather = data;
    renderCurrent(data, city, animate);
    renderHourly(data);
    renderDaily(data);
    applyTheme(data);
    els.hourly.setAttribute("aria-busy", "false");
    els.daily.setAttribute("aria-busy", "false");
    hideNotice();
  } catch (error) {
    if (error.name === "AbortError" || !isSameCity(state.city, city)) return;
    renderForecastError();
    els.hourly.setAttribute("aria-busy", "false");
    els.daily.setAttribute("aria-busy", "false");
    showNotice(`We could not load the forecast for ${city.name}. Check your connection and try again.`, () => loadCity(city));
  }
}

async function geocode(query, signal) {
  const url = new URL(GEO_URL);
  url.searchParams.set("name", query);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const data = await getJson(url, signal);
  return (data.results || [])
    .map(normalizeCity)
    .filter((city) => Number.isFinite(city.latitude) && Number.isFinite(city.longitude));
}

function distanceMeters(lat1, lon1, lat2, lon2) {
  const toRadians = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371000;
  const deltaLat = toRadians(lat2 - lat1);
  const deltaLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(a)));
}

async function wikiGeosearch(center, cityName, radius, signal) {
  const url = new URL(WIKI_URL);
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "geosearch");
  url.searchParams.set("gscoord", `${center.latitude}|${center.longitude}`);
  url.searchParams.set("gsradius", String(radius));
  url.searchParams.set("gslimit", "500");
  url.searchParams.set("gsnamespace", "0");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const data = await getJson(url, signal);
  const results = data?.query?.geosearch || [];
  const seen = new Set();

  return results
    .filter((item) => {
      const title = item.title || "";
      if (!title || seen.has(title)) return false;
      if (title.toLowerCase() === cityName.toLowerCase()) return false;
      if (EXCLUDE_TITLE.test(title)) return false;
      seen.add(title);
      return true;
    })
    .map((item) => ({
      title: item.title,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      distance: 0,
    }));
}

async function wikiGeosearchMany(city, radius, signal, thorough = false) {
  const latitude = Number(city.latitude);
  const longitude = Number(city.longitude);
  const latOffset = 0.03;
  const lonOffset = latOffset / Math.max(0.25, Math.cos((latitude * Math.PI) / 180));
  const centers = thorough
    ? [
        { latitude, longitude },
        { latitude: latitude + latOffset, longitude },
        { latitude: latitude - latOffset, longitude },
        { latitude, longitude: longitude + lonOffset },
        { latitude, longitude: longitude - lonOffset },
      ]
    : [{ latitude, longitude }];

  const batches = await Promise.allSettled(
    centers.map((center) => wikiGeosearch(center, city.name, radius, signal))
  );
  const merged = new Map();

  for (const result of batches) {
    if (result.status !== "fulfilled") continue;
    for (const candidate of result.value) {
      if (!merged.has(candidate.title)) merged.set(candidate.title, candidate);
    }
  }

  return [...merged.values()].map((candidate) => ({
    ...candidate,
    distance: distanceMeters(latitude, longitude, candidate.latitude, candidate.longitude),
  }));
}

async function wikiSearch(city, signal) {
  const url = new URL(WIKI_URL);
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", `${city.name} tourist attractions landmarks`);
  url.searchParams.set("srlimit", "30");
  url.searchParams.set("srnamespace", "0");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  try {
    const data = await getJson(url, signal);
    const cityName = city.name.toLowerCase();
    return (data?.query?.search || [])
      .map((item) => item.title)
      .filter(
        (title) =>
          title &&
          title.toLowerCase() !== cityName &&
          !title.toLowerCase().endsWith(`, ${cityName}`) &&
          !EXCLUDE_TITLE.test(title) &&
          !/^list of|^lists of|^outline of|^tourism in|^tourist attraction$/i.test(title)
      );
  } catch {
    return [];
  }
}

function selectCandidates(candidates, searchTitles) {
  const searchHits = new Set(searchTitles.map((title) => title.toLowerCase()));
  const marked = candidates.map((candidate) => ({
    ...candidate,
    searchHit: searchHits.has(candidate.title.toLowerCase()),
  }));
  const nearest = [...marked]
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 20);
  const notable = marked
    .filter((candidate) => MAJOR_LANDMARK.test(candidate.title) || MINOR_LANDMARK.test(candidate.title))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 20);
  const selected = new Map();
  [...marked.filter((candidate) => candidate.searchHit), ...nearest, ...notable].forEach((candidate) => {
    selected.set(candidate.title, candidate);
  });
  return [...selected.values()];
}

function cleanExtract(text) {
  let value = String(text || "").replace(/\s+/g, " ").trim();
  value = value.replace(/\s*\([^)]{0,80}\)/g, "");

  if (value.length > 210) {
    const cut = value.slice(0, 210);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    value = end > 90 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
  }

  return value.trim();
}

async function wikiDetails(candidates, city, signal) {
  const titles = candidates.map((candidate) => candidate.title);
  if (!titles.length) return [];

  const chunks = [];
  for (let index = 0; index < titles.length; index += 20) {
    chunks.push(titles.slice(index, index + 20));
  }

  const pages = [];
  for (const chunk of chunks) {
    const url = new URL(WIKI_URL);
    url.searchParams.set("action", "query");
    url.searchParams.set("titles", chunk.join("|"));
    url.searchParams.set("prop", "pageimages|extracts|coordinates");
    url.searchParams.set("exintro", "1");
    url.searchParams.set("explaintext", "1");
    url.searchParams.set("exlimit", "max");
    url.searchParams.set("colimit", "max");
    url.searchParams.set("pilimit", "max");
    url.searchParams.set("pithumbsize", "720");
    url.searchParams.set("redirects", "1");
    url.searchParams.set("format", "json");
    url.searchParams.set("formatversion", "2");
    url.searchParams.set("origin", "*");

    const data = await getJson(url, signal);
    pages.push(...(data?.query?.pages || []));
  }

  const byTitle = new Map(candidates.map((candidate) => [candidate.title.toLowerCase(), candidate]));

  return pages
    .map((page) => {
      const title = page.title;
      const extract = cleanExtract(page.extract || "");
      const thumbnail = page.thumbnail?.source || "";
      const candidate = byTitle.get(String(title).toLowerCase());
      const latitude = page.coordinates?.[0]?.lat ?? null;
      const longitude = page.coordinates?.[0]?.lon ?? null;

      if (!title || !thumbnail || extract.length < 45) return null;
      if (EXCLUDE_TITLE.test(title)) return null;
      if (/may refer to|can refer to/i.test(extract)) return null;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

      const distance = distanceMeters(Number(city.latitude), Number(city.longitude), latitude, longitude);
      if (distance > 25000) return null;

      return {
        title,
        extract,
        thumbnail,
        distance,
        searchHit: Boolean(candidate?.searchHit),
        latitude,
        longitude,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`,
      };
    })
    .filter(Boolean);
}

function rankPlaces(places) {
  const seen = new Set();
  return places
    .map((place) => {
      let score = 0;
      if (place.searchHit) score += 8;
      if (MAJOR_LANDMARK.test(place.title)) score += 7;
      else if (MINOR_LANDMARK.test(place.title)) score += 3;
      if (MAJOR_LANDMARK.test(place.extract) || MINOR_LANDMARK.test(place.extract)) score += 2;
      if (place.extract.length > 120) score += 1;
      score += Math.max(0, 1 - place.distance / 15000);
      return { ...place, score };
    })
    .sort((a, b) => b.score - a.score || a.distance - b.distance)
    .filter((place) => {
      const key = place.title
        .toLowerCase()
        .replace(/\s*\([^)]*\)/g, "")
        .replace(/\b(palace|museum|cathedral|basilica|tower|garden|park|square|bridge|castle|church|abbey|theatre|theater|opera|gallery|monument|memorial|arch|pyramid)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
}

async function fetchNearbyPlaces(city, signal) {
  const radii = [6000, 15000];
  const searchTitles = await wikiSearch(city, signal);
  let best = [];

  for (const radius of radii) {
    const geo = await wikiGeosearchMany(city, radius, signal, searchTitles.length < 5);
    if (!geo.length && !searchTitles.length) continue;

    const merged = new Map();
    searchTitles.forEach((title) => {
      merged.set(title, { title, latitude: null, longitude: null, distance: 0, searchHit: true });
    });
    geo.forEach((candidate) => merged.set(candidate.title, candidate));

    const detailed = await wikiDetails(selectCandidates([...merged.values()], searchTitles), city, signal);
    best = rankPlaces(detailed);
    if (best.length >= 6) break;
  }

  return best.slice(0, 8);
}

function renderPlaces(places, city) {
  if (!places.length) {
    renderPlacesEmpty(city);
    return;
  }

  els.placesNote.textContent = `Nearby highlights · ${places.length} places`;

  els.places.innerHTML = places.map((place) => {
    const distance = formatDistance(place.distance);
    const initial = escapeHtml(place.title.charAt(0).toUpperCase());
    const hasCoordinates = Number.isFinite(place.latitude) && Number.isFinite(place.longitude);
    const mapUrl = hasCoordinates
      ? `https://www.openstreetmap.org/?mlat=${place.latitude}&mlon=${place.longitude}#map=16/${place.latitude}/${place.longitude}`
      : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${place.title}, ${city.name}`)}`;

    return `
      <article class="place">
        <a class="place__media" href="${escapeHtml(place.url)}" target="_blank" rel="noopener">
          <img src="${escapeHtml(place.thumbnail)}" alt="${escapeHtml(place.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
          <span class="place__fallback" aria-hidden="true">${initial}</span>
          ${distance ? `<span class="place__distance">${escapeHtml(distance)} away</span>` : ""}
        </a>
        <div class="place__body">
          <h3><a href="${escapeHtml(place.url)}" target="_blank" rel="noopener">${escapeHtml(place.title)}</a></h3>
          <p>${escapeHtml(place.extract)}</p>
          <div class="place__foot">
            <a class="place__link" href="${escapeHtml(place.url)}" target="_blank" rel="noopener">${icon("external")}Read more</a>
            <a class="place__map" href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener">${icon("map")}Map</a>
          </div>
        </div>
      </article>
    `;
  }).join("");

  els.places.querySelectorAll(".place__media img").forEach((image) => {
    image.addEventListener("error", () => image.closest(".place__media")?.classList.add("is-fallback"), { once: true });
  });
}

function renderPlacesEmpty(city) {
  els.placesNote.textContent = "No nearby highlights found";
  els.places.innerHTML = `
    <div class="empty-state">
      ${icon("compass")}
      <p>We could not find notable places around ${escapeHtml(city.name)}. Try a larger city or a different spelling.</p>
      <button class="btn" type="button" data-focus-search>Search another city</button>
    </div>
  `;
  els.places.querySelector("[data-focus-search]")?.addEventListener("click", () => els.input.focus());
}

function renderPlacesError(city) {
  els.placesNote.textContent = "Nearby highlights unavailable";
  els.places.innerHTML = `
    <div class="empty-state">
      ${icon("cloud")}
      <p>We could not reach Wikipedia for places around ${escapeHtml(city.name)}.</p>
      <button class="btn" type="button" data-retry-places>Try again</button>
    </div>
  `;
  els.places.querySelector("[data-retry-places]")?.addEventListener("click", () => loadPlaces(city));
}

async function loadPlaces(city) {
  state.placesController?.abort();
  const controller = new AbortController();
  state.placesController = controller;
  els.places.setAttribute("aria-busy", "true");
  els.placesNote.textContent = "Nearby highlights, from Wikipedia";

  try {
    const places = await fetchNearbyPlaces(city, controller.signal);
    if (!isSameCity(state.city, city)) return;
    state.places = places;
    renderPlaces(places, city);
    els.places.setAttribute("aria-busy", "false");
  } catch (error) {
    if (error.name === "AbortError" || !isSameCity(state.city, city)) return;
    renderPlacesError(city);
    els.places.setAttribute("aria-busy", "false");
  }
}

function loadCity(city, { animate = true } = {}) {
  if (!city) return;

  const normalized = normalizeCity(city);
  state.city = normalized;
  state.weather = null;
  state.places = [];
  state.weatherFxGroup = "";
  els.weatherFx.innerHTML = "";
  els.cityName.textContent = normalized.name;
  els.cityCountry.textContent = cityMeta(normalized) || "Local forecast";
  els.routeCity.textContent = normalized.name;
  els.routeHint.textContent = coordLabel(normalized);
  els.input.value = normalized.name;
  els.clear.hidden = false;
  els.placesNote.textContent = "Nearby highlights, from Wikipedia";
  document.title = `${normalized.name} — WanderCast`;
  writeStore(CITY_KEY, normalized);
  updateUrl(normalized);
  startClock(normalized);
  closeSuggestions();
  hideNotice();
  renderSkeletons();
  loadWeather(normalized, animate);
  loadPlaces(normalized);
}

function selectCity(city) {
  if (!city) return;
  const normalized = normalizeCity(city);
  saveRecent(normalized);
  els.input.blur();
  loadCity(normalized);
}

function openSuggestions() {
  els.suggestions.hidden = false;
  els.input.setAttribute("aria-expanded", "true");
}

function closeSuggestions() {
  els.suggestions.hidden = true;
  els.input.setAttribute("aria-expanded", "false");
  els.input.removeAttribute("aria-activedescendant");
  state.activeIndex = -1;
  els.suggestions.querySelectorAll(".suggestion.is-active").forEach((item) => {
    item.classList.remove("is-active");
    item.setAttribute("aria-selected", "false");
  });
}

function renderSuggestions(items, { heading = "", emptyMessage = "", recent = false } = {}) {
  state.suggestions = items;
  state.activeIndex = -1;
  els.input.removeAttribute("aria-activedescendant");

  if (!items.length) {
    els.suggestions.innerHTML = `<li class="suggestions__empty" role="presentation">${escapeHtml(emptyMessage || "No cities found.")}</li>`;
    openSuggestions();
    return;
  }

  const head = heading
    ? `<li class="suggestions__head" role="presentation">${escapeHtml(heading)}</li>`
    : "";

  els.suggestions.innerHTML = head + items.map((city, index) => {
    const meta = [city.admin1, city.country].filter(Boolean).join(", ");
    return `
      <li class="suggestion" id="suggestion-${index}" role="option" aria-selected="false" data-index="${index}">
        <span class="suggestion__icon" aria-hidden="true">${icon(recent ? "clock" : "pin")}</span>
        <span class="suggestion__body">
          <span class="suggestion__city">${escapeHtml(city.name)}</span>
          <span class="suggestion__meta">${escapeHtml(meta || "City")}</span>
        </span>
        ${city.countryCode ? `<span class="suggestion__code">${escapeHtml(city.countryCode)}</span>` : ""}
      </li>
    `;
  }).join("");

  openSuggestions();
}

function moveActive(delta) {
  if (!state.suggestions.length) return;

  const total = state.suggestions.length;
  state.activeIndex = state.activeIndex < 0
    ? (delta > 0 ? 0 : total - 1)
    : (state.activeIndex + delta + total) % total;

  els.suggestions.querySelectorAll(".suggestion").forEach((item, index) => {
    const active = index === state.activeIndex;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-selected", String(active));
  });

  const active = els.suggestions.querySelector(".suggestion.is-active");
  if (active) {
    els.input.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  }
}

function showRecent() {
  if (state.recent.length) {
    renderSuggestions(state.recent, { heading: "Recent searches", recent: true });
    return;
  }
  renderSuggestions(POPULAR_CITIES, { heading: "Popular right now" });
}

async function runSearch(query) {
  state.lastQuery = query;
  state.geocodeController?.abort();
  const controller = new AbortController();
  state.geocodeController = controller;
  els.search.classList.add("is-loading");

  try {
    const results = await geocode(query, controller.signal);
    if (els.input.value.trim() !== query) return;
    renderSuggestions(results, {
      emptyMessage: `No cities found for “${query}”. Try another spelling.`,
    });
  } catch (error) {
    if (error.name === "AbortError" || els.input.value.trim() !== query) return;
    renderSuggestions([], {
      emptyMessage: "Search is unavailable right now. Check your connection.",
    });
  } finally {
    if (!controller.signal.aborted) els.search.classList.remove("is-loading");
  }
}

const debouncedSearch = debounce((query) => runSearch(query), 300);

async function handleSubmit(event) {
  event.preventDefault();

  if (state.activeIndex >= 0 && state.suggestions[state.activeIndex]) {
    selectCity(state.suggestions[state.activeIndex]);
    return;
  }

  const query = els.input.value.trim();
  if (!query) {
    els.input.focus();
    showRecent();
    return;
  }

  if (state.suggestions.length && state.lastQuery === query) {
    selectCity(state.suggestions[0]);
    return;
  }

  state.geocodeController?.abort();
  const controller = new AbortController();
  state.geocodeController = controller;
  els.search.classList.add("is-loading");

  try {
    const results = await geocode(query, controller.signal);
    if (results.length) {
      selectCity(results[0]);
    } else {
      renderSuggestions([], {
        emptyMessage: `No cities found for “${query}”. Try another spelling.`,
      });
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      renderSuggestions([], {
        emptyMessage: "Search is unavailable right now. Check your connection.",
      });
    }
  } finally {
    if (!controller.signal.aborted) els.search.classList.remove("is-loading");
  }
}

function handleInput() {
  const query = els.input.value.trim();
  els.clear.hidden = query.length === 0;

  if (!query) {
    state.lastQuery = "";
    showRecent();
    return;
  }

  if (query.length < 2) {
    closeSuggestions();
    return;
  }

  debouncedSearch(query);
}

function handleFocus() {
  if (!els.input.value.trim()) showRecent();
}

function handleKeydown(event) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    if (els.suggestions.hidden) {
      if (els.input.value.trim()) runSearch(els.input.value.trim());
      else showRecent();
      return;
    }
    event.preventDefault();
    moveActive(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter" && state.activeIndex >= 0) {
    event.preventDefault();
    const city = state.suggestions[state.activeIndex];
    if (city) selectCity(city);
  } else if (event.key === "Escape") {
    closeSuggestions();
    els.input.blur();
  }
}

function handleClear() {
  els.input.value = "";
  els.clear.hidden = true;
  state.lastQuery = "";
  els.input.focus();
  showRecent();
}

function handleSuggestionClick(event) {
  const item = event.target.closest("[data-index]");
  if (!item) return;
  const city = state.suggestions[Number(item.dataset.index)];
  if (city) selectCity(city);
}

function handleOutside(event) {
  if (!els.search.contains(event.target)) closeSuggestions();
}

function setUnit(unit) {
  if (unit !== "c" && unit !== "f") return;
  state.unit = unit;
  writeStore(UNIT_KEY, unit);
  updateUnitButtons();

  if (state.weather && state.city) {
    renderCurrent(state.weather, state.city, false);
    renderHourly(state.weather);
    renderDaily(state.weather);
  }
}

function updateUnitButtons() {
  els.unitButtons.forEach((button) => {
    const active = button.dataset.unit === state.unit;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function initStars() {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 80; index += 1) {
    const star = document.createElement("span");
    const size = 0.8 + Math.random() * 1.8;
    star.className = "star";
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 70}%`;
    star.style.opacity = `${0.2 + Math.random() * 0.6}`;
    star.style.animationDuration = `${3 + Math.random() * 5}s`;
    star.style.animationDelay = `${-Math.random() * 6}s`;
    fragment.appendChild(star);
  }
  els.stars.appendChild(fragment);
}

function initReveal() {
  const sections = document.querySelectorAll(".section");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  sections.forEach((section) => {
    section.classList.add("reveal");
    observer.observe(section);
  });
}

function initEvents() {
  const onScroll = () => els.header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  els.form.addEventListener("submit", handleSubmit);
  els.input.addEventListener("input", handleInput);
  els.input.addEventListener("keydown", handleKeydown);
  els.input.addEventListener("focus", handleFocus);
  els.clear.addEventListener("click", handleClear);
  els.suggestions.addEventListener("click", handleSuggestionClick);
  document.addEventListener("pointerdown", handleOutside);

  els.unitButtons.forEach((button) => {
    button.addEventListener("click", () => setUnit(button.dataset.unit));
  });
}

async function init() {
  initStars();
  initReveal();
  updateUnitButtons();
  initEvents();

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("svg").forEach((svg) => {
      if (typeof svg.pauseAnimations === "function") svg.pauseAnimations();
    });
  }

  const urlCity = queryCityName();
  if (urlCity) {
    try {
      const results = await geocode(urlCity);
      if (results.length) {
        loadCity(results[0]);
        return;
      }
    } catch {}
  }

  const saved = readStore(CITY_KEY);
  if (saved && Number.isFinite(Number(saved.latitude)) && Number.isFinite(Number(saved.longitude))) {
    loadCity(saved);
    return;
  }

  loadCity(DEFAULT_CITY);
}

init();

import { useEffect, useState } from 'react';

export type WeatherCondition = 'clear' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'fog';
export type TimeOfDay = 'dawn' | 'day' | 'sunset' | 'night';

export interface LiveWeatherState {
  condition: WeatherCondition;
  timeOfDay: TimeOfDay;
  temperatureC: number;
  locationName: string;
  description: string;
  isLive: boolean;
  loading: boolean;
}

export type WeatherPreset = 'live' | 'snowy-night' | 'sunny-day' | 'rainy-evening' | 'golden-sunset' | 'storm';

function mapWmoCode(code: number): { condition: WeatherCondition; description: string } {
  if (code === 0) return { condition: 'clear', description: 'Clear sky' };
  if (code >= 1 && code <= 3) return { condition: 'cloudy', description: 'Partly cloudy' };
  if (code === 45 || code === 48) return { condition: 'fog', description: 'Misty fog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'rain', description: 'Rain showers' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: 'snow', description: 'Snowfall' };
  }
  if (code >= 95) return { condition: 'storm', description: 'Thunderstorm' };
  return { condition: 'clear', description: 'Clear' };
}

function getTimeOfDayFromHour(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

const PRESET_STATES: Record<Exclude<WeatherPreset, 'live'>, Omit<LiveWeatherState, 'isLive' | 'loading'>> = {
  'snowy-night': {
    condition: 'snow',
    timeOfDay: 'night',
    temperatureC: -2,
    locationName: 'Winter Cabin',
    description: 'Snowy night',
  },
  'sunny-day': {
    condition: 'clear',
    timeOfDay: 'day',
    temperatureC: 24,
    locationName: 'Clear Skies',
    description: 'Sunny & bright',
  },
  'rainy-evening': {
    condition: 'rain',
    timeOfDay: 'night',
    temperatureC: 16,
    locationName: 'Rainy Night',
    description: 'Cozy rain',
  },
  'golden-sunset': {
    condition: 'cloudy',
    timeOfDay: 'sunset',
    temperatureC: 21,
    locationName: 'Golden Hour',
    description: 'Warm sunset',
  },
  storm: {
    condition: 'storm',
    timeOfDay: 'night',
    temperatureC: 14,
    locationName: 'Storm Front',
    description: 'Thunderstorm',
  },
};

export function useLiveWeather() {
  const [preset, setPreset] = useState<WeatherPreset>('live');
  const [liveData, setLiveData] = useState<LiveWeatherState>(() => ({
    condition: 'snow',
    timeOfDay: getTimeOfDayFromHour(new Date().getHours()),
    temperatureC: 18,
    locationName: 'Local Sky',
    description: 'Syncing weather...',
    isLive: true,
    loading: true,
  }));

  useEffect(() => {
    let cancelled = false;

    async function fetchWeather(lat: number, lon: number, label: string) {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();
        if (cancelled) return;

        const current = data.current;
        const mapped = mapWmoCode(Number(current?.weather_code ?? 0));
        const hour = new Date().getHours();
        const tod = getTimeOfDayFromHour(hour);

        setLiveData({
          condition: mapped.condition,
          timeOfDay: current?.is_day === 0 ? 'night' : tod,
          temperatureC: Math.round(Number(current?.temperature_2m ?? 20)),
          locationName: label,
          description: mapped.description,
          isLive: true,
          loading: false,
        });
      } catch {
        if (cancelled) return;
        const hour = new Date().getHours();
        setLiveData({
          condition: 'clear',
          timeOfDay: getTimeOfDayFromHour(hour),
          temperatureC: 22,
          locationName: 'Local Time',
          description: 'Live sky',
          isLive: true,
          loading: false,
        });
      }
    }

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchWeather(pos.coords.latitude, pos.coords.longitude, 'Your Location');
        },
        () => {
          // Fallback coordinates (New Delhi / general default) when geolocation is declined
          fetchWeather(28.6139, 77.209, 'Live Forecast');
        },
        { timeout: 5000 }
      );
    } else {
      fetchWeather(28.6139, 77.209, 'Live Forecast');
    }

    const timer = window.setInterval(() => {
      setLiveData((prev) => ({
        ...prev,
        timeOfDay: getTimeOfDayFromHour(new Date().getHours()),
      }));
    }, 60_000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const weather: LiveWeatherState =
    preset === 'live'
      ? liveData
      : {
          ...PRESET_STATES[preset],
          isLive: false,
          loading: false,
        };

  const cyclePreset = () => {
    const order: WeatherPreset[] = ['live', 'snowy-night', 'sunny-day', 'rainy-evening', 'golden-sunset', 'storm'];
    const next = order[(order.indexOf(preset) + 1) % order.length];
    setPreset(next);
  };

  return { weather, preset, setPreset, cyclePreset };
}

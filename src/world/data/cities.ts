import type { City } from '../types'

type CityRow = [id: string, name: string, country: string, continent: City['continent'], lat: number, lng: number, timezone: string, baseCount: number]

// prettier-ignore
const ROWS: CityRow[] = [
  ['lisbon', 'Lisbon', 'Portugal', 'Europe', 38.72, -9.14, 'Europe/Lisbon', 310],
  ['madrid', 'Madrid', 'Spain', 'Europe', 40.42, -3.70, 'Europe/Madrid', 280],
  ['barcelona', 'Barcelona', 'Spain', 'Europe', 41.39, 2.17, 'Europe/Madrid', 240],
  ['paris', 'Paris', 'France', 'Europe', 48.86, 2.35, 'Europe/Paris', 360],
  ['london', 'London', 'United Kingdom', 'Europe', 51.51, -0.13, 'Europe/London', 520],
  ['dublin', 'Dublin', 'Ireland', 'Europe', 53.35, -6.26, 'Europe/Dublin', 190],
  ['berlin', 'Berlin', 'Germany', 'Europe', 52.52, 13.40, 'Europe/Berlin', 410],
  ['amsterdam', 'Amsterdam', 'Netherlands', 'Europe', 52.37, 4.90, 'Europe/Amsterdam', 230],
  ['stockholm', 'Stockholm', 'Sweden', 'Europe', 59.33, 18.07, 'Europe/Stockholm', 150],
  ['warsaw', 'Warsaw', 'Poland', 'Europe', 52.23, 21.01, 'Europe/Warsaw', 220],
  ['athens', 'Athens', 'Greece', 'Europe', 37.98, 23.73, 'Europe/Athens', 260],
  ['istanbul', 'Istanbul', 'Türkiye', 'Europe', 41.01, 28.98, 'Europe/Istanbul', 250],
  ['cairo', 'Cairo', 'Egypt', 'Africa', 30.04, 31.24, 'Africa/Cairo', 170],
  ['lagos', 'Lagos', 'Nigeria', 'Africa', 6.52, 3.38, 'Africa/Lagos', 210],
  ['nairobi', 'Nairobi', 'Kenya', 'Africa', -1.29, 36.82, 'Africa/Nairobi', 180],
  ['cape-town', 'Cape Town', 'South Africa', 'Africa', -33.92, 18.42, 'Africa/Johannesburg', 160],
  ['casablanca', 'Casablanca', 'Morocco', 'Africa', 33.57, -7.59, 'Africa/Casablanca', 110],
  ['accra', 'Accra', 'Ghana', 'Africa', 5.60, -0.19, 'Africa/Accra', 90],
  ['dubai', 'Dubai', 'United Arab Emirates', 'Asia', 25.20, 55.27, 'Asia/Dubai', 200],
  ['bangalore', 'Bangalore', 'India', 'Asia', 12.97, 77.59, 'Asia/Kolkata', 480],
  ['mumbai', 'Mumbai', 'India', 'Asia', 19.08, 72.88, 'Asia/Kolkata', 300],
  ['singapore', 'Singapore', 'Singapore', 'Asia', 1.35, 103.82, 'Asia/Singapore', 270],
  ['manila', 'Manila', 'Philippines', 'Asia', 14.60, 120.98, 'Asia/Manila', 220],
  ['ho-chi-minh', 'Ho Chi Minh City', 'Vietnam', 'Asia', 10.82, 106.63, 'Asia/Ho_Chi_Minh', 160],
  ['seoul', 'Seoul', 'South Korea', 'Asia', 37.57, 126.98, 'Asia/Seoul', 240],
  ['tokyo', 'Tokyo', 'Japan', 'Asia', 35.68, 139.69, 'Asia/Tokyo', 330],
  ['sydney', 'Sydney', 'Australia', 'Oceania', -33.87, 151.21, 'Australia/Sydney', 260],
  ['melbourne', 'Melbourne', 'Australia', 'Oceania', -37.81, 144.96, 'Australia/Melbourne', 190],
  ['auckland', 'Auckland', 'New Zealand', 'Oceania', -36.85, 174.76, 'Pacific/Auckland', 120],
  ['vancouver', 'Vancouver', 'Canada', 'North America', 49.28, -123.12, 'America/Vancouver', 210],
  ['san-francisco', 'San Francisco', 'United States', 'North America', 37.77, -122.42, 'America/Los_Angeles', 450],
  ['denver', 'Denver', 'United States', 'North America', 39.74, -104.99, 'America/Denver', 170],
  ['mexico-city', 'Mexico City', 'Mexico', 'North America', 19.43, -99.13, 'America/Mexico_City', 260],
  ['chicago', 'Chicago', 'United States', 'North America', 41.88, -87.63, 'America/Chicago', 290],
  ['toronto', 'Toronto', 'Canada', 'North America', 43.65, -79.38, 'America/Toronto', 300],
  ['new-york', 'New York', 'United States', 'North America', 40.71, -74.01, 'America/New_York', 500],
  ['bogota', 'Bogotá', 'Colombia', 'South America', 4.71, -74.07, 'America/Bogota', 170],
  ['lima', 'Lima', 'Peru', 'South America', -12.05, -77.04, 'America/Lima', 120],
  ['sao-paulo', 'São Paulo', 'Brazil', 'South America', -23.55, -46.63, 'America/Sao_Paulo', 380],
  ['rio-de-janeiro', 'Rio de Janeiro', 'Brazil', 'South America', -22.91, -43.17, 'America/Sao_Paulo', 160],
  ['buenos-aires', 'Buenos Aires', 'Argentina', 'South America', -34.60, -58.38, 'America/Argentina/Buenos_Aires', 240],
  ['mcmurdo', 'McMurdo Station', 'Antarctica', 'Antarctica', -77.85, 166.67, 'Antarctica/McMurdo', 3],
]

export const CITIES: Omit<City, 'count'>[] = ROWS.map(([id, name, country, continent, lat, lng, timezone, baseCount]) => ({
  id, name, country, continent, lat, lng, timezone, baseCount,
}))

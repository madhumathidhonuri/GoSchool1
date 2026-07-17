import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search } from 'lucide-react';

// Fix leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Component to handle map view updates dynamically
const MapUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, 14);
    }
  }, [center, map]);
  return null;
};

// Component to handle map clicks
const MapEvents = ({ onLocationChange }) => {
  useMapEvents({
    click(e) {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const LocationPickerMap = ({ latitude, longitude, onLocationChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Default to Hyderabad if no coords provided
  const initialCenter = (latitude && longitude) ? [latitude, longitude] : [17.385044, 78.486671];
  const [mapCenter, setMapCenter] = useState(initialCenter);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery) return;
    
    try {
      // First try exact search
      let response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      let data = await response.json();
      
      // Fallback: Try adding Hyderabad if not found (helps with local places)
      if (!data || data.length === 0) {
        response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ', Hyderabad')}`);
        data = await response.json();
      }
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setMapCenter([lat, lon]);
        onLocationChange(lat, lon);
      } else {
        alert("Location not found. Please check spelling or try adding a city name (e.g., 'LB Nagar, Hyderabad').");
      }
    } catch (error) {
      console.error("Error searching location:", error);
      alert("Error searching location. Please try again.");
    }
  };

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
      {/* Search Bar Overlay */}
      <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 1000, display: 'flex', width: '300px', background: 'white', padding: '4px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', border: '1px solid var(--border-color)' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%' }}>
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search location (e.g. LB Nagar)"
            style={{ flex: 1, border: 'none', outline: 'none', padding: '8px 12px', fontSize: '14px', borderRadius: '4px' }}
          />
          <button type="submit" style={{ background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: '6px', padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Search size={16} />
          </button>
        </form>
      </div>
      
      <MapContainer center={initialCenter} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapUpdater center={mapCenter} />
        <MapEvents onLocationChange={onLocationChange} />
        
        {latitude && longitude && (
          <Marker 
             position={[latitude, longitude]} 
             draggable={true}
             eventHandlers={{
               dragend: (e) => {
                 const marker = e.target;
                 const position = marker.getLatLng();
                 onLocationChange(position.lat, position.lng);
               }
             }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default LocationPickerMap;

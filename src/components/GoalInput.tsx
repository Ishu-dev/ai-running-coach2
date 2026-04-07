import React, { useState, useEffect } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { cn } from '../lib/utils';
import { Map, AdvancedMarker } from '@vis.gl/react-google-maps';

interface GoalInputProps {
  onSubmit: (goal: string, location: { lat: number; lng: number }) => void;
  isLoading: boolean;
}

export function GoalInput({ onSubmit, isLoading }: GoalInputProps) {
  const [goal, setGoal] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // Default to NYC

  useEffect(() => {
    // Try to get user's location on mount to center the map
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setMapCenter(loc);
          setLocation(loc);
        },
        () => {} // Ignore errors on mount
      );
    }
  }, []);

  const handleGetLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setLocation(loc);
          setMapCenter(loc);
          setIsLocating(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Could not get your location. Please ensure permissions are granted.');
          setIsLocating(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsLocating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) {
      alert('Please enter a running goal.');
      return;
    }
    if (!location) {
      alert('Please set a starting location on the map.');
      return;
    }
    onSubmit(goal, location);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div>
        <label htmlFor="goal" className="block text-sm font-medium text-gray-700 mb-2">
          What's your running goal?
        </label>
        <textarea
          id="goal"
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
          placeholder="e.g. I want a 30 min flat run to lose weight..."
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Starting Location
          </label>
          <button
            type="button"
            onClick={handleGetLocation}
            disabled={isLoading || isLocating}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            <MapPin className="w-3 h-3" />
            {isLocating ? 'Locating...' : 'Use Current Location'}
          </button>
        </div>
        <div className="w-full h-48 rounded-xl overflow-hidden border border-gray-200 relative">
          <Map
            defaultZoom={13}
            center={mapCenter}
            onCenterChanged={(ev) => setMapCenter(ev.detail.center)}
            onClick={(ev) => {
              if (ev.detail.latLng) {
                setLocation(ev.detail.latLng);
              }
            }}
            gestureHandling={'greedy'}
            disableDefaultUI={true}
            mapId="LOCATION_PICKER_MAP"
          >
            {location && (
              <AdvancedMarker position={location} />
            )}
          </Map>
          {!location && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center bg-black/5">
              <div className="bg-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium text-gray-600">
                Click map to drop pin
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isLoading || !goal.trim() || !location}
          className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          {isLoading ? 'Generating...' : 'Build Route'}
        </button>
      </div>
    </form>
  );
}

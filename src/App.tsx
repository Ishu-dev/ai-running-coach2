import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { GoalInput } from './components/GoalInput';
import { RouteMap } from './components/RouteMap';
import { ElevationChart } from './components/ElevationChart';
import { CoachingCard as CoachingCardComponent } from './components/CoachingCard';
import { RoutePicker, RouteVariant } from './components/RoutePicker';
import { parseUserGoal, generateCoachingCard, ParsedGoal, CoachingCard } from './lib/gemini';
import { generateLoopWaypoints } from './lib/maps';
import { Activity, Key } from 'lucide-react';

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [goal, setGoal] = useState<ParsedGoal | null>(null);
  const [startLocation, setStartLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<RouteVariant>('moderate');
  
  const [waypoints, setWaypoints] = useState<{ lat: number; lng: number }[]>([]);
  const [elevationData, setElevationData] = useState<{ elevation: number; distance: number }[]>([]);
  const [routeStats, setRouteStats] = useState<Record<RouteVariant, { distance: number; gain: number } | null>>({
    easy: null,
    moderate: null,
    hard: null,
  });
  
  const [coachingCard, setCoachingCard] = useState<CoachingCard | null>(null);
  const [isGeneratingCoach, setIsGeneratingCoach] = useState(false);

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  const handleGoalSubmit = async (goalText: string, location: { lat: number; lng: number }) => {
    setIsLoading(true);
    setStartLocation(location);
    setRouteStats({ easy: null, moderate: null, hard: null });
    setCoachingCard(null);
    
    try {
      const parsed = await parseUserGoal(goalText);
      setGoal(parsed);
      setSelectedVariant('moderate');
      
      // Generate initial waypoints for moderate
      const wp = generateLoopWaypoints(location.lat, location.lng, parsed.distanceKm, 'moderate');
      setWaypoints(wp);
    } catch (error) {
      console.error(error);
      alert('Failed to parse goal. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVariantSelect = (variant: RouteVariant) => {
    setSelectedVariant(variant);
    if (startLocation && goal) {
      // Adjust distance slightly based on variant
      let dist = goal.distanceKm;
      if (variant === 'easy') dist *= 0.8;
      if (variant === 'hard') dist *= 1.2;
      
      const wp = generateLoopWaypoints(startLocation.lat, startLocation.lng, dist, variant);
      setWaypoints(wp);
    }
  };

  const handleRouteCalculated = async (distanceKm: number, data: { elevation: number; distance: number }[], gain: number) => {
    setElevationData(data);
    setRouteStats(prev => ({ ...prev, [selectedVariant]: { distance: distanceKm, gain } }));

    // Generate coaching card if we don't have one for this goal yet
    if (goal && !coachingCard && !isGeneratingCoach) {
      setIsGeneratingCoach(true);
      try {
        const card = await generateCoachingCard(goal, { distanceKm, elevationGain: gain });
        setCoachingCard(card);
      } catch (error) {
        console.error(error);
      } finally {
        setIsGeneratingCoach(false);
      }
    }
  };

  if (!mapsApiKey) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Key className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Google Maps API Key Required</h2>
          <p className="text-gray-600">
            To use the AI Running Coach, you need to provide a Google Maps API Key with the following APIs enabled:
          </p>
          <ul className="text-sm text-gray-500 text-left list-disc pl-6 space-y-1">
            <li>Maps JavaScript API</li>
            <li>Directions API</li>
            <li>Elevation API</li>
          </ul>
          <div className="pt-4">
            <p className="text-sm font-medium text-gray-900 mb-2">How to add your key:</p>
            <ol className="text-sm text-gray-600 text-left list-decimal pl-6 space-y-2">
              <li>Open the <strong>Settings</strong> menu in AI Studio (gear icon).</li>
              <li>Go to the <strong>Secrets</strong> tab.</li>
              <li>Add a new secret named <code>VITE_GOOGLE_MAPS_API_KEY</code>.</li>
              <li>Paste your API key as the value.</li>
              <li>Refresh the page.</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={mapsApiKey}>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">AI Running Coach</h1>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
          <section>
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold tracking-tight mb-3">Build Your Perfect Run</h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                Tell us your goal in plain English, drop a pin, and let AI craft the ideal route and coaching plan.
              </p>
            </div>
            <GoalInput onSubmit={handleGoalSubmit} isLoading={isLoading} />
          </section>

          {goal && startLocation && (
            <section className="grid md:grid-cols-[1fr_350px] gap-6 items-start animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-6">
                <RoutePicker 
                  selected={selectedVariant} 
                  onSelect={handleVariantSelect} 
                  stats={routeStats} 
                />
                
                <div className="space-y-4">
                  <RouteMap 
                    startLocation={startLocation} 
                    waypoints={waypoints} 
                    onRouteCalculated={handleRouteCalculated} 
                  />
                  <ElevationChart data={elevationData} />
                </div>
              </div>

              <div className="space-y-6">
                {isGeneratingCoach ? (
                  <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                    <p className="text-sm text-gray-500 font-medium">AI Coach is analyzing your route...</p>
                  </div>
                ) : coachingCard ? (
                  <CoachingCardComponent card={coachingCard} />
                ) : null}
              </div>
            </section>
          )}
        </main>
      </div>
    </APIProvider>
  );
}


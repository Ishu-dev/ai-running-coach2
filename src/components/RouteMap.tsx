import React, { useEffect, useState } from 'react';
import { Map, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';

interface RouteMapProps {
  startLocation: { lat: number; lng: number };
  waypoints: { lat: number; lng: number }[];
  onRouteCalculated: (
    distanceKm: number,
    elevationData: { elevation: number; distance: number }[],
    elevationGain: number
  ) => void;
}

function DirectionsRenderer({ startLocation, waypoints, onRouteCalculated }: RouteMapProps) {
  const map = useMap();
  const routesLibrary = useMapsLibrary('routes');
  const elevationLibrary = useMapsLibrary('elevation');
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService>();
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer>();
  const [elevationService, setElevationService] = useState<google.maps.ElevationService>();

  useEffect(() => {
    if (!routesLibrary || !map) return;
    setDirectionsService(new routesLibrary.DirectionsService());
    setDirectionsRenderer(
      new routesLibrary.DirectionsRenderer({
        map,
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#2563eb',
          strokeWeight: 5,
          strokeOpacity: 0.8,
        },
      })
    );
  }, [routesLibrary, map]);

  useEffect(() => {
    if (!elevationLibrary) return;
    setElevationService(new elevationLibrary.ElevationService());
  }, [elevationLibrary]);

  useEffect(() => {
    if (!directionsService || !directionsRenderer || !elevationService) return;

    const wp = waypoints.map((p) => ({ location: p, stopover: false }));

    directionsService
      .route({
        origin: startLocation,
        destination: startLocation,
        waypoints: wp,
        travelMode: google.maps.TravelMode.WALKING,
        optimizeWaypoints: false,
      })
      .then((response) => {
        directionsRenderer.setDirections(response);
        const route = response.routes[0];
        
        // Calculate total distance
        let totalDistance = 0;
        route.legs.forEach((leg) => {
          totalDistance += leg.distance?.value || 0;
        });
        const distanceKm = totalDistance / 1000;

        // Get elevation data
        const path = route.overview_path;
        elevationService.getElevationAlongPath(
          {
            path: path,
            samples: 100,
          },
          (results, status) => {
            if (status === google.maps.ElevationStatus.OK && results) {
              let cumulativeDistance = 0;
              const data = results.map((result, index) => {
                if (index > 0) {
                  const prev = results[index - 1].location;
                  const curr = result.location;
                  const R = 6371e3;
                  const φ1 = (prev.lat() * Math.PI) / 180;
                  const φ2 = (curr.lat() * Math.PI) / 180;
                  const Δφ = ((curr.lat() - prev.lat()) * Math.PI) / 180;
                  const Δλ = ((curr.lng() - prev.lng()) * Math.PI) / 180;
                  const a =
                    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
                  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                  cumulativeDistance += R * c;
                }
                return {
                  elevation: result.elevation,
                  distance: cumulativeDistance / 1000,
                };
              });

              let gain = 0;
              for (let i = 1; i < data.length; i++) {
                const diff = data[i].elevation - data[i - 1].elevation;
                if (diff > 0) gain += diff;
              }

              onRouteCalculated(distanceKm, data, gain);
            }
          }
        );
      })
      .catch((e) => {
        console.error('Directions request failed', e);
      });
  }, [directionsService, directionsRenderer, elevationService, startLocation, waypoints]);

  return null;
}

export function RouteMap(props: RouteMapProps) {
  return (
    <div className="w-full h-[400px] rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <Map
        defaultZoom={14}
        defaultCenter={props.startLocation}
        gestureHandling={'greedy'}
        disableDefaultUI={true}
        mapId="DEMO_MAP_ID"
      >
        <DirectionsRenderer {...props} />
      </Map>
    </div>
  );
}

export function offsetLatLng(lat: number, lng: number, distanceKm: number, headingDegrees: number) {
  const R = 6378.137; // Radius of earth in km
  const d = distanceKm;
  const lat1 = (lat * Math.PI) / 180;
  const lng1 = (lng * Math.PI) / 180;
  const brng = (headingDegrees * Math.PI) / 180;

  let lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(d / R) + Math.cos(lat1) * Math.sin(d / R) * Math.cos(brng)
  );
  let lng2 =
    lng1 +
    Math.atan2(
      Math.sin(brng) * Math.sin(d / R) * Math.cos(lat1),
      Math.cos(d / R) - Math.sin(lat1) * Math.sin(lat2)
    );

  lat2 = (lat2 * 180) / Math.PI;
  lng2 = (lng2 * 180) / Math.PI;

  return { lat: lat2, lng: lng2 };
}

export function generateLoopWaypoints(
  startLat: number,
  startLng: number,
  targetDistanceKm: number,
  variant: 'easy' | 'moderate' | 'hard'
) {
  // If start is on the circle, circumference is roughly targetDistanceKm.
  // Radius R = targetDistanceKm / (2 * PI)
  // We'll add a slight multiplier because roads aren't straight lines.
  const R = (targetDistanceKm * 0.8) / (2 * Math.PI);

  // Pick a direction for the center of the loop based on variant to get different routes
  let angleOffset = 0;
  if (variant === 'easy') angleOffset = 0;
  if (variant === 'moderate') angleOffset = 120;
  if (variant === 'hard') angleOffset = 240;

  // Add some randomness so it's not always the exact same
  const centerAngle = angleOffset + Math.random() * 60 - 30;

  const center = offsetLatLng(startLat, startLng, R, centerAngle);

  // Generate 3 waypoints around the center
  const wp1 = offsetLatLng(center.lat, center.lng, R, centerAngle + 120);
  const wp2 = offsetLatLng(center.lat, center.lng, R, centerAngle + 240);

  return [wp1, wp2];
}

export async function getElevationData(
  path: google.maps.LatLng[],
  elevationService: google.maps.ElevationService
): Promise<{ elevation: number; distance: number }[]> {
  return new Promise((resolve, reject) => {
    elevationService.getElevationAlongPath(
      {
        path: path,
        samples: 100,
      },
      (results, status) => {
        if (status === google.maps.ElevationStatus.OK && results) {
          // Calculate cumulative distance for the chart
          let cumulativeDistance = 0;
          const data = results.map((result, index) => {
            if (index > 0) {
              const prev = results[index - 1].location;
              const curr = result.location;
              // Haversine distance
              const R = 6371e3; // metres
              const φ1 = (prev.lat() * Math.PI) / 180;
              const φ2 = (curr.lat() * Math.PI) / 180;
              const Δφ = ((curr.lat() - prev.lat()) * Math.PI) / 180;
              const Δλ = ((curr.lng() - prev.lng()) * Math.PI) / 180;

              const a =
                Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
                Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
              const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
              const d = R * c;
              cumulativeDistance += d;
            }
            return {
              elevation: result.elevation,
              distance: cumulativeDistance / 1000, // in km
            };
          });
          resolve(data);
        } else {
          reject(new Error('Elevation service failed: ' + status));
        }
      }
    );
  });
}

export function calculateElevationGain(elevationData: { elevation: number }[]) {
  let gain = 0;
  for (let i = 1; i < elevationData.length; i++) {
    const diff = elevationData[i].elevation - elevationData[i - 1].elevation;
    if (diff > 0) {
      gain += diff;
    }
  }
  return gain;
}

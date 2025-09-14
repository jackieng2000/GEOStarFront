// src/components/Map.js
import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// Initialize Mapbox access token
mapboxgl.accessToken = 'pk.eyJ1IjoiZmxhc2g4OCIsImEiOiJjbGVyOTNvcnkwdTNnM3hqd2xucGZlNDBxIn0.oesJClY8acmXOVDTDPPnCA';

// Create a singleton map instance outside the component
let mapInstance = null;
let deviceMarker = null;
let deviceMarker2 = null;
const customMarkers = new Map();

const MapView = ({ markers = [], selectedGpx = null }) => {
  const mapContainer = useRef(null);
  const gpxLayer = useRef(null);
  const popup = new mapboxgl.Popup({ offset: 25 }).setText(
    'John');

  // Initialize map once
  useEffect(() => {
    console.log ("!mapContainer.current="+!mapContainer.current);
    if (mapInstance || !mapContainer.current) return;
    
    mapInstance = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [114.255, 22.77],
      zoom: 12,
    });
    
    mapInstance.on('load', () => {
      mapInstance.addControl(new mapboxgl.NavigationControl(), 'top-right');
      mapInstance.addControl(new mapboxgl.GeolocateControl({
        positionOptions: {
            enableHighAccuracy: true
        },
        trackUserLocation: true,
        showUserLocation: true,
        showAccuracyCircle: true
    }), 'top-right');

      // mapInstance.addSource('gpx-route', {
      //   type: 'vector', // or 'raster',
      //   url :  'https://api.mapbox.com/v4/flash88.7rljsza8'
      // });
      
      // mapInstance.addLayer({
      //       id: 'gpx-data',
      //       type: 'line',
      //       source: 'gpx-route',
      //       layout: {
      //         'line-join': 'round', 
      //         'line-cap': 'round'
      //       },
      //       paint: {
      //         'line-color': '#10b981',
      //         'line-width': 4,
      //         'line-opacity': 0.8
      //       }
      //     });

      // Start tracking device location
      if (navigator.geolocation) {
        navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            
            if (!mapInstance || mapInstance.removed) return;
            
            // Update map center to follow device
            if (!deviceMarker) { // add condition NOT to fly to after first time
            mapInstance.flyTo({
              center: [longitude, latitude],
              zoom: 15,
              essential: true,
            });
            }
            // Update device marker
            if (!deviceMarker) {
              deviceMarker = new mapboxgl.Marker({ color: '#FF0000' })
                .setLngLat([longitude, latitude])
                .addTo(mapInstance);
            } else {
              deviceMarker.setLngLat([longitude, latitude]);
            }
            // Update 2nd device marker
            if (!deviceMarker2) {
              deviceMarker2 = new mapboxgl.Marker({ color: '#F0F00d' })
                .setLngLat([longitude+0.01, latitude+0.001])
                .setPopup(popup)
                .addTo(mapInstance);
            } else {
              deviceMarker2.setLngLat([longitude+0.001, latitude+0.001]);
            }
          },
          (error) => console.error('Geolocation error:', error),
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      }
    });
    
    return () => {
      // Only remove map when component unmounts
      if (mapInstance) {
        // Cleanup markers but keep map instance
        deviceMarker = null;
        customMarkers.clear();
      }
    };
  }, []);  //end Use effect

  // Update custom markers
  // useEffect(() => {
  //   if (!mapInstance) return;
  //   console.log('markers='+markers);
  //   // Add new markers
  //   console.log("before add marker");
  //   markers.forEach(marker => {
  //     if (!customMarkers.has(marker.id)) {
  //       const newMarker = new mapboxgl.Marker({ color: '#3b82f6' })
  //         .setLngLat(marker.coordinates)
  //         .setPopup(new mapboxgl.Popup().setHTML(`<h3>${marker.name}</h3>`))
  //         .addTo(mapInstance);
  //       console.log(newMarker);
  //       customMarkers.set(marker.id, newMarker);
  //       console.log(`Added marker: ${marker.id}`, marker.coordinates);
  //     }
  //   });
    
    // Remove deleted markers
   //  const currentIds = new Set(markers.map(m => m.id));
   //  customMarkers.forEach((marker, id) => {
   //    if (!currentIds.has(id)) {
   //      marker.remove();
   //      customMarkers.delete(id);
   //      console.log(`Removed marker: ${id}`);
   //    }
   //  });
    
    // Update changed markers
  //   markers.forEach(marker => {
  //     const existingMarker = customMarkers.get(marker.id);
  //     if (existingMarker) {
  //       const currentPos = existingMarker.getLngLat();
  //       const newPos = marker.coordinates;
        
  //       if (currentPos.lng !== newPos[0] || currentPos.lat !== newPos[1]) {
  //         existingMarker.setLngLat(newPos);
  //         console.log(`Updated marker: ${marker.id}`);
  //       }
  //     }
  //   });
  // }, [markers]);

  // Update GPX layer
  // useEffect(() => {
  //   if (!mapInstance || !selectedGpx) return;
    
    // Remove existing GPX layer
    // if (gpxLayer.current) {
    //   if (mapInstance.getLayer('gpx-route')) {
    //     mapInstance.removeLayer('gpx-route');
    //   }
    //   if (mapInstance.getSource('gpx-route')) {
    //     mapInstance.removeSource('gpx-route');
    //   }
    // }
    
    // Simulated GPX data
    // const gpxData = {
    //   type: 'FeatureCollection',
    //   features: [{
    //     type: 'Feature',
    //     properties: {},
    //     geometry: {
    //       type: 'LineString',
    //       coordinates: [
    //         [114.245, 22.76],
    //         [114.25, 22.765],
    //         [114.255, 22.77],
    //         [114.26, 22.775],
    //         [114.265, 22.78]
    //       ]
    //     }
    //   }]
    // };
    
    // Add GPX route to map
  //   mapInstance.addSource('gpx-route', {
  //     type: 'geojson',
  //     data: gpxData
  //   });
    
  //   mapInstance.addLayer({
  //     id: 'gpx-route',
  //     type: 'line',
  //     source: 'gpx-route',
  //     layout: {
  //       'line-join': 'round',
  //       'line-cap': 'round'
  //     },
  //     paint: {
  //       'line-color': '#10b981',
  //       'line-width': 4,
  //       'line-opacity': 0.8
  //     }
  //   });
    
  //   gpxLayer.current = true;
    
  //   // Zoom to fit the route
  //   const bounds = new mapboxgl.LngLatBounds();
  //   gpxData.features[0].geometry.coordinates.forEach(coord => {
  //     bounds.extend(coord);
  //   });
  //   mapInstance.fitBounds(bounds, { padding: 50 });
    
  // }, [selectedGpx]);

  return (
    <div 
      ref={mapContainer} 
      className="map-container"
      style={{ 
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}
    />
  );
};

export default MapView;
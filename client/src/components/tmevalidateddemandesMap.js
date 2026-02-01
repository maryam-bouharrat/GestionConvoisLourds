import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import { Map as OLMap, View } from 'ol';
import GeoJSON from 'ol/format/GeoJSON';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, Vector as VectorSource } from 'ol/source';
import { Style, Stroke } from 'ol/style';

const MapComponent = ({ selectedTroncons }) => {
    const mapRef = useRef(null);
    const vectorLayerRef = useRef(null);

    useEffect(() => {
        if (!mapRef.current) {
            const geojsonUrl = '/reseau_routier_wgs84.geojson';  // Path to your GeoJSON

            const vectorSource = new VectorSource({
                url: geojsonUrl,
                format: new GeoJSON(),
            });

            vectorLayerRef.current = new VectorLayer({
                source: vectorSource,
                style: (feature) => {
                    const tronconId = feature.get('id'); // Ensure 'id' is used to identify tronçons
                    console.log('Feature ID:', tronconId);

                    // Check if the tronçon is part of the selected itinerary
                    if (selectedTroncons?.includes(tronconId)) {
                        console.log('Tronçon in Itinerary:', tronconId);
                        return new Style({
                            stroke: new Stroke({
                                color: 'blue', // Highlight selected tronçons in blue
                                width: 3,
                            }),
                        });
                    }

                    return new Style({
                        stroke: new Stroke({
                            color: 'red', // Default color for other tronçons
                            width: 2,
                        }),
                    });
                },
            });

            // Initialize map
            mapRef.current = new OLMap({
                target: 'MapComponent', // The ID of the map container
                layers: [
                    new TileLayer({
                        source: new XYZ({
                            url: 'http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}', // Satellite layer from Google Maps
                        }),
                    }),
                    vectorLayerRef.current, // Add the road network layer
                ],
                view: new View({
                    center: [-612629.0, 4283762.8], // Center map on Tanger-Med area
                    zoom: 14,
                }),
            });
        }
    }, []);

    useEffect(() => {
        if (selectedTroncons && vectorLayerRef.current) {
            const features = vectorLayerRef.current.getSource().getFeatures();
            console.log('Selected tronçons:', selectedTroncons);

            // Update style for each feature
            features.forEach((feature) => {
                const tronconId = feature.get('id'); // Ensure 'id' is properly extracted
                console.log('Feature ID:', tronconId);

                feature.setStyle(
                    selectedTroncons.includes(tronconId)
                        ? new Style({
                            stroke: new Stroke({
                                color: 'blue', // Highlight selected tronçons in blue
                                width: 3,
                            }),
                        })
                        : new Style({
                            stroke: new Stroke({
                                color: 'red', // Keep other tronçons red
                                width: 2,
                            }),
                        })
                );
            });

            // Refresh the layer to apply the style changes
            vectorLayerRef.current.getSource().changed();
        }
    }, [selectedTroncons]);

    return <div id="MapComponent" style={{ width: '100%', height: '400px' }}></div>;
};

export default MapComponent;

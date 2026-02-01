import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import { Map as OLMap, View } from 'ol';
import GeoJSON from 'ol/format/GeoJSON';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, Vector as VectorSource } from 'ol/source';
import { Style, Stroke } from 'ol/style';

const Map = ({ selectedItinerary }) => {
    const mapRef = useRef(null);
    const vectorLayerRef = useRef(null);

    useEffect(() => {
        if (!mapRef.current) {
            const geojsonUrl = '/reseau_routier_wgs84.geojson';  // Replace with your actual GeoJSON file path

            const vectorSource = new VectorSource({
                url: geojsonUrl,
                format: new GeoJSON(),
            });

            vectorLayerRef.current = new VectorLayer({
                source: vectorSource,
                style: (feature) => {
                    const tronconId = feature.get('id');  // Ensure 'id' is the property used for tronçon IDs
                    return selectedItinerary?.troncons.includes(tronconId)
                        ? new Style({
                            stroke: new Stroke({
                                color: 'blue',  // Highlight selected tronçons
                                width: 3,
                            }),
                        })
                        : new Style({
                            stroke: new Stroke({
                                color: 'red',  // Default color of other tronçons
                                width: 2,
                            }),
                        });
                },
            });

            mapRef.current = new OLMap({
                target: 'MapComponent',  // The ID of the map container
                layers: [
                    new TileLayer({
                        source: new XYZ({
                            url: 'http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',  // Satellite layer from Google Maps
                        }),
                    }),
                    vectorLayerRef.current,
                ],
                view: new View({
                    center: [-612629.0, 4283762.8],  // Center the map on your area of interest
                    zoom: 14,
                }),
            });
        }
    }, []);

    useEffect(() => {
        if (selectedItinerary && vectorLayerRef.current) {
            const features = vectorLayerRef.current.getSource().getFeatures();
            console.log('All features:', features);
            console.log('Selected tronçons:', selectedItinerary.troncons);
    
            features.forEach((feature) => {
                const tronconId = feature.get('id');
                console.log('Feature ID:', tronconId);
                
                // Check if the troncon ID is in the selected itinerary
                feature.setStyle(
                    selectedItinerary.troncons.includes(tronconId)
                        ? new Style({
                            stroke: new Stroke({
                                color: 'blue',  // Highlight selected tronçons
                                width: 3,
                            }),
                        })
                        : new Style({
                            stroke: new Stroke({
                                color: 'red',  // Other tronçons remain red
                                width: 2,
                            }),
                        })
                );
            });
            vectorLayerRef.current.getSource().changed();  // Refresh the layer
        }
    }, [selectedItinerary]);
    

    return <div id="MapComponent" style={{ width: '100%', height: '400px' }}></div>;
};

export default Map;

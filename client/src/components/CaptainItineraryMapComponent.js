import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import GeoJSON from 'ol/format/GeoJSON';
import Map from 'ol/Map';
import View from 'ol/View';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, Vector as VectorSource } from 'ol/source';
import { Style, Stroke } from 'ol/style';

const CaptainItineraryMapComponent = ({ selectedItinerary }) => {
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
                    const tronconId = feature.get('id'); // Ensure 'id' is the property used for tronçon IDs
                    if (selectedItinerary?.troncons.includes(tronconId)) {
                        return new Style({
                            stroke: new Stroke({
                                color: 'blue', // Color of selected tronçons
                                width: 3,
                            }),
                        });
                    } else {
                        return new Style({
                            stroke: new Stroke({
                                color: 'red', // Default color of other tronçons
                                width: 2,
                            }),
                        });
                    }
                },
            });

            mapRef.current = new Map({
                target: 'CaptainItineraryMap', // The ID of the map container
                layers: [
                    new TileLayer({
                        source: new XYZ({
                            url: 'http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
                        }),
                    }),
                    vectorLayerRef.current,
                ],
                view: new View({
                    center: [-612629.0, 4283762.8],  // Coordinates should center your map on the desired area
                    zoom: 14,
                }),
            });
        }
    }, [selectedItinerary]);

    useEffect(() => {
        if (selectedItinerary && vectorLayerRef.current) {
            const features = vectorLayerRef.current.getSource().getFeatures();
            features.forEach((feature) => {
                const tronconId = feature.get('id');
                feature.setStyle(
                    selectedItinerary.troncons.includes(tronconId)
                        ? new Style({
                            stroke: new Stroke({
                                color: 'blue', // Highlight selected tronçons
                                width: 3,
                            }),
                        })
                        : new Style({
                            stroke: new Stroke({
                                color: 'red', // Other tronçons stay red
                                width: 2,
                            }),
                        })
                );
            });
            vectorLayerRef.current.getSource().changed();  // Refresh the map
        }
    }, [selectedItinerary]);

    return <div id="CaptainItineraryMap" style={{ width: '100%', height: '300px' }}></div>;
};

export default CaptainItineraryMapComponent;

import React, { useEffect, useRef,useState } from 'react';

import 'ol/ol.css';
import GeoJSON from 'ol/format/GeoJSON';
import Map from 'ol/Map';
import View from 'ol/View';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, Vector as VectorSource } from 'ol/source';
import { Select } from 'ol/interaction';
import { Style, Stroke } from 'ol/style';

export default function MapEdit({ selectedTroncons, onTronconSelect, resetTroncons }) {
    const mapRef = useRef(null);
    const vectorLayerRef = useRef(null);
    const selectInteractionRef = useRef(null);

    useEffect(() => {
       





        if (!mapRef.current) {
            const geojsonUrl = '/reseau_routier_wgs84.geojson';

            const vectorSource = new VectorSource({
                url: geojsonUrl,
                format: new GeoJSON(),
            });

            vectorLayerRef.current = new VectorLayer({
                source: vectorSource,
                style: (feature) => {
                    // Example usage to select a feature with ID 1
                    const tronconId = feature.get('id');
                    if (selectedTroncons.includes(tronconId)) {
                        return new Style({
                            stroke: new Stroke({
                                color: 'blue', // Color of selected tronçons
                                width: 3,
                            }),
                        });
                    } else {
                        return new Style({
                            stroke: new Stroke({
                                color: 'red', // Color of other tronçons
                                width: 3,
                            }),
                        });
                    }
                },
            });

            mapRef.current = new Map({
                target: 'MapEdit',
                layers: [
                    new TileLayer({
                        source: new XYZ({
                            url: 'http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
                        }),
                    }),
                    vectorLayerRef.current,
                ],
                view: new View({
                    center: [-612629.0, 4283762.8],
                    zoom: 14,
                }),
            });

            const select = new Select();
            mapRef.current.addInteraction(select);
            selectInteractionRef.current = select;

            select.on('select', function (e) {
                const selectedFeature = e.selected[0];
                const deselectedFeature = e.deselected[0];

                if (selectedFeature) {
                    const tronconId = selectedFeature.get('id');
                    onTronconSelect(tronconId, 'add');
                }

                if (deselectedFeature) {
                    const tronconId = deselectedFeature.get('id');
                    onTronconSelect(tronconId, 'remove');
                }
            });
        }
    }, [onTronconSelect]);

    useEffect(() => {
        if (selectedTroncons && vectorLayerRef.current && selectInteractionRef.current) {
            const features = vectorLayerRef.current.getSource().getFeatures();
            selectInteractionRef.current.getFeatures().clear();

            features.forEach((feature) => {
                const tronconId = feature.get('id');
                if (selectedTroncons.includes(tronconId)) {
                    selectInteractionRef.current.getFeatures().push(feature);
                }
            });
            vectorLayerRef.current.getSource().changed(); // Ensure styles are updated
        }
    }, [selectedTroncons]);

    useEffect(() => {
        if (resetTroncons && vectorLayerRef.current && selectInteractionRef.current) {
            // Clear the selection
            selectInteractionRef.current.getFeatures().clear();

            // Reset the styles by triggering a change
            vectorLayerRef.current.getSource().forEachFeature((feature) => {
                feature.setStyle(new Style({
                    stroke: new Stroke({
                        color: 'red', // Reset to the default red color
                        width: 3,
                    }),
                }));
            });

            vectorLayerRef.current.getSource().changed(); // Ensure the map is re-rendered
        }
    }, [resetTroncons]);

    return (
        <div id="MapEdit" style={{ width: '100%', height: '300px' }}></div>
    );
}

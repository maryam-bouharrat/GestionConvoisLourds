// src/components/MapAdd.js
import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import GeoJSON from 'ol/format/GeoJSON';
import Map from 'ol/Map';
import View from 'ol/View';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, OSM, Vector as VectorSource } from 'ol/source';
import { Select } from 'ol/interaction';
import { Style, Stroke } from 'ol/style';

export default function MapAdd({ onTronconSelect }) {
    const mapRef = useRef(null); // Use useRef to keep track of the map instance

    useEffect(() => {
        if (!mapRef.current) { // Only initialize the map if it doesn't already exist
            const geojsonUrl = '/reseau_routier_wgs84.geojson';

            const vectorSource = new VectorSource({
                url: geojsonUrl,
                format: new GeoJSON(),
            });

            const vectorLayer = new VectorLayer({
                source: vectorSource,
                style: new Style({
                    stroke: new Stroke({
                        color: 'red', // Set the stroke color to red
                        width: 3, // Set the stroke width (thickness)
                    }),
                }),
            });

            mapRef.current = new Map({
                target: 'MapAdd',
                layers: [
                    new TileLayer({
                        source: new XYZ({
                            url: 'http://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
                        }),
                    }),
                    vectorLayer,
                ],
                view: new View({
                    center: [-612629.0, 4283762.8], // Coordinates for the desired center
                    zoom: 14,
                }),
            });

            const select = new Select();
            mapRef.current.addInteraction(select);

            select.on('select', function (e) {
                const selectedFeature = e.selected[0];
                if (selectedFeature) {
                    const tronconId = selectedFeature.get('id'); // Fetch the id from the properties
                    const properties = selectedFeature.getProperties(); // Get all properties of the selected feature

                    // Pass the selected tronçon's ID and properties to the parent component
                    onTronconSelect(tronconId, properties);
                }
            });
        }
    }, [onTronconSelect]); // Add dependencies to control when this useEffect is triggered

    return (
        <div id="MapAdd" style={{ width: '100%', height: '300px' }}></div>
    );
}

import React, { useEffect, useRef } from 'react';
import 'ol/ol.css';
import GeoJSON from 'ol/format/GeoJSON';
import Map from 'ol/Map';
import View from 'ol/View';
import { Tile as TileLayer, Vector as VectorLayer } from 'ol/layer';
import { XYZ, Vector as VectorSource } from 'ol/source';
import { Select } from 'ol/interaction';
import Stroke from 'ol/style/Stroke';
import Style from 'ol/style/Style';

export default function MapComponent({ itineraries, selectedItinerary, onTronconSelect }) {
    const mapRef = useRef(null); 
    const vectorLayerRef = useRef(null); 
    const selectInteractionRef = useRef(null); 

    useEffect(() => {
        if (!mapRef.current) {
            console.log("Initializing map...");

            const geojsonUrl = '/reseau_routier_wgs84.geojson';

            const vectorSource = new VectorSource({
                url: geojsonUrl,
                format: new GeoJSON(),
            });

            vectorLayerRef.current = new VectorLayer({
                source: vectorSource,
                style: new Style({
                    stroke: new Stroke({
                        color: 'red',
                        width: 2,
                    }),
                }),
            });

            mapRef.current = new Map({
                target: 'map',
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
                    onTronconSelect(tronconId, 'add'); // Indique qu'on ajoute un tronçon
                }

                if (deselectedFeature) {
                    const tronconId = deselectedFeature.get('id');
                    onTronconSelect(tronconId, 'remove'); // Indique qu'on enlève un tronçon
                }
            });
        }
    }, [onTronconSelect]);

    useEffect(() => {
        if (selectedItinerary && vectorLayerRef.current && selectInteractionRef.current) {
            const selectedTroncons = selectedItinerary.troncons;
            const features = vectorLayerRef.current.getSource().getFeatures();

            selectInteractionRef.current.getFeatures().clear();

            features.forEach((feature) => {
                const tronconId = feature.get('id');
                if (selectedTroncons.includes(tronconId)) {
                    selectInteractionRef.current.getFeatures().push(feature);
                }
            });
        }
    }, [selectedItinerary]);

    return (
        <div id="map" style={{ width: '100%', height: '400px' }}></div>
    );
}

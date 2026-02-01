import React from 'react';

export default function ItineraryList({ itineraries }) {
    return (
        <div>
            <h3>Liste des Itinéraires</h3>
            <ul>
                {itineraries.map((itinerary, index) => (
                    <li key={index}>
                        {/* Display itinerary details */}
                        Itinéraire {index + 1}: {itinerary.type_flux} - {itinerary.capacite} - {itinerary.largeur}
                        {/* Add buttons for editing or deleting */}
                    </li>
                ))}
            </ul>
        </div>
    );
}

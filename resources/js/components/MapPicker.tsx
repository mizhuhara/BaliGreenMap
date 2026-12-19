import * as maplibregl from 'maplibre-gl';
import { useEffect, useRef } from 'react';

interface MapPickerProps {
    latitude: string;
    longitude: string;
    onChange: (lat: string, lng: string) => void;
    heightClass?: string;
}

const BALI_CENTER: [number, number] = [115.188919, -8.409518];

export function MapPicker({ latitude, longitude, onChange, heightClass = 'h-72' }: MapPickerProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const markerRef = useRef<maplibregl.Marker | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        if (!containerRef.current) return;

        const parsedLat = Number.parseFloat(latitude);
        const parsedLng = Number.parseFloat(longitude);
        const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
        const initialCenter: [number, number] = hasCoords ? [parsedLng, parsedLat] : BALI_CENTER;

        const map = new maplibregl.Map({
            container: containerRef.current,
            style: 'https://tiles.openfreemap.org/styles/liberty',
            center: initialCenter,
            zoom: hasCoords ? 14 : 9.5,
            maxBounds: [
                [114.2, -9.05],
                [115.95, -7.9],
            ],
        });

        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

        const marker = new maplibregl.Marker({ draggable: true, color: '#1B4332' });
        if (hasCoords) {
            marker.setLngLat(initialCenter).addTo(map);
        }

        marker.on('dragend', () => {
            const pos = marker.getLngLat();
            onChangeRef.current(pos.lat.toFixed(7), pos.lng.toFixed(7));
        });

        map.on('click', (e: maplibregl.MapMouseEvent) => {
            const { lat, lng } = e.lngLat;
            marker.setLngLat([lng, lat]).addTo(map);
            onChangeRef.current(lat.toFixed(7), lng.toFixed(7));
        });

        mapRef.current = map;
        markerRef.current = marker;

        return () => {
            map.remove();
            mapRef.current = null;
            markerRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const marker = markerRef.current;
        if (!map || !marker) return;

        const parsedLat = Number.parseFloat(latitude);
        const parsedLng = Number.parseFloat(longitude);
        if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
            marker.setLngLat([parsedLng, parsedLat]).addTo(map);
        }
    }, [latitude, longitude]);

    return (
        <div className="space-y-1.5">
            <div ref={containerRef} className={`w-full overflow-hidden rounded-lg border border-line ${heightClass}`} />
            <p className="text-[11px] text-ink-subtle">
                Klik langsung pada peta atau geser pin untuk menentukan koordinat akurat di wilayah Bali.
            </p>
        </div>
    );
}

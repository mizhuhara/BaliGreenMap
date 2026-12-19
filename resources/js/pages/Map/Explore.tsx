import { Head, Link } from '@inertiajs/react';
import * as maplibregl from 'maplibre-gl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CategoryIcon } from '../../components/CategoryIcon';
import { DemoBadge, LocationStatusBadge } from '../../components/StatusBadge';
import { PublicLayout } from '../../layouts/PublicLayout';
import type { LocationStatus } from '../../types';

interface MapCategory {
    id: number;
    name: string;
    slug: string;
    icon_name: string;
    marker_color: string;
}

interface MapRegency {
    id: number;
    name: string;
    slug: string;
    area_type: string;
    center_lat: number;
    center_lng: number;
    default_zoom: number;
}

interface GeoProperties {
    id: number;
    name: string;
    slug: string;
    address: string;
    operating_hours: string | null;
    status: LocationStatus;
    is_demo: boolean;
    category_id: number;
    category_name: string;
    category_slug: string;
    icon_name: string;
    marker_color: string;
    regency_id: number;
    regency_name: string;
    regency_slug: string;
    thumbnail_url: string | null;
}

interface GeoFeature {
    type: 'Feature';
    geometry: {
        type: 'Point';
        coordinates: [number, number];
    };
    properties: GeoProperties;
}

interface ExploreProps {
    categories: MapCategory[];
    regencies: MapRegency[];
    initialFilters: {
        q?: string | null;
        category?: string | null;
        regency?: string | null;
    };
}

const BALI_CENTER: [number, number] = [115.188919, -8.409518];
const BALI_ZOOM = 9.4;

export default function Explore({ categories, regencies, initialFilters }: ExploreProps) {
    const [search, setSearch] = useState(initialFilters.q ?? '');
    const [selectedCategory, setSelectedCategory] = useState(initialFilters.category ?? '');
    const [selectedRegency, setSelectedRegency] = useState(initialFilters.regency ?? '');
    const [features, setFeatures] = useState<GeoFeature[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeId, setActiveId] = useState<number | null>(null);
    const [mobileListOpen, setMobileListOpen] = useState(false);

    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);
    const markersRef = useRef<Map<number, { marker: maplibregl.Marker; popup: maplibregl.Popup }>>(new Map());

    const fetchLocations = useCallback(async (q: string, category: string, regency: string) => {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category) params.set('category', category);
        if (regency) params.set('regency', regency);

        try {
            const url = `/api/locations/geojson${params.toString() ? `?${params.toString()}` : ''}`;
            const res = await fetch(url, { headers: { Accept: 'application/json' } });
            if (!res.ok) throw new Error('Gagal memuat data lokasi peta.');
            const payload = (await res.json()) as { features: GeoFeature[] };
            setFeatures(payload.features ?? []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat peta.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void fetchLocations(search, selectedCategory, selectedRegency);
        }, 220);
        return () => window.clearTimeout(timer);
    }, [search, selectedCategory, selectedRegency, fetchLocations]);

    useEffect(() => {
        if (!mapContainerRef.current) return;

        const map = new maplibregl.Map({
            container: mapContainerRef.current,
            style: 'https://tiles.openfreemap.org/styles/liberty',
            center: BALI_CENTER,
            zoom: BALI_ZOOM,
            maxBounds: [
                [114.1, -9.1],
                [116.05, -7.85],
            ],
        });

        map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
        mapRef.current = map;

        return () => {
            markersRef.current.forEach(({ marker }) => marker.remove());
            markersRef.current.clear();
            map.remove();
            mapRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;

        markersRef.current.forEach(({ marker }) => marker.remove());
        markersRef.current.clear();

        features.forEach((feature) => {
            const { properties: p, geometry } = feature;

            const el = document.createElement('button');
            el.type = 'button';
            el.title = p.name;
            el.style.backgroundColor = p.marker_color || '#2D6A4F';
            el.style.width = '30px';
            el.style.height = '30px';
            el.style.borderRadius = '9999px';
            el.style.border = '2.5px solid #FFFFFF';
            el.style.boxShadow = '0 2px 6px rgba(15,41,30,0.32)';
            el.style.cursor = 'pointer';
            el.style.display = 'flex';
            el.style.alignItems = 'center';
            el.style.justifyContent = 'center';
            el.style.transition = 'transform 120ms ease';
            el.innerHTML = `<span style="width:8px;height:8px;border-radius:9999px;background:#FFFFFF;display:block;"></span>`;

            const popupNode = document.createElement('div');
            popupNode.style.minWidth = '220px';
            popupNode.style.fontFamily = "'Plus Jakarta Sans', system-ui, sans-serif";

            const badge = document.createElement('div');
            badge.style.display = 'flex';
            badge.style.alignItems = 'center';
            badge.style.gap = '6px';
            badge.style.marginBottom = '4px';

            const catSpan = document.createElement('span');
            catSpan.textContent = p.category_name;
            catSpan.style.fontSize = '11px';
            catSpan.style.fontWeight = '600';
            catSpan.style.color = p.marker_color || '#1B4332';
            badge.appendChild(catSpan);

            if (p.is_demo) {
                const demoSpan = document.createElement('span');
                demoSpan.textContent = 'DEMO';
                demoSpan.style.fontSize = '9px';
                demoSpan.style.fontWeight = '700';
                demoSpan.style.padding = '1px 5px';
                demoSpan.style.borderRadius = '4px';
                demoSpan.style.background = '#F7EDE5';
                demoSpan.style.color = '#9C6644';
                badge.appendChild(demoSpan);
            }

            const title = document.createElement('div');
            title.textContent = p.name;
            title.style.fontSize = '13px';
            title.style.fontWeight = '700';
            title.style.color = '#141E18';
            title.style.marginBottom = '4px';

            const addr = document.createElement('div');
            addr.textContent = p.address;
            addr.style.fontSize = '11px';
            addr.style.color = '#4A5750';
            addr.style.marginBottom = '10px';
            addr.style.lineHeight = '1.35';

            const link = document.createElement('a');
            link.href = `/locations/${encodeURIComponent(p.slug)}`;
            link.textContent = 'Lihat Detail Lokasi →';
            link.style.display = 'inline-block';
            link.style.fontSize = '11px';
            link.style.fontWeight = '600';
            link.style.color = '#FFFFFF';
            link.style.background = '#1B4332';
            link.style.padding = '6px 10px';
            link.style.borderRadius = '6px';
            link.style.textDecoration = 'none';

            popupNode.appendChild(badge);
            popupNode.appendChild(title);
            popupNode.appendChild(addr);
            popupNode.appendChild(link);

            const popup = new maplibregl.Popup({ offset: 18, maxWidth: '280px' }).setDOMContent(popupNode);

            const marker = new maplibregl.Marker({ element: el })
                .setLngLat(geometry.coordinates)
                .setPopup(popup)
                .addTo(map);

            el.addEventListener('click', () => {
                setActiveId(p.id);
            });

            markersRef.current.set(p.id, { marker, popup });
        });
    }, [features]);

    function handleRegencyChange(slug: string) {
        setSelectedRegency(slug);
        const map = mapRef.current;
        if (!map) return;

        if (!slug) {
            map.flyTo({ center: BALI_CENTER, zoom: BALI_ZOOM, duration: 700 });
            return;
        }
        const reg = regencies.find((r) => r.slug === slug);
        if (reg) {
            map.flyTo({
                center: [reg.center_lng, reg.center_lat],
                zoom: reg.default_zoom,
                duration: 700,
            });
        }
    }

    function handleResetMap() {
        setSearch('');
        setSelectedCategory('');
        setSelectedRegency('');
        setActiveId(null);
        mapRef.current?.flyTo({ center: BALI_CENTER, zoom: BALI_ZOOM, duration: 700 });
    }

    function focusFeature(feature: GeoFeature) {
        setActiveId(feature.properties.id);
        setMobileListOpen(false);
        const map = mapRef.current;
        if (!map) return;

        map.flyTo({
            center: feature.geometry.coordinates,
            zoom: 14.5,
            duration: 600,
        });

        markersRef.current.forEach(({ popup }, id) => {
            if (id === feature.properties.id) {
                popup.addTo(map);
            } else {
                popup.remove();
            }
        });
    }

    return (
        <PublicLayout fullBleed>
            <Head title="Peta Interaktif Bali — Bali Green Map" />

            <div className="relative flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-canvas">
                <aside
                    className={`absolute inset-y-0 left-0 z-30 flex w-full max-w-sm flex-col border-r border-line bg-surface transition-transform lg:static lg:z-10 lg:w-96 lg:translate-x-0 ${
                        mobileListOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    <div className="border-b border-line p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-base font-bold text-ink">Peta Fasilitas Bali</h1>
                                <p className="text-[11px] text-ink-muted">
                                    {loading ? 'Memuat lokasi...' : `${features.length} fasilitas ditemukan`}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleResetMap}
                                    className="rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink-muted transition hover:border-forest-700 hover:text-forest-900"
                                >
                                    Reset
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMobileListOpen(false)}
                                    className="rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink lg:hidden"
                                >
                                    Tutup
                                </button>
                            </div>
                        </div>

                        <div className="mt-3 space-y-2.5">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau alamat lokasi..."
                                className="block w-full rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-forest-700 focus:bg-surface focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                            />

                            <select
                                aria-label="Filter kabupaten atau kota"
                                value={selectedRegency}
                                onChange={(e) => handleRegencyChange(e.target.value)}
                                className="block w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink focus:border-forest-700 focus:ring-2 focus:ring-forest-700/20 focus:outline-none"
                            >
                                <option value="">Semua Kabupaten / Kota (Bali)</option>
                                {regencies.map((reg) => (
                                    <option key={reg.id} value={reg.slug}>
                                        {reg.name}
                                    </option>
                                ))}
                            </select>

                            <div className="flex gap-1.5 overflow-x-auto pb-1">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory('')}
                                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                        selectedCategory === ''
                                            ? 'border-forest-900 bg-forest-900 text-white'
                                            : 'border-line bg-surface text-ink-muted hover:border-forest-700'
                                    }`}
                                >
                                    Semua
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedCategory(selectedCategory === cat.slug ? '' : cat.slug)
                                        }
                                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                                            selectedCategory === cat.slug
                                                ? 'border-transparent text-white'
                                                : 'border-line bg-surface text-ink-muted hover:border-forest-700'
                                        }`}
                                        style={
                                            selectedCategory === cat.slug
                                                ? { backgroundColor: cat.marker_color }
                                                : undefined
                                        }
                                    >
                                        <span
                                            className="h-2 w-2 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    selectedCategory === cat.slug ? '#FFFFFF' : cat.marker_color,
                                            }}
                                        />
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 space-y-2 overflow-y-auto p-3">
                        {error ? (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center text-xs text-red-700">
                                <p className="font-semibold">{error}</p>
                                <button
                                    type="button"
                                    onClick={() => void fetchLocations(search, selectedCategory, selectedRegency)}
                                    className="mt-2 rounded-md border border-red-300 bg-white px-3 py-1 font-medium text-red-700"
                                >
                                    Coba Lagi
                                </button>
                            </div>
                        ) : loading ? (
                            <div className="space-y-2">
                                {[1, 2, 3, 4].map((n) => (
                                    <div
                                        key={n}
                                        className="h-24 animate-pulse rounded-lg border border-line bg-canvas"
                                    />
                                ))}
                            </div>
                        ) : features.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-line bg-canvas p-6 text-center">
                                <p className="text-xs font-semibold text-ink">Tidak ada fasilitas yang cocok.</p>
                                <p className="mt-1 text-[11px] text-ink-muted">
                                    Coba ubah kata kunci atau reset filter kategori &amp; wilayah.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleResetMap}
                                    className="mt-3 rounded-lg bg-forest-900 px-3 py-1.5 text-[11px] font-semibold text-white"
                                >
                                    Reset Filter
                                </button>
                            </div>
                        ) : (
                            features.map((feature) => {
                                const p = feature.properties;
                                const selected = activeId === p.id;
                                return (
                                    <div
                                        key={p.id}
                                        className={`rounded-xl border p-3.5 transition ${
                                            selected
                                                ? 'border-forest-700 bg-forest-50'
                                                : 'border-line bg-surface hover:border-forest-600'
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => focusFeature(feature)}
                                            className="w-full text-left"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
                                                        style={{ backgroundColor: p.marker_color }}
                                                    >
                                                        <CategoryIcon name={p.icon_name} className="h-3.5 w-3.5" />
                                                    </span>
                                                    <span className="text-[11px] font-semibold text-ink-muted">
                                                        {p.category_name}
                                                    </span>
                                                </div>
                                                {p.is_demo ? <DemoBadge /> : null}
                                            </div>
                                            <h2 className="mt-2 text-sm font-bold text-ink">{p.name}</h2>
                                            <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-muted">
                                                {p.address}
                                            </p>
                                        </button>
                                        <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2">
                                            <div className="flex items-center gap-2">
                                                <LocationStatusBadge status={p.status} />
                                                <span className="text-[10px] text-ink-subtle">{p.regency_name}</span>
                                            </div>
                                            <Link
                                                href={`/locations/${p.slug}`}
                                                className="text-[11px] font-semibold text-forest-800 hover:underline"
                                            >
                                                Detail →
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </aside>

                <div className="relative flex-1">
                    <div ref={mapContainerRef} className="h-full w-full" />

                    <div className="pointer-events-none absolute bottom-5 left-4 right-4 z-20 flex items-center justify-between gap-2 lg:left-auto lg:right-4">
                        <button
                            type="button"
                            onClick={() => setMobileListOpen(true)}
                            className="pointer-events-auto rounded-lg border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink shadow-sm lg:hidden"
                        >
                            Daftar Lokasi ({features.length})
                        </button>

                        <button
                            type="button"
                            onClick={handleResetMap}
                            className="pointer-events-auto rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-forest-900 shadow-sm transition hover:bg-forest-50"
                        >
                            Pusatkan ke Bali
                        </button>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}

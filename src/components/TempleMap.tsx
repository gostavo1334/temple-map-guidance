"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { getCategoryMeta } from "@/lib/categories";
import type { PlaceCategory, RouteResult, Temple } from "@/types/database";

interface TempleMapProps {
  temples: Temple[];
  selectedTemple: Temple | null;
  onSelectTemple: (temple: Temple) => void;
  userLocation: [number, number] | null;
  route: RouteResult | null;
  pickMode?: boolean;
  pickedLocation?: [number, number] | null;
  onPickLocation?: (lat: number, lng: number) => void;
}

const SIEM_REAP_CENTER: [number, number] = [13.432, 103.875];

function createPlaceIcon(active: boolean, category?: PlaceCategory) {
  const meta = getCategoryMeta(category);
  const bg = active ? meta.activePinColor : meta.pinColor;
  const symbol = meta.emoji;

  return L.divIcon({
    className: "custom-temple-pin",
    html: `<div style="
      width: ${active ? "34px" : "26px"};
      height: ${active ? "34px" : "26px"};
      border-radius: 9999px;
      background: ${bg};
      border: 3px solid #ffffff;
      box-shadow: 0 3px 10px rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: ${active ? "14px" : "11px"};
      font-weight: 700;
      transition: all 0.15s ease;
    ">${symbol}</div>`,
    iconSize: [active ? 34 : 26, active ? 34 : 26],
    iconAnchor: [active ? 17 : 13, active ? 17 : 13],
  });
}

function createUserIcon() {
  return L.divIcon({
    className: "custom-user-pin",
    html: `<div style="
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      background: #2563eb;
      border: 3px solid #ffffff;
      box-shadow: 0 0 0 4px rgba(37,99,235,0.25);
    "></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function createPickedPinIcon() {
  return L.divIcon({
    className: "custom-picked-pin",
    html: `<div style="
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      background: #e11d48;
      border: 3px solid #ffffff;
      box-shadow: 0 4px 14px rgba(225,29,72,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 18px;
      font-weight: 700;
    ">+</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

export function TempleMap({
  temples,
  selectedTemple,
  onSelectTemple,
  userLocation,
  route,
  pickMode = false,
  pickedLocation = null,
  onPickLocation,
}: TempleMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const pickModeRef = useRef(pickMode);
  const onPickLocationRef = useRef(onPickLocation);
  pickModeRef.current = pickMode;
  onPickLocationRef.current = onPickLocation;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: SIEM_REAP_CENTER,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    routeLayerRef.current = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (pickModeRef.current && onPickLocationRef.current) {
        onPickLocationRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update temple & user markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    temples.forEach((temple) => {
      const isActive = selectedTemple?.id === temple.id;
      const marker = L.marker([temple.latitude, temple.longitude], {
        icon: createPlaceIcon(isActive, temple.category ?? "temple"),
      });
      marker.bindTooltip(temple.name, { direction: "top", offset: [0, -14] });
      marker.on("click", () => onSelectTemple(temple));
      marker.addTo(layer);
    });

    if (userLocation) {
      L.marker(userLocation, { icon: createUserIcon() })
        .bindTooltip("Your Location", { direction: "top" })
        .addTo(layer);
    }

    if (pickedLocation) {
      L.marker(pickedLocation, { icon: createPickedPinIcon() })
        .bindTooltip("New Place Pin", { direction: "top", offset: [0, -14] })
        .addTo(layer);
    }
  }, [temples, selectedTemple, userLocation, pickedLocation, onSelectTemple]);

  // Draw route polyline
  useEffect(() => {
    const map = mapRef.current;
    const layer = routeLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (route && route.coordinates.length > 1) {
      const polyline = L.polyline(route.coordinates, {
        color: "#b45309",
        weight: 5,
        opacity: 0.85,
      }).addTo(layer);

      map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    }
  }, [route]);

  return <div ref={containerRef} className="h-full w-full" />;
}

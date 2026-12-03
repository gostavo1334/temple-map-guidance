"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import type { RouteResult, Temple } from "@/types/database";

interface TempleMapProps {
  temples: Temple[];
  selectedTemple: Temple | null;
  onSelectTemple: (temple: Temple) => void;
  userLocation: [number, number] | null;
  route: RouteResult | null;
}

const SIEM_REAP_CENTER: [number, number] = [13.432, 103.875];

function createTempleIcon(active: boolean) {
  return L.divIcon({
    className: "custom-temple-pin",
    html: `<div style="
      width: ${active ? "34px" : "26px"};
      height: ${active ? "34px" : "26px"};
      border-radius: 9999px;
      background: ${active ? "#b45309" : "#d97706"};
      border: 3px solid #ffffff;
      box-shadow: 0 3px 10px rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: ${active ? "14px" : "11px"};
      font-weight: 700;
      transition: all 0.15s ease;
    ">⛩</div>`,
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

export function TempleMap({
  temples,
  selectedTemple,
  onSelectTemple,
  userLocation,
  route,
}: TempleMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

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
        icon: createTempleIcon(isActive),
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
  }, [temples, selectedTemple, userLocation, onSelectTemple]);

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

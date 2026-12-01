import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { getActiveMapStyle, tileUrlForStyle, type LookupResult, type MapStyleId } from './api'

declare global {
  interface Window {
    L?: any
  }
}

export type MapPoint = { lat: number, lon: number }
export type MapControlAction = 'pan-up' | 'pan-down' | 'pan-left' | 'pan-right' | 'zoom-in' | 'zoom-out' | 'reset'
export const MapPolicyReadyContext = createContext(false)

export function pointFor(item?: LookupResult): MapPoint | null {
  const lat = Number(item?.latitude)
  const lon = Number(item?.longitude)
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null
}

export function useBackgroundMap(point: MapPoint | null, afterReset?: (map: any, point: MapPoint) => void) {
  const policyReady = useContext(MapPolicyReadyContext)
  const [map, setMap] = useState<any>(null)
  const instance = useRef<any>(null)
  const tiles = useRef<any>(null)

  useEffect(() => () => {
    // Leaflet's CSS zoom timer can fire after remove() has destroyed the map pane.
    instance.current?._onZoomTransitionEnd()
    instance.current?.remove()
    instance.current = null
    tiles.current = null
  }, [])

  useEffect(() => {
    if (!policyReady || !point || instance.current) return
    const initialize = () => {
      const container = document.getElementById('map-bg')
      if (!window.L || !container || instance.current) return
      const next = window.L.map(container, {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
        touchZoom: false,
        zoomSnap: 0,
        minZoom: 1,
        inertia: false,
        fadeAnimation: true,
        zoomAnimation: true,
      })
      instance.current = next
      tiles.current = window.L.tileLayer(tileUrlForStyle(getActiveMapStyle()), {
        updateWhenIdle: false,
        keepBuffer: 3,
        maxZoom: 19,
      }).addTo(next)
      setMap(next)
    }

    if (window.L) {
      initialize()
      return
    }
    let script = document.querySelector<HTMLScriptElement>('script[data-leaflet]')
    if (!script) {
      script = document.createElement('script')
      script.src = '/leaflet/leaflet.js'
      script.defer = true
      script.dataset.leaflet = 'true'
      script.addEventListener('error', () => script?.remove(), { once: true })
      document.body.appendChild(script)
    }
    script.addEventListener('load', initialize)
    return () => script.removeEventListener('load', initialize)
  }, [policyReady, point])

  useEffect(() => {
    const onStyle = (event: Event) => {
      const { detail } = event as CustomEvent<MapStyleId | { style: MapStyleId, theme?: 'dark' | 'light' }>
      const url = typeof detail === 'string' ? tileUrlForStyle(detail) : tileUrlForStyle(detail.style, detail.theme)
      tiles.current?.setUrl(url)
    }
    window.addEventListener('cnip-map-style-change', onStyle)
    return () => window.removeEventListener('cnip-map-style-change', onStyle)
  }, [])

  useEffect(() => {
    if (!map) return
    let resetTimer: number | undefined
    const onControl = (event: Event) => {
      const { detail: action } = event as CustomEvent<MapControlAction>
      switch (action) {
        case 'zoom-in':
          return map.zoomIn(1, { animate: true })
        case 'zoom-out':
          return map.zoomOut(1, { animate: true })
        case 'pan-up':
          return map.panBy([0, -140], { animate: true })
        case 'pan-down':
          return map.panBy([0, 140], { animate: true })
        case 'pan-left':
          return map.panBy([-140, 0], { animate: true })
        case 'pan-right':
          return map.panBy([140, 0], { animate: true })
        case 'reset':
          if (!point) return
          map.setView([point.lat, point.lon], 10, { animate: true })
          window.clearTimeout(resetTimer)
          if (afterReset) resetTimer = window.setTimeout(() => afterReset(map, point), 260)
      }
    }
    window.addEventListener('cnip-map-control', onControl)
    return () => {
      window.removeEventListener('cnip-map-control', onControl)
      window.clearTimeout(resetTimer)
    }
  }, [map, point, afterReset])

  return map
}

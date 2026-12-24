import { onMounted, ref } from "vue";
import { blueMapUrl } from "../blueMap.js";
import { MAP_LOCATIONS } from "../data/mapLocations.js";
import { prefs } from "../preferences.js";

const coordsByUrl = new Map(Object.values(MAP_LOCATIONS).map(loc => [loc.u, loc.c]));

export function useMapLink() {
  const mounted = ref(false);
  onMounted(() => { mounted.value = true; });
  return (to: string, coords?: string) => {
    const href = mounted.value && prefs.blueMap && to.startsWith("/maps/")
      ? blueMapUrl(coords ?? coordsByUrl.get(to) ?? "", prefs.mapView)
      : undefined;
    return href
      ? { href, target: "_blank", rel: "noopener noreferrer" }
      : { to };
  };
}

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon } from "leaflet";
import { MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import "leaflet/dist/leaflet.css";

// Fix for default marker icon in React-Leaflet
const customIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface CompanyMapProps {
  latitude: number;
  longitude: number;
  companyName: string;
  address?: string;
  onDirectionsClick?: () => void;
}

// Component to recenter map when coordinates change
const MapController = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  
  return null;
};

const CompanyMap = ({ latitude, longitude, companyName, address, onDirectionsClick }: CompanyMapProps) => {
  const position: [number, number] = [latitude, longitude];

  return (
    <div className="rounded-xl overflow-hidden border border-border shadow-lg">
      <div className="h-[300px] md:h-[400px] relative">
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={false}
          className="h-full w-full z-0"
          style={{ background: "hsl(var(--muted))" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} icon={customIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-semibold text-foreground mb-1">{companyName}</h3>
                {address && (
                  <p className="text-sm text-muted-foreground">{address}</p>
                )}
              </div>
            </Popup>
          </Marker>
          <MapController center={position} />
        </MapContainer>
      </div>
      
      {/* Map footer with directions button */}
      <div className="p-4 bg-card border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span className="line-clamp-1">{address || "Localização aproximada"}</span>
        </div>
        {onDirectionsClick && (
          <Button
            size="sm"
            variant="outline"
            onClick={onDirectionsClick}
            className="shrink-0 gap-2"
          >
            <Navigation className="h-4 w-4" />
            Rotas
          </Button>
        )}
      </div>
    </div>
  );
};

export default CompanyMap;

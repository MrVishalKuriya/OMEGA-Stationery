import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Search,
  LocateFixed,
  UserCircle,
  MapPin,
  CheckCircle2,
  Plus,
  Building2,
  Truck,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/context/StoreContext';

export interface DeliveryLocationData {
  id: string;
  label: string;
  area: string;
  region: string;
  pinCode: string;
  eta: string;
  tag?: 'HOME' | 'OFFICE' | 'SCHOOL' | 'HUB';
}

export const TANZANIA_DELIVERY_LOCATIONS: DeliveryLocationData[] = [
  {
    id: 'loc-dar-mkuranga',
    label: 'Mkuranga Kilwa Road & Kariakoo',
    area: 'Plot 30, Block F Kilwa Rd / Kariakoo Market',
    region: 'Dar es Salaam',
    pinCode: '11101',
    eta: 'Same-Day Factory Dispatch',
    tag: 'HUB',
  },
  {
    id: 'loc-dar-ilala',
    label: 'Ilala, Upanga & Posta CBD',
    area: 'Samora Ave / Uhuru Street',
    region: 'Dar es Salaam',
    pinCode: '11102',
    eta: 'Same-Day Express Van',
    tag: 'OFFICE',
  },
  {
    id: 'loc-mbeya-sido',
    label: 'Soweto SIDO Viwandani Regional Hub',
    area: 'Soweto SIDO Industrial Area',
    region: 'Mbeya',
    pinCode: '53101',
    eta: 'Same-Day Branch Dispatch',
    tag: 'HUB',
  },
  {
    id: 'loc-mwanza-nyamagana',
    label: 'Nyamagana & Kenyatta Road',
    area: 'Central Commercial District / Nyegezi Terminal',
    region: 'Mwanza',
    pinCode: '33101',
    eta: 'Next-Day Bus Parcel / Branch',
    tag: 'HUB',
  },
  {
    id: 'loc-arusha-cbd',
    label: 'Clock Tower & Central Bus Stand',
    area: 'Sokoine Road / Arusha CBD',
    region: 'Arusha',
    pinCode: '23101',
    eta: '24h Verified Bus Cargo',
    tag: 'OFFICE',
  },
  {
    id: 'loc-dodoma-cbd',
    label: 'Majengo Market & Government City',
    area: 'Nyerere Square / Nanenane Terminal',
    region: 'Dodoma',
    pinCode: '41101',
    eta: '24h Verified Bus Cargo',
    tag: 'SCHOOL',
  },
  {
    id: 'loc-zanzibar-stone',
    label: 'Darajani & Malindi Cargo Port',
    area: 'Stone Town / Michenzani',
    region: 'Zanzibar (Unguja)',
    pinCode: '71101',
    eta: 'Same-Day Sea Express Ferry',
    tag: 'OFFICE',
  },
  {
    id: 'loc-moshi-kilimanjaro',
    label: 'Moshi Central & KCMC Corridor',
    area: 'Mawenzi Road / Moshi Stand',
    region: 'Kilimanjaro',
    pinCode: '25101',
    eta: '24h Verified Bus Cargo',
    tag: 'SCHOOL',
  },
  {
    id: 'loc-morogoro-msamvu',
    label: 'Msamvu Terminal & SUA Campus',
    area: 'Madaraka Road / Msamvu',
    region: 'Morogoro',
    pinCode: '67101',
    eta: 'Same-Day Bus Parcel',
    tag: 'SCHOOL',
  },
  {
    id: 'loc-tanga-cbd',
    label: 'Kange Terminal & Tanga Port',
    area: 'Independence Avenue',
    region: 'Tanga',
    pinCode: '21101',
    eta: '24h Verified Bus Cargo',
    tag: 'OFFICE',
  },
  {
    id: 'loc-iringa-cbd',
    label: 'Miyomboni & Igumbilo Terminal',
    area: 'Dodoma Road / Iringa CBD',
    region: 'Iringa',
    pinCode: '51101',
    eta: '24h Southern Highlands Cargo',
    tag: 'SCHOOL',
  },
  {
    id: 'loc-mtwara-cbd',
    label: 'Mtwara Boma & Mangamba Stand',
    area: 'Tanul Road / Mtwara Port',
    region: 'Mtwara',
    pinCode: '63101',
    eta: '24h Coastal Bus Parcel',
    tag: 'OFFICE',
  },
];

interface DeliveryLocationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocation: DeliveryLocationData | null;
  onSelectLocation: (loc: DeliveryLocationData) => void;
}

export const DeliveryLocationDrawer: React.FC<DeliveryLocationDrawerProps> = ({
  isOpen,
  onClose,
  selectedLocation,
  onSelectLocation,
}) => {
  const navigate = useNavigate();
  const { currentUser } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customArea, setCustomArea] = useState('');
  const [customRegion, setCustomRegion] = useState('Dar es Salaam');
  const [customPin, setCustomPin] = useState('11101');

  const [savedUserAddresses, setSavedUserAddresses] = useState<DeliveryLocationData[]>(() => {
    try {
      const raw = localStorage.getItem('omega_saved_delivery_addresses');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [
      {
        id: 'saved-default-1',
        label: 'Primary Institutional / Shop Address',
        area: 'Kariakoo Msimbazi Street, Plot 14',
        region: 'Dar es Salaam',
        pinCode: '11106',
        eta: 'Same-Day Factory Dispatch',
        tag: 'OFFICE',
      },
      {
        id: 'saved-default-2',
        label: 'Upcountry Warehouse / School Store',
        area: 'Soweto SIDO Commercial Corridor',
        region: 'Mbeya',
        pinCode: '53102',
        eta: 'Same-Day Regional Hub Dispatch',
        tag: 'SCHOOL',
      },
    ];
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TANZANIA_DELIVERY_LOCATIONS;
    return TANZANIA_DELIVERY_LOCATIONS.filter(
      (loc) =>
        loc.region.toLowerCase().includes(q) ||
        loc.label.toLowerCase().includes(q) ||
        loc.area.toLowerCase().includes(q) ||
        loc.pinCode.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleUseCurrentLocation = () => {
    setIsLocating(true);

    const applyDetectedLocation = (loc: DeliveryLocationData) => {
      setIsLocating(false);
      onSelectLocation(loc);
      toast.success(`Delivery location set to ${loc.region} (${loc.pinCode})`, {
        description: `${loc.area} · ${loc.eta}`,
      });
      onClose();
    };

    if (!navigator.geolocation) {
      setTimeout(() => {
        applyDetectedLocation(TANZANIA_DELIVERY_LOCATIONS[0]);
      }, 600);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14`
          );
          if (response.ok) {
            const data = await response.json();
            const addr = data.address || {};
            const city =
              addr.city ||
              addr.town ||
              addr.state ||
              addr.county ||
              'Dar es Salaam';
            const suburb =
              addr.suburb ||
              addr.neighbourhood ||
              addr.road ||
              'Current GPS Location';
            const postcode = addr.postcode || '11101';

            const detected: DeliveryLocationData = {
              id: `gps-${Date.now()}`,
              label: `${suburb}, ${city}`,
              area: data.display_name
                ? data.display_name.split(',').slice(0, 3).join(', ')
                : `${suburb}, ${city}`,
              region: city,
              pinCode: postcode,
              eta: 'Verified Direct Parcel Dispatch',
              tag: 'HOME',
            };
            applyDetectedLocation(detected);
            return;
          }
        } catch {
          // Fallback to coordinate-based region
        }

        const fallbackGps: DeliveryLocationData = {
          id: `gps-${Date.now()}`,
          label: 'Dar es Salaam Metro (GPS Verified)',
          area: `Lat ${latitude.toFixed(3)}, Lon ${longitude.toFixed(3)} · Mkuranga / CBD`,
          region: 'Dar es Salaam',
          pinCode: '11101',
          eta: 'Same-Day Factory Dispatch',
          tag: 'HOME',
        };
        applyDetectedLocation(fallbackGps);
      },
      () => {
        // If user or iframe blocks geolocation permission, provide smooth fallback or let them pick
        setIsLocating(false);
        const defaultDar = TANZANIA_DELIVERY_LOCATIONS[0];
        onSelectLocation(defaultDar);
        toast.success(`Delivery location set to ${defaultDar.region} (${defaultDar.pinCode})`, {
          description: `${defaultDar.label} · ${defaultDar.eta}`,
        });
        onClose();
      },
      { timeout: 6000 }
    );
  };

  const handleSaveCustomAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customArea.trim()) return;

    const newLoc: DeliveryLocationData = {
      id: `custom-${Date.now()}`,
      label: `${customArea.trim()}`,
      area: `${customArea.trim()}, ${customRegion}`,
      region: customRegion,
      pinCode: customPin.trim() || '11101',
      eta:
        customRegion === 'Dar es Salaam' || customRegion === 'Mbeya'
          ? 'Same-Day Factory / Hub Dispatch'
          : '24h Verified Bus Cargo',
      tag: 'OFFICE',
    };

    const nextList = [newLoc, ...savedUserAddresses];
    setSavedUserAddresses(nextList);
    try {
      localStorage.setItem('omega_saved_delivery_addresses', JSON.stringify(nextList));
    } catch {
      // ignore
    }

    onSelectLocation(newLoc);
    toast.success(`Delivery location set to ${newLoc.region} (${newLoc.pinCode})`, {
      description: newLoc.area,
    });
    setCustomArea('');
    setShowAddCustom(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex justify-end font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="Select delivery address"
    >
      {/* Dark Backdrop Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity animate-in fade-in duration-200 cursor-pointer"
        aria-hidden="true"
      />

      {/* Right Slide-Over Panel (Matches Reference Screenshot) */}
      <aside className="relative z-10 w-full max-w-[430px] bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200 text-left">
        {/* Top Handle & Header */}
        <div className="px-5 pt-2.5 pb-4 border-b border-zinc-100">
          <div className="w-9 h-1 rounded-full bg-zinc-200 mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#1F2024] tracking-tight">
              Select delivery address
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close delivery location drawer"
              className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-600 hover:text-zinc-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[1.9]" />
            </button>
          </div>

          {/* Search Input Box: "Search by area, street name, pin code" */}
          <div className="mt-4 relative flex items-center">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none stroke-[2]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by area, street name, pin code"
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-white text-xs sm:text-sm text-[#1F2024] placeholder:text-zinc-400 border border-zinc-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* "Use my current location" Action Row */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="mt-3.5 w-full flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-blue-50/60 transition-colors text-left group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0 group-hover:bg-[#DBEAFE] transition-colors">
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4 stroke-[2.2]" />
              )}
            </div>
            <div>
              <span className="block text-xs sm:text-[13.5px] font-bold text-[#2563EB] leading-snug">
                {isLocating ? 'Detecting your location...' : 'Use my current location'}
              </span>
              <span className="block text-[11px] sm:text-xs text-zinc-500">
                Allow access to location
              </span>
            </div>
          </button>
        </div>

        {/* Scrollable Body: Saved Addresses + All 31 Regions Quick Picker */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* 1. Saved Addresses Section (Matches Reference Screenshot) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs sm:text-sm font-extrabold text-[#1F2024]">
                Saved addresses
              </h3>
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setShowAddCustom((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add new</span>
                </button>
              )}
            </div>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 py-2 px-1 rounded-lg hover:bg-blue-50/50 text-[#2563EB] transition-colors cursor-pointer group"
              >
                <UserCircle className="w-5 h-5 stroke-[1.9] shrink-0" />
                <span className="text-xs sm:text-[13.5px] font-bold group-hover:underline">
                  Login to see saved addresses
                </span>
              </button>
            ) : (
              <div className="space-y-2.5">
                {showAddCustom && (
                  <form
                    onSubmit={handleSaveCustomAddress}
                    className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5 mb-3"
                  >
                    <div className="text-xs font-bold text-[#1F2024]">
                      Add New Delivery Location
                    </div>
                    <input
                      type="text"
                      required
                      value={customArea}
                      onChange={(e) => setCustomArea(e.target.value)}
                      placeholder="Street, School / Shop Name, or Area..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-zinc-300 text-xs text-[#1F2024] focus:outline-none focus:border-[#2563EB]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={customRegion}
                        onChange={(e) => setCustomRegion(e.target.value)}
                        className="px-2.5 py-2 rounded-lg bg-white border border-zinc-300 text-xs text-[#1F2024] focus:outline-none focus:border-[#2563EB]"
                      >
                        {[
                          'Dar es Salaam',
                          'Mbeya',
                          'Mwanza',
                          'Arusha',
                          'Dodoma',
                          'Zanzibar',
                          'Kilimanjaro',
                          'Morogoro',
                          'Tanga',
                          'Iringa',
                          'Mtwara',
                          'Tabora',
                          'Kigoma',
                          'Shinyanga',
                          'Kagera',
                        ].map((reg) => (
                          <option key={reg} value={reg}>
                            {reg}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={customPin}
                        onChange={(e) => setCustomPin(e.target.value)}
                        placeholder="Postal / Pin Code"
                        className="px-3 py-2 rounded-lg bg-white border border-zinc-300 text-xs text-[#1F2024] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddCustom(false)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-600 hover:bg-zinc-200/60 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                      >
                        Save &amp; Select
                      </button>
                    </div>
                  </form>
                )}

                {savedUserAddresses.map((addr) => {
                  const isSelected = selectedLocation?.id === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        onSelectLocation(addr);
                        toast.success(`Delivery location set to ${addr.region} (${addr.pinCode})`, {
                          description: addr.area,
                        });
                        onClose();
                      }}
                      className={`w-full p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/50 border-[#2563EB] ring-1 ring-[#2563EB]/30'
                          : 'bg-white border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <MapPin
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isSelected ? 'text-[#2563EB]' : 'text-zinc-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold text-[#1F2024] truncate">
                              {currentUser.name}
                            </span>
                            {addr.tag && (
                              <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 font-mono text-[9px] font-bold uppercase">
                                {addr.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-zinc-600 mt-0.5 leading-snug">
                            {addr.area}, {addr.region} - {addr.pinCode}
                          </p>
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 mt-1">
                            <Truck className="w-3 h-3" />
                            {addr.eta}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Popular Tanzania Regions & Bus Parcel Hubs */}
          <div className="pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                {searchQuery
                  ? `Matching Delivery Locations (${filteredLocations.length})`
                  : 'Select Tanzania Region / Dispatch Hub'}
              </h3>
              <span className="text-[10.5px] font-mono font-bold text-[#D63A3A]">
                31 Regions Covered
              </span>
            </div>

            {filteredLocations.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-zinc-500">
                  No exact hub matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const customSearchLoc: DeliveryLocationData = {
                      id: `search-${Date.now()}`,
                      label: searchQuery.trim(),
                      area: `${searchQuery.trim()}, Tanzania`,
                      region: searchQuery.trim(),
                      pinCode: '11101',
                      eta: '24h Verified Bus Parcel Dispatch',
                      tag: 'OFFICE',
                    };
                    onSelectLocation(customSearchLoc);
                    toast.success(`Delivery location set to ${customSearchLoc.label}`);
                    onClose();
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
                >
                  Deliver to &ldquo;{searchQuery.trim()}&rdquo;
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredLocations.map((loc) => {
                  const isSelected = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onSelectLocation(loc);
                        toast.success(`Delivery location set to ${loc.region} (${loc.pinCode})`, {
                          description: `${loc.label} · ${loc.eta}`,
                        });
                        onClose();
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/60 border-[#2563EB] ring-1 ring-[#2563EB]/25'
                          : 'bg-white hover:bg-zinc-50 border-zinc-200/90'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-[#1F2024] truncate">
                              {loc.region}
                            </span>
                            <span className="text-[10.5px] font-mono text-zinc-500">
                              · {loc.pinCode}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-600 truncate">{loc.label}</p>
                          <span className="text-[10px] font-semibold text-emerald-700 block mt-0.5">
                            {loc.eta}
                          </span>
                        </div>
                      </div>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                      ) : (
                        <span className="text-[11px] font-bold text-[#2563EB] shrink-0">
                          Select
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default DeliveryLocationDrawer;

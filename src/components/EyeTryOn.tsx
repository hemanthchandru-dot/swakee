import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Eye, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppUrl,
  logWhatsAppEnquiry,
} from '../utils/whatsapp';

export interface ShadeOption {
  name: string;
  hex: string;
  description: string;
  previewImage: string;
}

export const TRY_ON_SHADES: ShadeOption[] = [
  {
    name: 'Hazel',
    hex: '#B48344',
    description: 'Warm sunlit hazel-amber blend',
    previewImage: '/src/assets/images/lens_hazel_editorial_1796552661437.jpg',
  },
  {
    name: 'Brown',
    hex: '#7A4E2D',
    description: 'Rich espresso everyday depth',
    previewImage: '/src/assets/images/lens_hazel_editorial_1796552661437.jpg',
  },
  {
    name: 'Grey',
    hex: '#949CA4',
    description: 'Misty alabaster pearl finish',
    previewImage: '/src/assets/images/lens_grey_editorial_1796552662112.jpg',
  },
  {
    name: 'Blue',
    hex: '#5482A6',
    description: 'Serene dusty ocean blue',
    previewImage: '/src/assets/images/lens_blue_green_editorial_1796552664432.jpg',
  },
  {
    name: 'Green',
    hex: '#558468',
    description: 'Soft botanical jade green',
    previewImage: '/src/assets/images/lens_blue_green_editorial_1796552664432.jpg',
  },
  {
    name: 'Honey',
    hex: '#D49B3B',
    description: 'Radiant golden honey glow',
    previewImage: '/src/assets/images/lens_honey_editorial_1796552663997.jpg',
  },
];

const BASE_EYE_TONES = [
  {
    id: 'dark',
    label: 'Dark Brown Eyes',
    short: 'Dark Brown',
    imgFilter: 'brightness(0.84) contrast(1.12)',
    tintOpacity: 0.72,
  },
  {
    id: 'medium',
    label: 'Medium Brown Eyes',
    short: 'Medium Brown',
    imgFilter: 'brightness(0.95) contrast(1.04)',
    tintOpacity: 0.85,
  },
  {
    id: 'light',
    label: 'Light Hazel Eyes',
    short: 'Light Hazel',
    imgFilter: 'brightness(1.05) contrast(0.98)',
    tintOpacity: 0.92,
  },
] as const;

interface EyeTryOnProps {
  mode?: 'full' | 'compact';
  initialShade?: string;
  productName?: string;
  productPriceInr?: number;
  onShadeChange?: (shade: string) => void;
}

export function EyeTryOn({
  mode = 'full',
  initialShade = 'Hazel',
  productName,
  productPriceInr,
  onShadeChange,
}: EyeTryOnProps) {
  const { settings } = useStore();
  const matchedInitial =
    TRY_ON_SHADES.find((s) => s.name.toLowerCase() === initialShade.toLowerCase())?.name || 'Hazel';

  const [selectedShade, setSelectedShade] = useState(matchedInitial);
  const [baseToneId, setBaseToneId] = useState<(typeof BASE_EYE_TONES)[number]['id']>('dark');
  const [intensity, setIntensity] = useState<'natural' | 'vibrant'>('natural');

  const shadeObj =
    TRY_ON_SHADES.find((s) => s.name === selectedShade) || TRY_ON_SHADES[0];
  const baseTone =
    BASE_EYE_TONES.find((t) => t.id === baseToneId) || BASE_EYE_TONES[0];

  const handleSelectShade = (name: string) => {
    setSelectedShade(name);
    onShadeChange?.(name);
  };

  const waMessage = buildProductWhatsAppMessage({
    productName: productName || `SWAKEE ${shadeObj.name} Contact Lenses`,
    colour: shadeObj.name,
    power: '0.00 (Plano) / Need Guidance',
    quantity: 1,
    priceInr: productPriceInr || 1299,
  });
  const waUrl = buildWhatsAppUrl(settings?.whatsappNumber, waMessage);

  const effectiveOpacity =
    intensity === 'vibrant' ? Math.min(1, baseTone.tintOpacity + 0.15) : baseTone.tintOpacity;

  if (mode === 'compact') {
    return (
      <section className="rounded-2xl border border-[#1D1B1E]/10 bg-[#FAF8F5] p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#6E515F]" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E]">
              Live Eye Try-On
            </span>
          </div>
          <span className="text-[11px] text-[#5C555E]">
            {shadeObj.name} on {baseTone.short.toLowerCase()}
          </span>
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#F2ECE4]">
          <img
            src={shadeObj.previewImage}
            alt={`Interactive ${shadeObj.name} lens shade preview`}
            referrerPolicy="no-referrer"
            style={{ filter: baseTone.imgFilter }}
            className="h-full w-full object-cover transition-all duration-300"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
            style={{
              width: '23%',
              aspectRatio: '1',
              opacity: effectiveOpacity,
              background: `radial-gradient(circle, rgba(15,12,18,0.08) 0 24%, ${shadeObj.hex}aa 35% 52%, ${shadeObj.hex}e6 55% 66%, rgba(20,17,22,0.75) 68% 72%, transparent 75%)`,
              mixBlendMode: 'color',
              filter: intensity === 'vibrant' ? 'saturate(1.35)' : 'saturate(1.05)',
            }}
          />
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1D1B1E]/75 px-2.5 py-1 text-[10px] font-medium text-[#FAF8F5] backdrop-blur-xs">
            Simulated shade preview
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {BASE_EYE_TONES.map((tone) => (
              <button
                key={tone.id}
                type="button"
                onClick={() => setBaseToneId(tone.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  baseToneId === tone.id
                    ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                    : 'bg-white border border-[#1D1B1E]/15 text-[#5C555E] hover:text-[#1D1B1E]'
                }`}
              >
                {tone.short}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {TRY_ON_SHADES.map((sh) => {
              const active = selectedShade === sh.name;
              return (
                <button
                  key={sh.name}
                  type="button"
                  title={sh.name}
                  aria-label={`Preview ${sh.name}`}
                  onClick={() => handleSelectShade(sh.name)}
                  className={`grid h-6 w-6 place-items-center rounded-full border transition-transform hover:scale-110 ${
                    active ? 'border-[#1D1B1E] ring-2 ring-[#8C6D7B]/40' : 'border-white'
                  }`}
                  style={{ backgroundColor: sh.hex }}
                >
                  {active && <Check className="h-3 w-3 text-white drop-shadow" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-[#1D1B1E]/10 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          {/* Preview Canvas */}
          <div className="relative min-h-[320px] bg-[#F2ECE4] lg:col-span-6">
            <img
              src={shadeObj.previewImage}
              alt={`${shadeObj.name} contact lens live try-on preview`}
              referrerPolicy="no-referrer"
              style={{ filter: baseTone.imgFilter }}
              className="h-full w-full object-cover transition-all duration-300"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
              style={{
                width: '24%',
                aspectRatio: '1',
                opacity: effectiveOpacity,
                background: `radial-gradient(circle, rgba(15,12,18,0.08) 0 24%, ${shadeObj.hex}aa 35% 52%, ${shadeObj.hex}e6 55% 66%, rgba(20,17,22,0.75) 68% 72%, transparent 75%)`,
                mixBlendMode: 'color',
                filter: intensity === 'vibrant' ? 'saturate(1.38)' : 'saturate(1.08)',
              }}
            />
            <div className="absolute bottom-4 left-4 rounded-full bg-[#1D1B1E]/80 px-3.5 py-1.5 text-xs font-medium text-[#FAF8F5] backdrop-blur-xs">
              {shadeObj.name} · {baseTone.label}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
                Interactive Shade Studio
              </p>
              <h2 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E]">
                Virtual Eye Try-On
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5C555E]">
                Preview how SWAKEE shades adapt over your natural eye colour — tailored for Indian
                dark brown, medium brown, and lighter hazel irises.
              </p>

              {/* Step 1: Natural Base Eye Tone */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
                  1. Your Natural Eye Colour
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {BASE_EYE_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => setBaseToneId(tone.id)}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                        baseToneId === tone.id
                          ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                          : 'bg-[#FAF8F5] border border-[#1D1B1E]/15 text-[#5C555E] hover:text-[#1D1B1E]'
                      }`}
                    >
                      {tone.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Select Lens Shade */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C555E]">
                    2. Choose SWAKEE Shade
                  </p>
                  <div className="inline-flex rounded-full bg-[#FAF8F5] p-0.5 border border-[#1D1B1E]/10 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setIntensity('natural')}
                      className={`rounded-full px-3 py-1 font-medium transition-colors ${
                        intensity === 'natural'
                          ? 'bg-[#EFEAF4] text-[#1D1B1E]'
                          : 'text-[#5C555E]'
                      }`}
                    >
                      Natural
                    </button>
                    <button
                      type="button"
                      onClick={() => setIntensity('vibrant')}
                      className={`rounded-full px-3 py-1 font-medium transition-colors ${
                        intensity === 'vibrant'
                          ? 'bg-[#EFEAF4] text-[#1D1B1E]'
                          : 'text-[#5C555E]'
                      }`}
                    >
                      Vibrant
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {TRY_ON_SHADES.map((sh) => {
                    const active = selectedShade === sh.name;
                    return (
                      <button
                        key={sh.name}
                        type="button"
                        onClick={() => handleSelectShade(sh.name)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-[#1D1B1E] bg-[#EFEAF4] text-[#1D1B1E]'
                            : 'border-[#1D1B1E]/12 bg-white text-[#5C555E] hover:border-[#8C6D7B]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: sh.hex }}
                        />
                        {sh.name}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-xs text-[#6E515F]">{shadeObj.description}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#1D1B1E]/10 pt-6">
              <Link
                to={`/shop?colour=${encodeURIComponent(shadeObj.name)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] whitespace-nowrap"
              >
                Shop {shadeObj.name} Lenses
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  void logWhatsAppEnquiry({
                    source: 'whatsapp_product',
                    productName: `Try-On Shade: ${shadeObj.name}`,
                    colour: shadeObj.name,
                    message: waMessage,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full border border-[#8C6D7B]/50 bg-[#EFEAF4] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D1B1E] hover:bg-[#DDD4E8] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#6E515F]" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

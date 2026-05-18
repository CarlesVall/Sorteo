import { Link } from 'react-router-dom';

type HomeOption = {
  to: string;
  title: string;
  className: string;
  shadow: string;
  hoverShadow: string;
  imageSrc: string;
  imageAlt: string;
};

const options: HomeOption[] = [
  {
    to: '/roulette',
    title: 'Ruleta',
    className: 'bg-[#c1122f]',
    shadow: 'shadow-[10px_10px_0_#0b6b4f]',
    hoverShadow: 'hover:shadow-[14px_14px_0_#0b6b4f]',
    imageSrc: withAssetVersion(`${import.meta.env.BASE_URL}images/home/ruleta.jpg`),
    imageAlt: 'Placeholder ruleta',
  },
  {
    to: '/teams',
    title: 'Equipos',
    className: 'bg-[#064d38]',
    shadow: 'shadow-[10px_10px_0_#d4af37]',
    hoverShadow: 'hover:shadow-[14px_14px_0_#d4af37]',
    imageSrc: withAssetVersion(`${import.meta.env.BASE_URL}images/home/equipos.jpg`),
    imageAlt: 'Placeholder equipos',
  },
];

function withAssetVersion(src: string) {
  return import.meta.env.VITE_ASSET_VERSION ? `${src}?v=${import.meta.env.VITE_ASSET_VERSION}` : src;
}

export function HomePage() {
  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[radial-gradient(circle_at_20%_15%,#0f7a57_0%,#064d38_48%,#033629_100%)] px-4 py-3 text-[#f7f3e3] sm:px-8 sm:py-4">
      <header className="grid shrink-0 place-items-center py-1 text-center">
        <h1 className="text-4xl font-black uppercase leading-none text-[#fffdf2] [text-shadow:3px_3px_0_#0b6b4f,6px_6px_0_#d4af37] sm:text-6xl lg:text-7xl">
          CIRSA
        </h1>
      </header>

      <section className="grid min-h-0 flex-1 gap-4 md:grid-cols-2">
        {options.map((option) => (
          <Link
            key={option.to}
            to={option.to}
            className={`group flex min-h-[220px] flex-col justify-between rounded-[32px] border-4 border-[#d4af37] p-4 text-[#fff3c4] transition hover:-translate-y-1 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#fff3c4] sm:p-5 ${option.className} ${option.shadow} ${option.hoverShadow}`}
          >
            <span className="block text-center text-4xl font-black uppercase leading-none [text-shadow:2px_2px_0_#111111] sm:text-5xl lg:text-6xl">
              {option.title}
            </span>
            <div className="mt-4 overflow-hidden rounded-[24px] border-4 border-black bg-white">
              <img
                src={option.imageSrc}
                alt={option.imageAlt}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}

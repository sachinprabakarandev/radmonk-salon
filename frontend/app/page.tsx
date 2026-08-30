import Image from "next/image";
import { ArrowRight, Clock, Instagram, Mail, Phone, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { ChatAssistant } from "@/components/ChatAssistant";
import { CustomerCounter } from "@/components/CustomerCounter";
import { MotionSection } from "@/components/MotionSection";
import { BookingSection } from "@/components/BookingSection";
import { ParallaxImage } from "@/components/ParallaxImage";
import { ServiceRail } from "@/components/ServiceRail";
import { SlideInOnView } from "@/components/SlideInOnView";
import { StylistGrid } from "@/components/StylistGrid";
import { api, sampleStylists } from "@/lib/api";
import type { Service, Stylist } from "@/lib/types";
const fallbackServices: Service[] = [
  {
    serviceName: "Signature Cut",
    detail: "Architecture-led shaping, finishing and style coaching.",
    price: "from ₹1,800"
  },
  {
    serviceName: "Color & Gloss",
    detail: "Dimensional color, luminous gloss and bond-preserving care.",
    price: "from ₹4,500"
  },
  {
    serviceName: "Scalp Ritual",
    detail: "A reset for scalp health with massage, steam and restorative masks.",
    price: "from ₹2,200"
  },
  {
    serviceName: "Event Styling",
    detail: "Editorial waves, sleek buns and camera-ready bridal looks.",
    price: "from ₹3,000"
  }
];

async function loadStylists(): Promise<Stylist[]> {
   const stylists = await api.getStylists();
  console.log("SERVER STYLISTS:", stylists.length);
  return stylists;
}

async function loadServices(): Promise<Service[]> {
  try {
    const services = await api.getServices();
    return services.length ? services : fallbackServices;
  } catch {
    return fallbackServices;
  }
}

export default async function Home() {
  const stylists = await loadStylists();
  const services = await loadServices();

  return (
    <main id="home" className="overflow-hidden bg-porcelain">
      <Header />
      <ChatAssistant />

      <section className="relative min-h-screen px-4 pb-14 pt-28 sm:px-6 lg:pt-32">
        <ParallaxImage
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=2200&q=85"
          alt="Elegant salon interior with styling chairs"
          priority
          overlayClassName="bg-[linear-gradient(90deg,rgba(23,20,18,.82),rgba(23,20,18,.36),rgba(255,250,243,.18))]"
        />

        <div className="relative mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl flex-col justify-end">
          <div className="max-w-4xl pb-12 text-porcelain">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm backdrop-blur">
              <Sparkles size={16} className="text-gold" />
              Premium appointments, personalized from first tap
            </div>
            <h1 className="font-display text-6xl font-semibold leading-[0.92] tracking-normal sm:text-8xl lg:text-[8.5rem]">
              Radmonk
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-white/78 sm:text-xl">
              A modern booking experience for curated services, expert stylists and graceful transitions from discovery to appointment.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#booking" className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gold px-7 font-semibold text-ink transition hover:bg-porcelain">
                Book your visit
                <ArrowRight size={18} />
              </a>
              <a href="#services" className="inline-flex h-14 items-center justify-center rounded-full border border-white/30 px-7 font-semibold text-white transition hover:bg-white/12">
                Explore services
              </a>
            </div>
          </div>

          <div className="grid border-t border-white/18 pt-6 text-porcelain sm:grid-cols-3">
            {["Premium Stylists", "Clean & Minimalist", "Look Your Best version"].map((item) => (
              <div key={item} className="py-3 text-sm uppercase tracking-[0.18em] text-white/64">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <MotionSection id="services" className="section-pad px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-berry">Services</p>
              <h2 className="max-w-3xl font-display text-5xl font-semibold leading-none sm:text-7xl">
                Designed rituals with quiet, polished movement.
              </h2>
            </div>

          </div>

          <ServiceRail services={services} />
        </div>
      </MotionSection>

      <section className="relative min-h-[72vh] overflow-hidden bg-ink px-4 py-28 text-porcelain sm:px-6">
        <ParallaxImage
          src="https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=2200&q=85"
          alt="Salon hair color consultation"
          overlayClassName="bg-ink/55"
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_.7fr] md:items-end">
          <h2 className="font-display text-5xl font-semibold leading-none sm:text-7xl">
            “Crafting brilliance daily — trusted by thousands, celebrated for excellence.” 
          </h2>
        </div>
      </section>

      <MotionSection id="stylists" className="section-pad px-4 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex items-end justify-between gap-6">
            <SlideInOnView>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-moss">Stylists</p>
              <h2 className="font-display text-5xl font-semibold leading-none sm:text-7xl">Choose Your Stylist.</h2>
            </SlideInOnView>
            <div className="hidden items-center gap-2 text-sm text-ink/58 md:flex">
              <Clock size={17} />
              Browse our expert stylists
            </div>
          </div>

          <StylistGrid stylists={stylists} />
        </div>
      </MotionSection>

      <MotionSection id="booking" className="section-pad bg-cream px-4 sm:px-6">
        <BookingSection stylists={stylists} services={services} />
      </MotionSection>

      <MotionSection id="about" className="section-pad px-4 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_.8fr] lg:items-center">
          <div className="relative min-h-[34rem] overflow-hidden rounded-[2rem] shadow-soft">
            <Image
              src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1600&q=85"
              alt="Salon tools and styling station"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-moss">About</p>
            <h2 className="font-display text-5xl font-semibold leading-none sm:text-7xl">
              Calm operations, beautiful first impression.
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {["Chennai", "Bengaluru", "Mumbai", "Hyderabad"].map((item) => (
                <div key={item} className="rounded-2xl border border-ink/10 bg-white p-5 font-semibold shadow-soft">
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
              <div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-soft">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-moss">Contact us</p>
                <div className="space-y-3 text-sm font-semibold text-ink">
                  <a href="mailto:hello@radmonksalon.com" className="flex items-center gap-3 transition hover:text-berry">
                    <Mail size={17} className="text-gold" />
                    hello@radmonksalon.com
                  </a>
                  <a href="https://instagram.com/radmonksalon" target="_blank" rel="noreferrer" className="flex items-center gap-3 transition hover:text-berry">
                    <Instagram size={17} className="text-gold" />
                    @radmonksalon
                  </a>
                  <a href="tel:+919876543210" className="flex items-center gap-3 transition hover:text-berry">
                    <Phone size={17} className="text-gold" />
                    +91 98765 43210
                  </a>
                </div>
              </div>

              <CustomerCounter total={12450} />
            </div>
          </div>
        </div>
      </MotionSection>
    </main>
  );
}

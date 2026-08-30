import type { Service, SubService } from "./types";

export function serviceTitle(service: Service) {
  return service.serviceName || service.name || service.title || service.serviceType || "Salon service";
}

export function serviceDetail(service: Service) {
  return service.description || service.detail || "Personalized salon care from our professional team.";
}

export function formatServicePrice(price: number | string | undefined) {
  if (price === undefined || price === null || price === "") return "";
  return typeof price === "number" ? `INR ${price}` : String(price);
}

export function servicePrice(service: Service) {
  return formatServicePrice(service.price ?? service.amount ?? service.cost) || "Price available at booking";
}

export function getSubservices(service: Service): SubService[] {
  const candidates = [
    service.subservices,
    service.subServices,
    service.sub_services,
    service.options,
    service.variants,
    service.children
  ];
  const list = candidates.find((candidate) => Array.isArray(candidate) || (candidate && typeof candidate === "object"));

  if (Array.isArray(list)) return list.filter(Boolean);
  if (list && typeof list === "object") return Object.values(list).filter(Boolean);
  return [];
}

export function subserviceTitle(subservice: SubService) {
  if (typeof subservice === "string") return subservice;
  return (
    subservice.subServiceName ||
    subservice.subserviceName ||
    subservice.serviceName ||
    subservice.name ||
    subservice.title ||
    "Subservice"
  );
}

export function subserviceDetail(subservice: SubService) {
  if (typeof subservice === "string") return "";
  return subservice.description || subservice.detail || "";
}

export function subservicePrice(subservice: SubService) {
  if (typeof subservice === "string") return "";
  return formatServicePrice(subservice.price ?? subservice.amount ?? subservice.cost);
}

export function subserviceKey(subservice: SubService, index: number) {
  if (typeof subservice === "string") return `${subservice}-${index}`;
  return (
    subservice.id ||
    subservice.subServiceId ||
    subservice.subserviceId ||
    subservice.serviceId ||
    `${subserviceTitle(subservice)}-${index}`
  );
}

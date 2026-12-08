import { useQuery } from "@tanstack/react-query";
import { getCustomers, getInventory, getOrders, getProducts } from "./client";

export const storeId = "store-001";

export function useCatalogProducts() {
  return useQuery({
    queryKey: ["catalog", "products"],
    queryFn: () => getProducts(),
    staleTime: 30_000,
    retry: 1,
  });
}

export function useStoreInventory() {
  return useQuery({
    queryKey: ["catalog", "inventory", storeId],
    queryFn: () => getInventory(storeId),
    staleTime: 15_000,
    retry: 1,
  });
}

export function useCustomers() {
  return useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => getOrders(),
    staleTime: 15_000,
    retry: 1,
  });
}

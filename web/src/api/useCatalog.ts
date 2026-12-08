import { useQuery } from "@tanstack/react-query";
import { getInventory, getProducts } from "./client";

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

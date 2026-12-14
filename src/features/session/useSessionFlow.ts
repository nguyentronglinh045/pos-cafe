import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppError } from "@/core/appError";
import { usePorts, usePermissionPorts } from "@/features/shared/portsContext";
import {
  loadStoreSession,
  pairStoreByCodeForSession,
  pairStoreForSession,
  retrySeedForSession,
  unpairStoreSession,
  verifyEmployeeForSession,
} from "./sessionFlow";
import { assertCompatibilityCurrent } from "@/features/shared/permissionSession";

export const sessionQueryKeys = {
  storeSession: ["session", "store"] as const,
  employees: ["employees"] as const,
};

export const useStoreSessionQuery = () => {
  const ports = usePorts();

  return useQuery({
    queryKey: sessionQueryKeys.storeSession,
    queryFn: () => loadStoreSession(ports),
  });
};

export const useActiveEmployeesQuery = () => {
  const ports = usePermissionPorts();
  const store = useStoreSessionQuery();

  return useQuery({
    queryKey: [...sessionQueryKeys.employees, "roster", store.data?.session?.storeId ?? null],
    queryFn: () => ports.authority.listRoster(),
    enabled: store.data?.status === "paired" && store.data.session.status !== "suspended",
    staleTime: 0,
    refetchOnMount: "always",
  });
};

export const usePairStoreMutation = () => {
  const ports = usePorts();
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: ({ storeKey }: { storeKey: string; isAbandoned?: () => boolean }) => pairStoreForSession(ports, storeKey),
    onSuccess: (_session, { isAbandoned }) => {
      // An abandoned pairing attempt refreshes nothing (add-qr-device-pairing, design section Client).
      if (isAbandoned?.()) return;
      void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.storeSession });
      void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.employees });
    },
  });
};

/**
 * Mutation of the QR pairing flow. Refreshes the same queries as the key flow, also after
 * `PAIRING_UNAVAILABLE` so the app follows the real store session. An abandoned attempt refreshes nothing.
 */
export const usePairStoreByCodeMutation = () => {
  const ports = usePorts();
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.storeSession });
    void queryClient.invalidateQueries({ queryKey: sessionQueryKeys.employees });
  };

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: ({ token }: { token: string; isAbandoned?: () => boolean }) => pairStoreByCodeForSession(ports, token),
    onSuccess: (_session, { isAbandoned }) => {
      if (!isAbandoned?.()) refresh();
    },
    onError: (error, { isAbandoned }) => {
      if (!isAbandoned?.() && error instanceof AppError && error.code === "PAIRING_UNAVAILABLE") refresh();
    },
  });
};

export const useRetrySeedMutation = () => {
  const ports = usePorts();
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: async () => {
      assertCompatibilityCurrent();
      const bootstrap = await loadStoreSession(ports);

      if (bootstrap.status === "unpaired") {
        throw new AppError("AUTH_REQUIRED", "Phiên cửa hàng không hợp lệ.");
      }

      assertCompatibilityCurrent(); await retrySeedForSession(ports, bootstrap.session);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
  });
};

export const useVerifyEmployeeMutation = () => {
  const ports = usePorts();

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: ({ employeeId, pin }: { employeeId: string; pin: string }) =>
      verifyEmployeeForSession(ports, employeeId, pin),
  });
};

export const useUnpairStoreMutation = () => {
  const ports = usePorts();
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    networkMode: "always",
    mutationFn: () => unpairStoreSession(ports),
    onSuccess: () => {
      queryClient.clear();
    },
  });
};

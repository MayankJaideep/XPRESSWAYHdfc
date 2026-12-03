"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLazyQuery, useMutation } from "@apollo/client";
import {
  CURRENT_CUSTOMER,
  CUSTOMER_LOGIN,
  REGISTER_CUSTOMER,
  type CustomerAuthPayload,
  type CustomerProfile,
} from "@/lib/graphql/customerOperations";
import {
  clearCustomerSession,
  getCustomerToken,
  getStoredCustomer,
  saveCustomerSession,
} from "@/lib/customerSession";

export interface CustomerRegistrationValues {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}

interface CustomerContextValue {
  customer: CustomerProfile | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<CustomerProfile>;
  register: (values: CustomerRegistrationValues) => Promise<CustomerProfile>;
  logout: () => void;
}

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [ready, setReady] = useState(false);

  const [fetchCurrentCustomer] = useLazyQuery<{
    currentCustomer: CustomerProfile | null;
  }>(CURRENT_CUSTOMER, { fetchPolicy: "network-only" });

  const [customerLogin] = useMutation<{
    customerLogin: CustomerAuthPayload;
  }>(CUSTOMER_LOGIN);

  const [registerCustomer] = useMutation<{
    registerCustomer: CustomerAuthPayload;
  }>(REGISTER_CUSTOMER);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) {
      setReady(true);
      return;
    }
    setCustomer(getStoredCustomer());
    let active = true;
    fetchCurrentCustomer()
      .then(({ data }) => {
        if (!active) return;
        const profile = data?.currentCustomer;
        if (profile) {
          setCustomer(profile);
          saveCustomerSession(token, profile);
        } else {
          clearCustomerSession();
          setCustomer(null);
        }
      })
      .catch(() => {
        // Keep the cached profile while the API is unreachable.
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [fetchCurrentCustomer]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await customerLogin({ variables: { email, password } });
      const payload = result.data?.customerLogin;
      if (!payload) {
        throw new Error("Unable to sign in. Please try again.");
      }
      saveCustomerSession(payload.token, payload.customer);
      setCustomer(payload.customer);
      return payload.customer;
    },
    [customerLogin]
  );

  const register = useCallback(
    async (values: CustomerRegistrationValues) => {
      const result = await registerCustomer({ variables: { input: values } });
      const payload = result.data?.registerCustomer;
      if (!payload) {
        throw new Error("Unable to create your account. Please try again.");
      }
      saveCustomerSession(payload.token, payload.customer);
      setCustomer(payload.customer);
      return payload.customer;
    },
    [registerCustomer]
  );

  const logout = useCallback(() => {
    clearCustomerSession();
    setCustomer(null);
  }, []);

  const value = useMemo(
    () => ({ customer, ready, login, register, logout }),
    [customer, ready, login, register, logout]
  );

  return (
    <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>
  );
}

export function useCustomer() {
  const value = useContext(CustomerContext);
  if (!value) {
    throw new Error("useCustomer must be used within CustomerProvider");
  }
  return value;
}

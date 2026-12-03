"use client";

import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { getAdminToken } from "@/lib/adminSession";
import { getCustomerToken } from "@/lib/customerSession";

const GRAPHQL_ENDPOINT =
  process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "http://localhost:8080/graphql";

const authLink = setContext((_, { headers }) => {
  const adminToken = getAdminToken();
  const customerToken = getCustomerToken();
  return {
    headers: {
      ...headers,
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      ...(customerToken ? { "X-Customer-Token": customerToken } : {}),
    },
  };
});

export function createApolloClient() {
  return new ApolloClient({
    link: authLink.concat(
      new HttpLink({
        uri: GRAPHQL_ENDPOINT,
      })
    ),
    cache: new InMemoryCache(),
    defaultOptions: {
      watchQuery: {
        fetchPolicy: "network-only",
      },
      query: {
        fetchPolicy: "network-only",
      },
    },
  });
}

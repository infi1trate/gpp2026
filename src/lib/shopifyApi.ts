// Shopify Storefront API helpers for the Global Pizza Party 2026 merch drop.
import { toast } from "sonner";

export const SHOPIFY_API_VERSION = "2025-07";
export const SHOPIFY_STORE_PERMANENT_DOMAIN = "b58uea-9m.myshopify.com";
export const SHOPIFY_STOREFRONT_TOKEN = "b529c86faf4fd0d54826b2a6b3801610";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;

export interface ShopifyMoney { amount: string; currencyCode: string }
export interface ShopifyImage { url: string; altText: string | null }
export interface ShopifyVariant {
  id: string;
  title: string;
  price: ShopifyMoney;
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
}
export interface ShopifyProductNode {
  id: string;
  title: string;
  description: string;
  handle: string;
  priceRange: { minVariantPrice: ShopifyMoney };
  images: { edges: Array<{ node: ShopifyImage }> };
  variants: { edges: Array<{ node: ShopifyVariant }> };
  options: Array<{ name: string; values: string[] }>;
}

export async function storefrontApiRequest<T = any>(query: string, variables: Record<string, any> = {}): Promise<T | null> {
  try {
    const response = await fetch(SHOPIFY_STOREFRONT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (response.status === 402) {
      toast.error("Shopify: Payment required", {
        description: "Storefront access requires an active Shopify billing plan.",
      });
      return null;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.errors) {
      console.error("Shopify errors:", data.errors);
    }
    return data as T;
  } catch (err) {
    console.error("Storefront request failed", err);
    return null;
  }
}

const PRODUCT_FIELDS = `
  id
  title
  description
  handle
  priceRange { minVariantPrice { amount currencyCode } }
  images(first: 6) { edges { node { url altText } } }
  variants(first: 30) {
    edges {
      node {
        id
        title
        price { amount currencyCode }
        availableForSale
        selectedOptions { name value }
      }
    }
  }
  options { name values }
`;

const PRODUCT_BY_HANDLE_QUERY = `
  query ProductByHandle($handle: String!) {
    productByHandle(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

const FIRST_PRODUCT_QUERY = `
  query FirstProduct($query: String) {
    products(first: 1, query: $query) {
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

export async function fetchMerchProduct(): Promise<ShopifyProductNode | null> {
  // Try the known handle first, then fall back to any matching pizza party tee.
  const byHandle = await storefrontApiRequest<{ data: { productByHandle: ShopifyProductNode | null } }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle: "global-pizza-party-tee-2026" }
  );
  if (byHandle?.data?.productByHandle) return byHandle.data.productByHandle;

  const fallback = await storefrontApiRequest<{ data: { productByHandle: ShopifyProductNode | null } }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle: "global-pizza-party-tee-2025" }
  );
  if (fallback?.data?.productByHandle) return fallback.data.productByHandle;

  const search = await storefrontApiRequest<{ data: { products: { edges: Array<{ node: ShopifyProductNode }> } } }>(
    FIRST_PRODUCT_QUERY,
    { query: "title:pizza party" }
  );
  return search?.data?.products?.edges?.[0]?.node ?? null;
}

// ---------- Cart mutations ----------

const CART_QUERY = `query cart($id: ID!) { cart(id: $id) { id totalQuantity } }`;

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 50) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 50) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      userErrors { field message }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const u = new URL(checkoutUrl);
    u.searchParams.set("channel", "online_store");
    return u.toString();
  } catch {
    return checkoutUrl;
  }
}

function isCartNotFoundError(userErrors: Array<{ message: string }>): boolean {
  return userErrors.some((e) => /cart not found|does not exist/i.test(e.message));
}

export async function createShopifyCart(variantId: string, quantity: number) {
  const data = await storefrontApiRequest<any>(CART_CREATE_MUTATION, {
    input: { lines: [{ quantity, merchandiseId: variantId }] },
  });
  const errs = data?.data?.cartCreate?.userErrors || [];
  if (errs.length) { console.error(errs); return null; }
  const cart = data?.data?.cartCreate?.cart;
  if (!cart?.checkoutUrl) return null;
  const lineId = cart.lines.edges[0]?.node?.id;
  return { cartId: cart.id as string, checkoutUrl: formatCheckoutUrl(cart.checkoutUrl), lineId: lineId as string };
}

export async function addLineToShopifyCart(cartId: string, variantId: string, quantity: number) {
  const data = await storefrontApiRequest<any>(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [{ quantity, merchandiseId: variantId }],
  });
  const errs = data?.data?.cartLinesAdd?.userErrors || [];
  if (isCartNotFoundError(errs)) return { success: false as const, cartNotFound: true };
  if (errs.length) { console.error(errs); return { success: false as const }; }
  const lines = data?.data?.cartLinesAdd?.cart?.lines?.edges || [];
  const newLine = lines.find((l: any) => l.node.merchandise.id === variantId);
  return { success: true as const, lineId: newLine?.node?.id as string | undefined };
}

export async function updateShopifyCartLine(cartId: string, lineId: string, quantity: number) {
  const data = await storefrontApiRequest<any>(CART_LINES_UPDATE_MUTATION, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });
  const errs = data?.data?.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(errs)) return { success: false as const, cartNotFound: true };
  if (errs.length) { console.error(errs); return { success: false as const }; }
  return { success: true as const };
}

export async function removeLineFromShopifyCart(cartId: string, lineId: string) {
  const data = await storefrontApiRequest<any>(CART_LINES_REMOVE_MUTATION, {
    cartId,
    lineIds: [lineId],
  });
  const errs = data?.data?.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(errs)) return { success: false as const, cartNotFound: true };
  if (errs.length) { console.error(errs); return { success: false as const }; }
  return { success: true as const };
}

export async function fetchCartStatus(cartId: string) {
  const data = await storefrontApiRequest<any>(CART_QUERY, { id: cartId });
  return data?.data?.cart ?? null;
}

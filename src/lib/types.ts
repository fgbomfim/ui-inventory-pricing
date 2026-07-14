export type CostType = "fixed" | "percentage";

export interface CostRule {
  type: CostType;
  value: number;
}

export interface NamedCostRule extends CostRule {
  name: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  stockQuantity: number;
  unitCost: number;
  packagingCost: number;
  transportCost: CostRule;
  createdAt: number;
  updatedAt: number;
}

export interface Marketplace {
  id: string;
  name: string;
  fees: NamedCostRule[];
  createdAt: number;
  updatedAt: number;
}

export interface OtherCostsSettings {
  costs: NamedCostRule[];
  updatedAt: number;
}

export type StockMovementType = "in" | "out";

export interface StockMovement {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  reason: string;
  date: number;
  saleId?: string;
}

export interface PricingBreakdownItem {
  name: string;
  type: CostType;
  value: number;
  appliedAmount: number;
}

export interface PricingBreakdown {
  unitCost: number;
  packagingCost: number;
  fixedCosts: number;
  percentRate: number;
  items: PricingBreakdownItem[];
  salePrice: number;
  totalCost: number;
  grossProfit: number;
  netProfit: number;
  marginPercent: number;
}

export interface Sale {
  id: string;
  productId: string;
  marketplaceId: string;
  quantity: number;
  unitSalePrice: number;
  date: number;
  costSnapshot: PricingBreakdown;
  grossProfit: number;
  netProfit: number;
  marginPercent: number;
}

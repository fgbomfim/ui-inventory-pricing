"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Marketplace, PricingBreakdown, Product, Sale } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function VendasPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [productId, setProductId] = useState("");
  const [marketplaceId, setMarketplaceId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [desiredMarginPercent, setDesiredMarginPercent] = useState(20);
  const [unitSalePrice, setUnitSalePrice] = useState(0);
  const [suggesting, setSuggesting] = useState(false);

  const productsById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const marketplacesById = useMemo(() => new Map(marketplaces.map((m) => [m.id, m])), [marketplaces]);

  async function load() {
    try {
      const [productsRes, marketplacesRes, salesRes] = await Promise.all([
        api.get<Product[]>("/api/products"),
        api.get<Marketplace[]>("/api/marketplaces"),
        api.get<Sale[]>("/api/sales"),
      ]);
      setProducts(productsRes);
      setMarketplaces(marketplacesRes);
      setSales(salesRes);
      if (productsRes.length > 0) setProductId((prev) => prev || productsRes[0].id);
      if (marketplacesRes.length > 0) setMarketplaceId((prev) => prev || marketplacesRes[0].id);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao carregar vendas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(load);
  }, []);

  async function handleSuggestPrice() {
    if (!productId || !marketplaceId) return;
    setSuggesting(true);
    try {
      const result = await api.post<PricingBreakdown>("/api/pricing/simulate", {
        productId,
        marketplaceId,
        desiredMarginPercent,
      });
      setUnitSalePrice(Number(result.salePrice.toFixed(2)));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao calcular preço sugerido.");
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!productId || !marketplaceId || unitSalePrice <= 0) return;
    setSaving(true);
    try {
      await api.post("/api/sales", { productId, marketplaceId, quantity, unitSalePrice });
      toast.success("Venda registrada.");
      setQuantity(1);
      setUnitSalePrice(0);
      await load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao registrar venda.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Vendas</h1>
        <p className="text-sm text-muted-foreground">Registro de vendas e histórico de rentabilidade.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Registrar venda</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="flex flex-col gap-1.5">
                <Label>Produto</Label>
                <Select value={productId} onValueChange={(v) => v && setProductId(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.sku} — {p.name} (estoque: {p.stockQuantity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Marketplace</Label>
                <Select value={marketplaceId} onValueChange={(v) => v && setMarketplaceId(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um marketplace" />
                  </SelectTrigger>
                  <SelectContent>
                    {marketplaces.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Quantidade</Label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Margem desejada (%)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="0.1"
                    min={0}
                    max={99.9}
                    value={desiredMarginPercent}
                    onChange={(e) => setDesiredMarginPercent(Number(e.target.value))}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSuggestPrice}
                    disabled={suggesting || !productId || !marketplaceId}
                  >
                    Sugerir preço
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex items-end gap-4">
              <div className="flex flex-col gap-1.5">
                <Label>Preço de venda (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  value={unitSalePrice}
                  onChange={(e) => setUnitSalePrice(Number(e.target.value))}
                  className="w-40"
                />
              </div>
              <Button type="submit" disabled={saving || unitSalePrice <= 0}>
                {saving ? "Registrando..." : "Registrar venda"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>Marketplace</TableHead>
            <TableHead className="text-right">Qtd.</TableHead>
            <TableHead className="text-right">Preço unit.</TableHead>
            <TableHead className="text-right">Lucro líquido</TableHead>
            <TableHead className="text-right">Margem</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                Carregando...
              </TableCell>
            </TableRow>
          ) : sales.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                Nenhuma venda registrada.
              </TableCell>
            </TableRow>
          ) : (
            sales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>{new Date(sale.date).toLocaleString("pt-BR")}</TableCell>
                <TableCell>{productsById.get(sale.productId)?.name ?? sale.productId}</TableCell>
                <TableCell>
                  {marketplacesById.get(sale.marketplaceId)?.name ?? sale.marketplaceId}
                </TableCell>
                <TableCell className="text-right">{sale.quantity}</TableCell>
                <TableCell className="text-right">{formatCurrency(sale.unitSalePrice)}</TableCell>
                <TableCell className="text-right">{formatCurrency(sale.netProfit)}</TableCell>
                <TableCell className="text-right">{formatPercent(sale.marginPercent)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

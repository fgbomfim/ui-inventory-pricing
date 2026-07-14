"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Marketplace, PricingBreakdown, Product } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Mode = "margin" | "price";

export default function PrecificacaoPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [productId, setProductId] = useState("");
  const [marketplaceId, setMarketplaceId] = useState("");
  const [mode, setMode] = useState<Mode>("margin");
  const [desiredMarginPercent, setDesiredMarginPercent] = useState(20);
  const [salePrice, setSalePrice] = useState(0);
  const [breakdown, setBreakdown] = useState<PricingBreakdown | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);

  const debouncedMargin = useDebouncedValue(desiredMarginPercent, 400);
  const debouncedPrice = useDebouncedValue(salePrice, 400);

  useEffect(() => {
    (async () => {
      try {
        const [productsRes, marketplacesRes] = await Promise.all([
          api.get<Product[]>("/api/products"),
          api.get<Marketplace[]>("/api/marketplaces"),
        ]);
        setProducts(productsRes);
        setMarketplaces(marketplacesRes);
        if (productsRes.length > 0) setProductId(productsRes[0].id);
        if (marketplacesRes.length > 0) setMarketplaceId(marketplacesRes[0].id);
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Erro ao carregar dados.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!productId || !marketplaceId) return;
    if (mode === "price" && debouncedPrice <= 0) return;

    let cancelled = false;
    // Deferred to a microtask so the state updates happen after the effect's
    // synchronous pass, not during it.
    queueMicrotask(() => {
      if (cancelled) return;
      setSimulating(true);
      setError(null);
      api
        .post<PricingBreakdown>("/api/pricing/simulate", {
          productId,
          marketplaceId,
          ...(mode === "margin"
            ? { desiredMarginPercent: debouncedMargin }
            : { salePrice: debouncedPrice }),
        })
        .then((result) => {
          if (!cancelled) setBreakdown(result);
        })
        .catch((err) => {
          if (!cancelled) {
            setBreakdown(null);
            setError(err instanceof ApiError ? err.message : "Erro ao calcular.");
          }
        })
        .finally(() => {
          if (!cancelled) setSimulating(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [productId, marketplaceId, mode, debouncedMargin, debouncedPrice]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Simulador de precificação</h1>
        <p className="text-sm text-muted-foreground">
          Calcule o preço mínimo para uma margem desejada, ou o lucro/margem de um preço de venda.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Parâmetros</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Produto</Label>
              <Select value={productId} onValueChange={(v) => v && setProductId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.sku} — {p.name}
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
              <Label>Modo de cálculo</Label>
              <Select value={mode} onValueChange={(v) => v && setMode(v as Mode)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="margin">Informar margem desejada → preço mínimo</SelectItem>
                  <SelectItem value="price">Informar preço de venda → lucro/margem</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {mode === "margin" ? (
              <div className="flex flex-col gap-1.5">
                <Label>Margem de lucro desejada (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min={0}
                  max={99.9}
                  value={desiredMarginPercent}
                  onChange={(e) => setDesiredMarginPercent(Number(e.target.value))}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Label>Preço de venda (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  value={salePrice}
                  onChange={(e) => setSalePrice(Number(e.target.value))}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resultado</CardTitle>
            <CardDescription>
              {simulating ? "Calculando..." : "Detalhamento de custos e rentabilidade"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {error && <p className="text-sm text-destructive">{error}</p>}
            {breakdown && (
              <>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">
                      {mode === "margin" ? "Preço mínimo sugerido" : "Preço de venda"}
                    </p>
                    <p className="text-lg font-semibold">{formatCurrency(breakdown.salePrice)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Margem</p>
                    <p className="text-lg font-semibold">
                      {formatPercent(breakdown.marginPercent)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Lucro bruto (unid.)</p>
                    <p className="font-medium">{formatCurrency(breakdown.grossProfit)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Lucro líquido (unid.)</p>
                    <p className="font-medium">{formatCurrency(breakdown.netProfit)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Custo total (unid.)</p>
                    <p className="font-medium">{formatCurrency(breakdown.totalCost)}</p>
                  </div>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Custo</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead className="text-right">Valor aplicado</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Custo do produto</TableCell>
                      <TableCell>Fixo</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(breakdown.unitCost)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Embalagem</TableCell>
                      <TableCell>Fixo</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(breakdown.packagingCost)}
                      </TableCell>
                    </TableRow>
                    {breakdown.items.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.type === "fixed" ? "Fixo" : "Percentual"}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.appliedAmount)}
                          {item.type === "percentage" && (
                            <span className="ml-1 text-xs text-muted-foreground">
                              ({item.value}%)
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

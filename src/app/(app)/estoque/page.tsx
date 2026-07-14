"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Product, StockMovement, StockMovementType } from "@/lib/types";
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
import { Badge } from "@/components/ui/badge";

export default function EstoquePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [productId, setProductId] = useState("");
  const [type, setType] = useState<StockMovementType>("in");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");

  const productsById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  async function load() {
    try {
      const [productsRes, movementsRes] = await Promise.all([
        api.get<Product[]>("/api/products"),
        api.get<StockMovement[]>("/api/stock/movements"),
      ]);
      setProducts(productsRes);
      setMovements(movementsRes);
      if (productsRes.length > 0) setProductId((prev) => prev || productsRes[0].id);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao carregar estoque.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(load);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!productId) return;
    setSaving(true);
    try {
      await api.post("/api/stock/movements", { productId, type, quantity, reason });
      toast.success("Movimentação registrada.");
      setQuantity(1);
      setReason("");
      await load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao registrar movimentação.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Estoque</h1>
        <p className="text-sm text-muted-foreground">Entradas, saídas e histórico de movimentações.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Registrar movimentação</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-5 sm:items-end">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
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
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => v && setType(v as StockMovementType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Entrada</SelectItem>
                  <SelectItem value="out">Saída</SelectItem>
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
              <Label>Motivo</Label>
              <Input
                required
                placeholder="Ex.: compra, ajuste, avaria..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={saving || !productId}>
              {saving ? "Salvando..." : "Registrar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Produto</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead className="text-right">Quantidade</TableHead>
            <TableHead>Motivo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Carregando...
              </TableCell>
            </TableRow>
          ) : movements.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Nenhuma movimentação registrada.
              </TableCell>
            </TableRow>
          ) : (
            movements.map((m) => (
              <TableRow key={m.id}>
                <TableCell>{new Date(m.date).toLocaleString("pt-BR")}</TableCell>
                <TableCell>{productsById.get(m.productId)?.name ?? m.productId}</TableCell>
                <TableCell>
                  <Badge variant={m.type === "in" ? "default" : "secondary"}>
                    {m.type === "in" ? "Entrada" : "Saída"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">{m.quantity}</TableCell>
                <TableCell>{m.reason}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

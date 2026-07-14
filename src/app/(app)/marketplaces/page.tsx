"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { Marketplace, NamedCostRule } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NamedCostRulesEditor } from "@/components/named-cost-rules-editor";

const emptyForm: { name: string; fees: NamedCostRule[] } = { name: "", fees: [] };

export default function MarketplacesPage() {
  const [marketplaces, setMarketplaces] = useState<Marketplace[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setMarketplaces(await api.get<Marketplace[]>("/api/marketplaces"));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao carregar marketplaces.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(load);
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(marketplace: Marketplace) {
    setEditingId(marketplace.id);
    setForm({ name: marketplace.name, fees: marketplace.fees });
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/api/marketplaces/${editingId}`, form);
        toast.success("Marketplace atualizado.");
      } else {
        await api.post("/api/marketplaces", form);
        toast.success("Marketplace cadastrado.");
      }
      setOpen(false);
      await load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao salvar marketplace.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este marketplace?")) return;
    try {
      await api.delete(`/api/marketplaces/${id}`);
      toast.success("Marketplace excluído.");
      await load();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao excluir marketplace.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Marketplaces</h1>
          <p className="text-sm text-muted-foreground">
            Amazon, Mercado Livre, Shopee etc. — taxas totalmente configuráveis.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button onClick={openCreate}>+ Novo marketplace</Button>} />
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar marketplace" : "Novo marketplace"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Taxas</Label>
                <NamedCostRulesEditor
                  rules={form.fees}
                  onChange={(fees) => setForm({ ...form, fees })}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p className="text-sm text-muted-foreground">Carregando...</p>
        ) : marketplaces.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum marketplace cadastrado.</p>
        ) : (
          marketplaces.map((marketplace) => (
            <Card key={marketplace.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  {marketplace.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {marketplace.fees.length === 0 ? (
                    <span className="text-xs text-muted-foreground">Sem taxas configuradas</span>
                  ) : (
                    marketplace.fees.map((fee, i) => (
                      <Badge key={i} variant="secondary">
                        {fee.name}: {fee.type === "fixed" ? `R$ ${fee.value}` : `${fee.value}%`}
                      </Badge>
                    ))
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(marketplace)}>
                    Editar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(marketplace.id)}
                  >
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

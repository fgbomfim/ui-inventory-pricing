"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import type { NamedCostRule, OtherCostsSettings } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { NamedCostRulesEditor } from "@/components/named-cost-rules-editor";

export default function ConfiguracoesPage() {
  const [costs, setCosts] = useState<NamedCostRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const settings = await api.get<OtherCostsSettings>("/api/settings/other-costs");
        setCosts(settings.costs);
      } catch (err) {
        toast.error(err instanceof ApiError ? err.message : "Erro ao carregar custos.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await api.put<OtherCostsSettings>("/api/settings/other-costs", { costs });
      toast.success("Custos adicionais salvos.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao salvar custos.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Custos adicionais</h1>
        <p className="text-sm text-muted-foreground">
          Custos globais aplicados a todas as vendas (impostos, overhead etc.), além dos custos do
          produto e das taxas do marketplace.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Custos configuráveis</CardTitle>
          <CardDescription>Fixos (R$) ou percentuais (% do preço de venda).</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Carregando...</p>
          ) : (
            <NamedCostRulesEditor rules={costs} onChange={setCosts} />
          )}
          <Button onClick={handleSave} disabled={saving || loading} className="self-start">
            {saving ? "Salvando..." : "Salvar"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

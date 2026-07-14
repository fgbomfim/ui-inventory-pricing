"use client";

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
import type { NamedCostRule } from "@/lib/types";
import { X } from "lucide-react";

interface Props {
  rules: NamedCostRule[];
  onChange: (rules: NamedCostRule[]) => void;
}

export function NamedCostRulesEditor({ rules, onChange }: Props) {
  function updateRule(index: number, patch: Partial<NamedCostRule>) {
    onChange(rules.map((rule, i) => (i === index ? { ...rule, ...patch } : rule)));
  }

  function removeRule(index: number) {
    onChange(rules.filter((_, i) => i !== index));
  }

  function addRule() {
    onChange([...rules, { name: "", type: "percentage", value: 0 }]);
  }

  return (
    <div className="flex flex-col gap-3">
      {rules.map((rule, index) => (
        <div key={index} className="flex items-end gap-2">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Nome</Label>
            <Input
              value={rule.name}
              placeholder="Ex.: Comissão, Frete, Imposto..."
              onChange={(e) => updateRule(index, { name: e.target.value })}
            />
          </div>
          <div className="flex w-36 flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Tipo</Label>
            <Select
              value={rule.type}
              onValueChange={(value) =>
                value && updateRule(index, { type: value as NamedCostRule["type"] })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Fixo (R$)</SelectItem>
                <SelectItem value="percentage">Percentual (%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-28 flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Valor</Label>
            <Input
              type="number"
              step="0.01"
              min={0}
              value={rule.value}
              onChange={(e) => updateRule(index, { value: Number(e.target.value) })}
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => removeRule(index)}
            aria-label="Remover"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addRule} className="self-start">
        + Adicionar taxa/custo
      </Button>
    </div>
  );
}

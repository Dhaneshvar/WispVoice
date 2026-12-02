import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Smile, Frown, Heart, Zap, Users, Volume2 } from "lucide-react";

export type ToneMode = 'soft' | 'angry' | 'happy' | 'sad' | 'urgent' | 'friendly';

interface ToneModeSelectorProps {
  value: ToneMode;
  onChange: (value: ToneMode) => void;
}

const toneOptions: { value: ToneMode; icon: React.ComponentType<{ className?: string }>; labelKey: string }[] = [
  { value: 'soft', icon: Heart, labelKey: 'tone.soft' },
  { value: 'happy', icon: Smile, labelKey: 'tone.happy' },
  { value: 'sad', icon: Frown, labelKey: 'tone.sad' },
  { value: 'angry', icon: Zap, labelKey: 'tone.angry' },
  { value: 'urgent', icon: Volume2, labelKey: 'tone.urgent' },
  { value: 'friendly', icon: Users, labelKey: 'tone.friendly' },
];

export default function ToneModeSelector({ value, onChange }: ToneModeSelectorProps) {
  const { t } = useTranslation();
  
  const selectedOption = toneOptions.find(o => o.value === value);
  const Icon = selectedOption?.icon || Heart;

  return (
    <Select value={value} onValueChange={(v) => onChange(v as ToneMode)}>
      <SelectTrigger className="w-[140px] gap-2">
        <Icon className="w-4 h-4 shrink-0" />
        <SelectValue placeholder={t('tone.select')} />
      </SelectTrigger>
      <SelectContent className="bg-popover z-50">
        {toneOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center gap-2">
              <option.icon className="w-4 h-4" />
              <span className="truncate">{t(option.labelKey)}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

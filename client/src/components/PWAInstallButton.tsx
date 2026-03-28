import { usePWAInstall } from '@/hooks/usePWAInstall';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

export function PWAInstallButton() {
  const { canInstall, isInstalled, install } = usePWAInstall();

  if (isInstalled || !canInstall) {
    return null;
  }

  return (
    <Button
      onClick={install}
      variant="default"
      size="sm"
      className="gap-2 bg-lime-400 hover:bg-lime-500 text-black font-bold"
      title="Установить приложение на главный экран"
    >
      <Download className="w-4 h-4" />
      Установить
    </Button>
  );
}

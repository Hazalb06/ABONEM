"use client";

import { useState } from "react";
import {
  CircleCheckIcon,
  CircleXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/features/empty-state";
import { StatusCue } from "@/components/features/status-cue";
import { ErrorState } from "@/components/features/error-state";
import { MoneyText } from "@/components/features/money-text";
import { PageHeader } from "@/components/features/page-header";
import { ServiceAvatar } from "@/components/features/service-avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const longServiceName =
  "Çok uzun bir dijital servis adı örneği ki kartın dışına taşmasın ve kısalsın";

export function DesignGallery() {
  const [retried, setRetried] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8">
      <PageHeader
        title="Tasarım"
        description="Bileşenler, renkler ve tema. Bu sayfa yalnızca geliştirme ortamında açılır."
        action={<ThemeToggle />}
      />

      <section className="flex flex-col gap-3" aria-labelledby="renkler">
        <h2 id="renkler" className="text-xl font-semibold">
          Renkler
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Swatch name="Marka" className="bg-brand text-brand-foreground" />
          <Swatch name="Birincil" className="bg-primary text-primary-foreground" />
          <Swatch
            name="Kâr"
            icon={CircleCheckIcon}
            className="bg-success text-success-foreground"
          />
          <Swatch
            name="Zarar"
            icon={CircleXIcon}
            className="bg-danger text-danger-foreground"
          />
          <Swatch
            name="Uyarı"
            icon={TriangleAlertIcon}
            className="bg-warning text-warning-foreground"
          />
          <Swatch name="Soluk" className="bg-muted text-muted-foreground" />
          <Swatch name="Zemin" className="bg-background text-foreground" />
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="para">
        <h2 id="para" className="text-xl font-semibold">
          Para ve servis
        </h2>
        <Card>
          <CardContent className="flex items-center gap-3">
            <ServiceAvatar name={longServiceName} brandColor="var(--primary)" />
            <div className="min-w-0">
              <p className="truncate font-medium">{longServiceName}</p>
              <p className="text-lg font-semibold">
                <MoneyText amountMinor={124990} />
              </p>
              <p className="text-sm text-muted-foreground">
                <MoneyText amountMinor={0} />
              </p>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-wrap gap-2">
          <ServiceAvatar name="izle" />
          <ServiceAvatar name="müzik" brandColor="var(--success)" />
          <ServiceAvatar name="oyun" brandColor="var(--warning)" />
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="eylemler">
        <h2 id="eylemler" className="text-xl font-semibold">
          Düğmeler ve rozetler
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button">Kaydet</Button>
          <Button type="button" variant="secondary">
            İkincil
          </Button>
          <Button type="button" variant="outline">
            Çerçeveli
          </Button>
          <Button type="button" variant="ghost">
            Hayalet
          </Button>
          <Button type="button" variant="destructive">
            Sil
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Marka</Badge>
          <Badge variant="success">
            <StatusCue tone="success" className="text-success">
              Kâr
            </StatusCue>
          </Badge>
          <Badge variant="warning">
            <StatusCue tone="warning" className="text-warning">
              Yaklaşıyor
            </StatusCue>
          </Badge>
          <Badge variant="destructive">
            <StatusCue tone="danger" className="text-danger">
              Gecikti
            </StatusCue>
          </Badge>
          <Badge variant="outline">Taslak</Badge>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="form">
        <h2 id="form" className="text-xl font-semibold">
          Form
        </h2>
        <div className="grid gap-4 sm:max-w-sm">
          <div className="flex flex-col gap-2">
            <Label htmlFor="servis-adi">Servis adı</Label>
            <Input id="servis-adi" name="servis-adi" placeholder="Örneğin müzik" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="tutar">Tutar</Label>
            <Input id="tutar" name="tutar" defaultValue="-1" aria-invalid="true" />
            <p role="alert">
              <StatusCue tone="danger">Tutar 0 veya daha büyük olmalı.</StatusCue>
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="siklik">Sıklık</Label>
            <Select
              defaultValue="aylik"
              items={{ aylik: "Aylık", yillik: "Yıllık" }}
            >
              <SelectTrigger id="siklik" className="w-full">
                <SelectValue placeholder="Sıklık seç" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="aylik">Aylık</SelectItem>
                <SelectItem value="yillik">Yıllık</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="katmanlar">
        <h2 id="katmanlar" className="text-xl font-semibold">
          Katmanlar
        </h2>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>
              Pencere aç
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Aboneliği sil</DialogTitle>
                <DialogDescription>
                  Bu işlem geri alınamaz. Emin misin?
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              Panel aç
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Ayrıntı</SheetTitle>
                <SheetDescription>
                  Kenar panel örneği. Esc ile kapanır.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              Menü
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Düzenle</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />}>
              İpucu
            </TooltipTrigger>
            <TooltipContent>Kısa açıklama</TooltipContent>
          </Tooltip>
          <Button type="button" onClick={() => toast.success("Kaydedildi")}>
            Bildirim
          </Button>
        </div>
        <Tabs defaultValue="ozet">
          <TabsList>
            <TabsTrigger value="ozet">Özet</TabsTrigger>
            <TabsTrigger value="gecmis">Geçmiş</TabsTrigger>
          </TabsList>
          <TabsContent value="ozet">Bu ayın özeti burada durur.</TabsContent>
          <TabsContent value="gecmis">Eski aylar burada durur.</TabsContent>
        </Tabs>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="durumlar">
        <h2 id="durumlar" className="text-xl font-semibold">
          Durumlar
        </h2>
        <div className="flex flex-col gap-2" aria-hidden="true">
          <Skeleton className="h-11 w-40" />
          <Skeleton className="h-4 w-full max-w-sm" />
        </div>
        <EmptyState
          title="Henüz aboneliğin yok"
          description="İlk aboneliğini eklediğinde liste burada dolacak."
        />
        <ErrorState
          message={
            retried
              ? "Yeniden denendi. Bağlantı hâlâ kurulamadı, lütfen tekrar dene."
              : "Liste yüklenemedi. Bağlantını kontrol edip tekrar dene."
          }
          onRetry={() => setRetried(true)}
        />
      </section>
    </div>
  );
}

function Swatch({
  name,
  className,
  icon: Icon,
}: {
  name: string;
  className: string;
  icon?: typeof CircleCheckIcon;
}) {
  return (
    <div
      className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium ${className}`}
    >
      {Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
      {name}
    </div>
  );
}

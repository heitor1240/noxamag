import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";
import { BusinessHours } from "@/hooks/useCompanies";

interface BusinessHoursModalProps {
  businessHours: BusinessHours;
  is24h?: boolean;
}

const dayNames: Record<string, string> = {
  monday: "Segunda-feira",
  tuesday: "Terça-feira",
  wednesday: "Quarta-feira",
  thursday: "Quinta-feira",
  friday: "Sexta-feira",
  saturday: "Sábado",
  sunday: "Domingo",
};

const dayOrder = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export function BusinessHoursModal({ businessHours, is24h = false }: BusinessHoursModalProps) {
  const hasHours = Object.keys(businessHours).length > 0 || is24h;

  if (!hasHours) return null;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2">
          <Clock className="h-5 w-5" />
          {is24h ? "Aberto 24 horas" : "Horário de Funcionamento"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Horário de Funcionamento</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          {is24h ? (
            <div className="text-center py-4">
              <div className="text-2xl font-bold text-primary mb-2">🕐 24 horas</div>
              <p className="text-muted-foreground">Este estabelecimento funciona 24 horas, todos os dias.</p>
            </div>
          ) : (
            dayOrder.map((day) => {
              const hours = businessHours[day];
              return (
                <div key={day} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                  <span className="font-medium text-foreground">{dayNames[day]}</span>
                  <span className="text-muted-foreground">
                    {hours ? `${hours.open} - ${hours.close}` : "Fechado"}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

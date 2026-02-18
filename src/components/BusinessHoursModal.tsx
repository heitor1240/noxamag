import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Clock } from 'lucide-react';
import { BusinessHours } from '@/hooks/useCompanies';

interface BusinessHoursModalProps {
  businessHours: BusinessHours;
}

const dayNames: Record<string, string> = {
  monday: 'Segunda-feira',
  tuesday: 'Terça-feira',
  wednesday: 'Quarta-feira',
  thursday: 'Quinta-feira',
  friday: 'Sexta-feira',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function BusinessHoursModal({ businessHours }: BusinessHoursModalProps) {
  const hasHours = Object.keys(businessHours).length > 0;

  if (!hasHours) return null;

  // Check if any day is 24h
  const has24hDay = dayOrder.some((day) => businessHours[day]?.is24h);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2">
          <Clock className="h-5 w-5" />
          Horário de Funcionamento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Horário de Funcionamento</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          {dayOrder.map((day) => {
            const hours = businessHours[day];
            const is24h = hours?.is24h;
            return (
              <div
                key={day}
                className="flex justify-between items-center py-2 border-b border-border last:border-0"
              >
                <span className="font-medium text-foreground">{dayNames[day]}</span>
                <span className="text-muted-foreground">
                  {hours ? (
                    is24h ? (
                      <span className="text-primary font-medium">24 horas</span>
                    ) : (
                      `${hours.open} - ${hours.close}`
                    )
                  ) : (
                    'Fechado'
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
